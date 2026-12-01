# 🧸 ToyBox

A web video player where **educators drop interactive "toys" on top of the video**: little HTML/JS widgets that appear at the right moment so learners can try out the idea the video just explained.

- **Player** (`index.html`): plays a *lesson* (a video plus a list of timed toys), pauses for the toys that need an answer, and tracks which toys the learner has completed.
- **Toy playground** (`playground.html`): write a toy's HTML on the left and see it running over the video on the right. When it works, copy the cue JSON into a lesson.

**Presentation:** [ToyBox features and benefits (PDF)](docs/ToyBox-presentation.pdf), a short slide deck for colleagues and decision-makers.

## What's in this repo

```
core/            shared by everything: the player, the sandbox, the ToyBox SDK, example toys,
  src/           and the AI toy-maker guide (core/guide/toybox-toy-guide.md)
  public/
  guide/
demo/            the GitHub Pages demo site (lesson player, toy-only page, playground)
moodle/
  src/           TypeScript for the Moodle pages (student view + toy editor)
  toybox/        the Moodle activity plugin (mod_toybox): see moodle/toybox/README.md
wordpress/
  src/           TypeScript for the WordPress pages (front end + Toy edit screen)
  toybox/        the WordPress plugin: see wordpress/toybox/readme.txt
office/          the PowerPoint add-in (toys on slides): see office/README.md
scripts/         build helpers and the sine-wave video renderer
```

## Run it (Mac)

```bash
brew install node        # once
npm install              # once
npm run dev              # demo site at http://localhost:5173
npm run build:moodle     # rebuild the Moodle plugin's JS/CSS after changing core/ or moodle/src/
npm run build:wordpress  # rebuild the WordPress plugin's JS/CSS after changing core/ or wordpress/src/
```

## Two ways to use a toy

- **On a video:** the toy appears at a set moment, in a box over part of the video. It can pause the video, seek it, and resume it when finished. The video can be a file, or a **YouTube**, **Vimeo** or **Panopto** link (`core/src/media.ts`). Try a link in the playground's *Video* field.
- **Toy only:** the toy stands alone on a page, as a fixed shape (16:9, 4:3, square, 3:4) or sized to fit its content. `ToyBox.hasVideo` is `false`, so toys can hide video-only buttons.

## Themes (your institution's look)

`core/src/theme.ts` holds the design tokens: font, colours, data palette, corners, and a plain-language style brief. They style three things at once:

1. **The ToyBox pages:** player, toy-only page, playground, and the Moodle editor/view.
2. **Every toy:** the host sends the theme into the sandbox. The SDK sets it as CSS variables (`--tb-surface`, `--tb-primary`, `--tb-accent`, `--tb-c1`…`--tb-c6`, `--tb-font`…) and `ToyBox.theme` / `ToyBox.color()` for canvases. Fonts are sent as `data:` URLs, because toys can't load anything from the network.
3. **The AI kit:** **Copy AI prompt** and **Download toy guide** include the theme's style brief and variable values, so AI-made toys match.

