# FlyBrain 2048 web demo

The trained fly brain playing 2048 live in the browser, with its real neurons lighting
up at their cell bodies as it thinks. The brain can be seen from the front, top or side,
or turning in 3D; visitors can drag the 3D view to turn it. Everything runs on the visitor's device: plain
static files, no server code, no build step, no dependencies.

| File | What it is |
|---|---|
| `index.html` | The demo page. Works on its own or inside an iframe |
| `flybrain-demo.js` | The UI: board, brain views, move scores, dopamine critic, controls |
| `flybrain-model.js` | The network's forward pass over the sparse connectome weights |
| `game2048.js` | 2048 engine, matching `flybrain2048/game.py` |
| `flybrain.css` | Styles, all scoped under `.fb` |
| `model.bin`, `model.json` | Trained weights, neuron positions and a 60K-point sample of the branches for the 3D view (4.5 MB), and their layout; written by `export` |
| `brain_front.png`, `brain_top.png`, `brain_side.png` | Faint backdrops of the circuit's traced neuron shapes for the flat views, written by `export` |
| `test.html`, `golden.json` | Checks the JS against PyTorch's outputs. Not needed on the site |

## Updating it after more training

```bash
python -m flybrain2048 export --checkpoint runs/ppo_dan_2x/best.pt
```

This rewrites `model.bin`, `model.json`, the `brain_*.png` backdrops and `golden.json`
in this folder.
Then open `test.html` (see below) to check that everything still passes, and copy the
folder to the site again.

## Trying it locally

ES modules and `fetch` don't work from `file://`, so serve the folder:

```bash
cd web/flybrain && python3 -m http.server 8765
# http://localhost:8765/            the demo
# http://localhost:8765/test.html   should say "all checks passed"
```

## Adding it to the portfolio

Copy this whole folder into the site's static files, the folder that gets served
as-is. For Next.js, Vite and most React setups that's `public/`; for Astro it's
`public/`; for a plain HTML site, anywhere. For example, `public/flybrain/`. You can
leave out `test.html`, `golden.json` and this README.

Then pick one of these.

**Link to it.** `/flybrain/` is a complete page with a title and explanation.

**Embed it with an iframe** (works with any framework):

```html
<iframe src="/flybrain/?embed" title="FlyBrain 2048: a fruit fly connectome playing 2048"
        style="width: 100%; height: 1100px; border: 0;" loading="lazy"></iframe>
```

`?embed` hides the page's heading and text and makes its background transparent.
Add `&theme=dark` or `&theme=light` to fix the theme; otherwise it follows the
visitor's system setting. Add `&view=3d` (or `front`, `top`, `side`) to choose the brain
view it starts on; otherwise it starts on the visitor's last choice, or the front. About 1,100px of height fits the two-column layout. In one
column, below 760px wide, it needs about 1,500px.

**Mount it directly in a page** (no iframe; the site's own fonts apply):

```html
<link rel="stylesheet" href="/flybrain/flybrain.css">
<div id="flybrain"></div>
<script type="module">
  import { mountFlyBrain } from "/flybrain/flybrain-demo.js";
  mountFlyBrain(document.getElementById("flybrain"));
</script>
```

In React, call `mountFlyBrain(ref.current)` from a `useEffect` and load the module with
`import("/flybrain/flybrain-demo.js")` so the bundler leaves it alone. Weights load from
the folder the script is in; pass `{ base: "/somewhere/" }` to change that, and
`{ autoplay: false }` to start paused, and `{ view: "3d" }` to choose the starting view. To match the site's colours, override the
`--fb-*` variables at the top of `flybrain.css` on `.fb`.

## Notes

- It pauses itself when scrolled out of view or in a background tab, so it doesn't use
  the visitor's CPU when nobody is watching. Visitors who ask for reduced motion get it
  paused at slow speed until they press Play, and a 3D view that only turns when dragged.
- The flat views show the whole box around the circuit, including the nerve cord, so
  the brain is smaller in the top and side views than in the front one. The 3D view fits
  the bulk of the circuit instead, as `play` does, so the nerve cord's far end swings
  out of frame as it turns.
- Speeds run from 0.25 to 80 moves a second, the same ladder as `play`, starting at 3.
  Up to 10 a second it replays each move's 8 thinking steps; faster than that it plays
  moves in batches and shows the brain's final state. If a device can't keep up, the
  speed control shows the rate it's actually managing (for example "80 moves / s · ~35
  here").
- It plays greedily (always the most likely move), as `eval` does, so its games match
  the evaluation numbers. Each game is different because tiles spawn randomly.
- The footer shows how long each move takes on the visitor's device.
- Any static host compresses `model.bin` further in transit if it gzips binary files.
  Most do.
