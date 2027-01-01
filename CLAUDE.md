# Leaf to Lion

Animated shorts about how nature works: plants, animals, evolution. Its own YouTube channel (@leaftolion), TikTok later. Owner: Kieron.
Separate from FinShorts and Clive: never share their Upload-Post profiles, scripts or state.

## The show
One question about the natural world per video. The look is "realistic but animated" (Kieron picked it on 31 Dec 2026, from a reel he sent):
a real-looking surface up close (leaf skin, feathers, fur, shell), then a cutaway of what is under it, with the mechanism moving inside. Dark
background, soft light, dark corners, small labels on the parts, small captions near the top (`export const captions='small'` in `shots.js`).
No cartoon faces, and no whole animal trying to look real: our engine can't do that, so show its surface and its insides.
`engine/real.js` holds this look's parts (tissue textures, feathers, heart, fat cells, heart trace, backdrops, small labels): build on it and add to it.
`docs/realistic-sample-shots.js` is the sample he chose from; episode 2 is the first full episode in the look (its cartoon version is `docs/episode-2-cartoon-shots.js`).
The narrator is a warm, plain-speaking voice with no name and no claimed expertise, often speaking to "you". The lion mascot stays on the channel art only.
Every video opens on something that sounds wrong but is true, proves it, shows the mechanism, and ends on a line that changes how you see something ordinary.
Episode 1 was made in the earlier cartoon look; `engine/faces.js` and `docs/look-sample-shots.js` are from a look he then dropped.

## Rules
- Kieron gave standing approval on 1 Jan 2027 ("You do not need my permission just send it... just one a day"): once an episode passes every check below, turn
  `"approved": false` into `true` in its `script.json` and queue it. Still send him each finished video with the day it goes out; if he objects, set it back to `false`.
  An episode that fails a check or rests on a doubtful fact is not approved: tell him what is wrong.
- One video a day at most, public at 18:00 UK (Kieron, 30 Dec 2026).
- Check every fact against a good source and list it under `facts`. If a simplification would mislead, say it properly or leave it out.
- For all ages, children and older people especially (Kieron, 31 Dec 2026: "too much math... too intellectual... dumb it down a little"): everyday words, one idea a line,
  at most one or two numbers in a whole video, and comparisons to things at home (a fridge, a cup of tea) instead of figures. Still true and still sourced.
  Family-friendly, but a general-audience channel: don't mark videos "made for kids" on YouTube (that turns off comments and personalised ads).
- Over 61 seconds. First line 10 words or fewer. Short sentences. Plain words; a technical term only when the picture explains it.
- Every video needs a different story, different scenes and a different ending: YouTube won't pay for repeated or templated ones.
- Background sound the whole way through, fitting each scene, under the narrator (Kieron, 30 Dec 2026: it keeps viewers hooked). `sound.py` refuses an episode without it.
- Make episodes on Fable 5.2, and check every finished video for inconsistencies before Kieron sees it (Kieron, 30 Dec 2026): one frame a second
  of the whole video, looked at for things that pass through each other, anything cut off by the frame's edge or hidden by a label or caption,
  things that move or open the wrong way, a thing the narrator names that isn't on screen, numbers on screen that don't match the words,
  and a character that changes look between scenes. Fix and render again before sending.
- Original scenes only: no stock footage, no copied characters, no real people's faces or voices.
- Exactly 5 hashtags. `yt_title` has no hashtags. Videos carry the AI label.
- This repo is public (free Actions): no keys, emails or private details in files or logs.

## How it works
- `episodes/<id>/script.json`: lines (`shot`, `text`, `gap`, `fx` = [sound, word it lands on]), `bed` = background sound
  from there on (`meadow`, `night`, `wind`, `inside`, `warmth`, `hum`, `room`; add new ones in `sound.py`), title, caption, description, facts.
- `episodes/<id>/shots.js`: one function per shot id. It builds its scene once and returns `t => {...}`; `at('word')` is when a word is spoken,
  so pictures land on the words. Neighbouring lines with the same shot play as one scene.
- `engine/kit.js`: lion, trees, leaves, molecules, photons, hummingbird, heart, flowers, labels, lights, `paint` (free 2D drawing on top). Add new reusable things here.
- 1. `engine/voices.py <id>` records new lines (free). 2. `engine/words.py <id>` listens back, prints anything misread, and times each word.
  3. `engine/sound.py <id>` mixes voice, music and effects. 4. `engine/render.js <id> stills 1,5,20` for check frames; look at every shot.
     Captions sit at about 73% of the height: keep subjects above that, and labels clear of it.
  5. `engine/render.js <id>` makes `out/<id>/video.mp4` (about 15 minutes in a cloud session with `CHROMIUM=/opt/pw-browsers/chromium`).
- GitHub renders slowly, so push the finished `video.mp4` as the only file on a branch `renders/<id>`; the workflow posts that one.
- Workflow `episode` runs daily and posts the next approved video. Workflow `check` says whether Upload-Post is connected, and posts nothing.
- `engine/art/`: Blender scripts (`pip install bpy`) behind the profile picture, banner and `assets/lion.glb`.

## Setup
`npm ci`, `pip install -r requirements.txt`, ffmpeg. Recording: `requirements-voices.txt` in its own virtual environment; `faster-whisper` for `words.py`.
Secret `UPLOAD_POST_API_KEY`; optional variables `UPLOAD_POST_USER` (default `LeaftoLion`, this channel's profile), `PLATFORMS` (default `youtube`; make it
`tiktok,youtube` once TikTok is connected) and `POSTING_ENABLED` (`false` stops posting).
