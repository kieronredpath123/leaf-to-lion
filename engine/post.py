"""Post the next approved episode through Upload-Post.

python engine/post.py next         prints the next approved, unposted, animated episode (nothing if none)
python engine/post.py send <id>    posts out/<id>/video.mp4 and records it in posted.json
python engine/post.py check        says which accounts the profile is connected to; posts nothing

Needs UPLOAD_POST_API_KEY and UPLOAD_POST_USER (this channel's own Upload-Post profile, never FinShorts' or Clive's).
PLATFORMS picks where, separated by commas (tiktok, youtube); without it, YouTube only.
PUBLIC_AT is the UK time YouTube makes the video public, e.g. 18:00. If that has passed, it goes public straight away.
"""
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

ROOT = Path(__file__).resolve().parent.parent
API = "https://api.upload-post.com/api"
LOG = ROOT / "posted.json"


def posted():
    return json.loads(LOG.read_text()) if LOG.exists() else {}


def script(ep):
    return json.loads((ROOT / "episodes" / ep / "script.json").read_text())


def wanted():
    """Platforms for this run: PLATFORMS, or only the ones in ONLY when that is set."""
    names = [p.strip() for p in (os.environ.get("PLATFORMS") or "youtube").split(",") if p.strip()]
    if not names or set(names) - {"tiktok", "youtube"}:
        sys.exit(f"PLATFORMS must be from tiktok, youtube, not {names}")
    only = os.environ.get("ONLY", "").strip()
    return [p for p in names if not only or p == only]


def left(ep):
    """Platforms this episode still has to go to. One we never heard back about counts as posted, so nothing goes up twice."""
    log = posted().get(ep, {})
    unsure = log.get("platforms", []) if log.get("status") == "submitted" else []
    return [p for p in wanted() if p not in log.get("urls", {}) and p not in unsure]


def next_up():
    for d in sorted((ROOT / "episodes").iterdir()):
        if (d / "shots.js").exists() and script(d.name).get("approved") is True and left(d.name):
            # one video a day: a new one waits if another already went out today
            busy = any(e.get("at", "")[:10] == f"{datetime.now(timezone.utc):%Y-%m-%d}" for k, e in posted().items() if k != d.name)
            return None if busy else d.name


def record(ep, **entry):
    log = posted()
    log[ep] = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), **entry}
    LOG.write_text(json.dumps(log, indent=1) + "\n")


def profile():
    user = os.environ.get("UPLOAD_POST_USER", "").strip()
    if user.lower() in ("", "default", "clivethecat"):   # FinShorts and Clive are on the same Upload-Post account
        sys.exit("UPLOAD_POST_USER must be this channel's own Upload-Post profile")
    return user


def check():
    """The logs are public, so this only ever prints platform names."""
    if not os.environ.get("UPLOAD_POST_API_KEY"):
        sys.exit("The secret UPLOAD_POST_API_KEY is missing")
    user = profile()
    r = requests.get(f"{API}/uploadposts/users", headers={"Authorization": f"Apikey {os.environ['UPLOAD_POST_API_KEY']}"}, timeout=30)
    if r.status_code >= 400:
        sys.exit(f"Upload-Post refused the key: HTTP {r.status_code}")
    mine = [p for p in r.json().get("profiles", []) if p.get("username") == user]
    if not mine:
        close = [p["username"] for p in r.json().get("profiles", []) if re.search("leaf|lion|nature", p.get("username", ""), re.I) and "@" not in p["username"]]
        sys.exit(f"No Upload-Post profile has the name in UPLOAD_POST_USER (it must match exactly). Similar: {close or 'none'}")
    on = sorted(k for k, v in (mine[0].get("social_accounts") or {}).items() if v)
    print("Connected:", ", ".join(on) or "nothing")
    missing = [p for p in wanted() if p not in on]
    if missing:
        sys.exit(f"Not connected yet: {', '.join(missing)}")