Built in:
- **Solent University** (the demo's default): PT Sans, navy/slate, Solent red used sparingly, 8px cards.
- **ToyBox (dark)**: the original look.

In Moodle, **Match this Moodle site** reads the site theme's colours and font automatically. To add an institution, copy the `solent` entry in `THEMES`: colours, `promptNotes`, and any open-licensed font files in `core/public/fonts/`.

PT Sans is © ParaType, under the SIL Open Font License (`core/public/fonts/PT-Sans-OFL.txt`).

## Making toys with AI

`core/guide/toybox-toy-guide.md` is written for AI assistants. It covers the rules, the SDK, both modes, design advice, a complete worked example and a reply checklist. In the playground and the Moodle editor, **Copy AI prompt** puts the guide plus this toy's details on the clipboard; paste it into any AI chat. The **Checker** then explains anything in the AI's code that won't work (network calls, `alert()`, storage, missing `ToyBox.complete()`…).

## How it fits together

```
lesson.json ──► Player ──► <video>
                  │
                  └─► overlay ──► <iframe sandbox> toy  ◄──► toybox-sdk.js
                                   (postMessage only)
```

### A lesson
`demo/public/lessons/fractions.json`:

```json
{
  "title": "Fractions 101",
  "video": "../media/demo.mp4",
  "cues": [{
    "id": "build-three-quarters",
    "label": "Build 3/4",
    "start": 12, "end": 14,
    "toy": "../toys/fraction-builder.html",
    "rect": { "x": 20, "y": 12, "w": 60, "h": 62 },
    "pause": true,
    "resumeOnComplete": true,
    "params": { "numerator": 3, "denominator": 4 }
  }]
}
```

| Field | Meaning |
|---|---|
| `start` / `end` | Seconds. The toy is shown while the playhead is in this range. |
| `rect` | Position and size in **% of the video frame**, so it scales to any screen and works in fullscreen. |
| `pause` | Pause the video when the toy appears, so the learner has to engage with it. |
| `resumeOnComplete` | Carry on playing once the toy calls `ToyBox.complete()`. |
| `params` | Anything you like; it is passed to the toy. This lets one toy be reused with different content. |

Load another lesson with `?lesson=lessons/your-lesson.json`.

### A toy
A toy is a plain HTML file (`core/public/toys/`) that includes the SDK:

```html
<script src="../toybox-sdk.js"></script>
<script>
  ToyBox.onInit(params => { /* build the UI from params */ });
  ToyBox.onTime(t => { /* optional: react to the video time */ });
  // ToyBox.pause() / play() / seek(seconds)
  // ToyBox.complete({ correct: true })   // learner finished
  // ToyBox.log({ anything })             // analytics/debug
  // ToyBox.defaults({...})               // params used when opened directly
</script>
```

Example toys:
- `wave-lab.html`: amplitude/frequency (optional phase) sliders, a "match the dashed wave" challenge, and sound
- `phase-lab.html`: two waves and their sum, with a draggable phase dial; goal is to make them cancel (or reinforce)
- `fourier-lab.html`: **Build** a wave by dragging spectrum bars or picking presets (square, sawtooth…), or **Draw** any wave and watch the FFT find its sines and rebuild it
- `fraction-builder.html`: shade *n/d* of a bar (pauses the video, checks the answer)
- `quiz.html`: multiple choice, with a "rewatch the explanation" button that seeks back
- `fact-card.html`: a non-blocking pop-up in the corner, with a countdown bar

### Safety
Toys are written by educators, not by us, so each toy runs in an `<iframe sandbox="allow-scripts">` without `allow-same-origin`. A toy can draw anything inside its own box, but it can't read or change the player page, its cookies or its storage. It can only send the small set of messages listed above, and the player checks every one of them (`core/src/toyHost.ts`). A content policy blocks ordinary network access (in Moodle and WordPress it's an HTTP header on each toy's own address). That isn't airtight: a toy can still navigate its frame (ToyBox then stops it, but the first request has gone) and, in some browsers, use WebRTC. See [SECURITY.md](SECURITY.md).

## Demo lessons
- **Sine Waves** (`lessons/sine-waves.json`): a 95-second lesson covering amplitude, frequency, phase and the FFT, with Wave Lab, a quiz, Phase Lab, Fourier Lab and three fact cards. The video is drawn in code by `scripts/render_sine_video.py` (numpy + Pillow + ffmpeg), so the waves on screen are exact and the soundtrack is generated from the same maths. Re-run it after you change the script.
- **Fractions 101** (`lessons/fractions.json`): the original starter.

The live demo is deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`.

## Code map

| File | What it does |
|---|---|
| `core/src/player.ts` | Video, controls, timeline markers, and syncing toys to frames (`requestVideoFrameCallback`) |
| `core/src/media.ts` | Video sources: file, YouTube (IFrame API, youtube-nocookie.com), Vimeo (Player.js) and Panopto (Embed API) behind one interface |
| `core/src/editor.ts` | The toy editor, shared by the Moodle and WordPress plugins (each supplies how to save) |
| `core/src/standalone.ts` | A single toy on its own (toy-only mode) |
| `core/src/toyHost.ts` | Creates the sandboxed iframes, adds the content policy, and handles the message protocol |
| `core/src/lint.ts`, `core/src/aiPrompt.ts` | The toy checker and the AI prompt builder |
| `core/public/toybox-sdk.js` | The `ToyBox` API that toys use |
| `demo/src/*.ts` | The demo pages |
| `moodle/src/*.ts` | The Moodle student view and toy editor |

## Roadmap ideas
- Drag-to-position toys on the video preview
- HLS/adaptive streaming via `hls.js`
- Toy library and gallery; shared toy styles/theme
- Accessibility pass: captions, keyboard focus moving into a toy when it pauses the video

## Licence and credit

ToyBox was created by **Lee Davison and Southampton Solent University**. It's free software under the **GNU GPL v3 or later**, with an attribution term: copies and modified versions must keep the credit "ToyBox, created by Lee Davison and Southampton Solent University" (see [`NOTICE.md`](NOTICE.md) and [`LICENSE`](LICENSE)). The AI toy guide and the example toys are also available under **CC BY 4.0**. Toys you make with ToyBox are yours.