def publish_at():
    """PUBLIC_AT today as UTC, or nothing if it's unset or less than 10 minutes away."""
    at = os.environ.get("PUBLIC_AT", "").strip()
    if not at:
        return None
    if not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", at):
        sys.exit("PUBLIC_AT must look like 18:00")
    when = datetime.now(ZoneInfo("Europe/London")).replace(hour=int(at[:2]), minute=int(at[3:]), second=0, microsecond=0)
    return f"{when.astimezone(timezone.utc):%Y-%m-%dT%H:%M:%SZ}" if (when - datetime.now(timezone.utc)).total_seconds() > 600 else None


def send(ep):
    s = script(ep)
    if s.get("approved") is not True:
        sys.exit(f"{ep} is not approved")
    platforms, before = left(ep), posted().get(ep, {})
    if not platforms:
        sys.exit(f"{ep} was already posted")
    user = profile()
    headers = {"Authorization": f"Apikey {os.environ['UPLOAD_POST_API_KEY']}"}
    old_urls = before.get("urls", {})
    data = [("user", user), *[("platform[]", p) for p in platforms],
            ("title", s["caption"] + " " + " ".join("#" + h for h in s["hashtags"])),
            ("privacy_level", "PUBLIC_TO_EVERYONE"), ("is_aigc", "true"),
            ("disable_duet", "false"), ("disable_stitch", "false"), ("disable_comment", "false"),
            ("cover_timestamp", "1000"), ("async_upload", "true")]
    if "youtube" in platforms:   # upright and under 3 minutes, so YouTube makes it a Short; 27 = Education
        data += [("youtube_title", s["yt_title"][:100]), ("privacyStatus", "public"), ("categoryId", "27"),
                 ("youtube_description", f"{s['caption']}.\n\n{s['description']}\n\nAnimation made with AI tools and an AI voice. \n\n"
                                         + " ".join("#" + h for h in s["hashtags"])),
                 ("containsSyntheticMedia", "true"), ("selfDeclaredMadeForKids", "false")]
        data += [("tags[]", h) for h in s["hashtags"]]
        if publish_at():   # uploads now, YouTube makes it public then
            data.append(("youtube_publish_at", publish_at()))
    with open(ROOT / "out" / ep / "video.mp4", "rb") as f:
        r = requests.post(f"{API}/upload", headers={**headers, "Idempotency-Key": f"leaf-{ep}-{'-'.join(platforms)}-{before.get('request_id', 'first')}"}, data=data,
                          files={"video": (f"{ep}.mp4", f, "video/mp4")}, timeout=600)
    if r.status_code >= 400:
        try:
            why = str(r.json().get("message") or r.json().get("error") or "")
        except ValueError:
            why = ""
        # the logs are public: never print email addresses
        sys.exit(f"Upload-Post refused {ep}: HTTP {r.status_code} {re.sub(r'[^ ]+@[^ ]+', '[email]', why)[:300]}")
    req = r.json().get("request_id")
    # recorded before waiting, so a timeout can never lead to a second post
    record(ep, status="submitted", platforms=platforms, request_id=req, urls=old_urls)
    for _ in range(40):
        time.sleep(15)
        body = requests.get(f"{API}/uploadposts/status", headers=headers, params={"request_id": req}, timeout=30).json()
        if body.get("status") in ("completed", "failed"):
            results = {x.get("platform"): x for x in body.get("results") or []}
            ok = [p for p in platforms if results.get(p, {}).get("success")]
            status = "posted" if ok == platforms else "partly posted" if ok else "failed"
            record(ep, status=status, platforms=platforms, request_id=req,
                   urls={**old_urls, **{p: results[p].get("post_url") for p in ok}},
                   errors={p: results.get(p, {}).get("error_message") or "no result" for p in platforms if p not in ok})
            print(ep, status, "" if ok == platforms else posted()[ep]["errors"])
            return 0 if ok == platforms else 1
    print(ep, "still processing at Upload-Post; check it by hand")
    return 1


if __name__ == "__main__":
    if sys.argv[1] == "next":
        print(next_up() or "")
    elif sys.argv[1] == "check":
        check()
    else:
        sys.exit(send(sys.argv[2]))
