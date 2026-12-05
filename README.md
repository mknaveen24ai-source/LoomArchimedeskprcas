# LoomArchimedeskprcas

A single-screen 2D HTML5 Canvas/JS rotate-driven action-puzzle set inside tapestry weaving lofts. Rotate Archimedes screw-pumps along shuttle-weft arrays to lift water parcels to upper cisterns as color-coded barriers cycle through **Red → Amber → Cyan** phases while steering clear of moving tangled warp threads.

## Gameplay & Levels

- **Level 1 (`Loft I · Shuttle-Weft Introduction`)**: Single-screen introductory tapestry loft with a two-node Archimedes screw-pump array, a shuttle-weft transfer rail, one cycling Red/Amber/Cyan phase barrier, and **no active tangled warp threads**. Deliver **3 water parcels** to the Upper Cistern.
- **Level 2 (`Loft II · Tangled Warp Finale`)**: High-pressure finale featuring a three-node shuttle-weft Archimedes array, two upper cisterns with staggered cycling phase barriers, and **3 active moving tangled warp threads**. Deliver **5 water parcels** to win.
- **Barrier Phases**:
  - **Red (`SEALED`)**: Solid barrier; touching it spills the parcel and costs 1 Loom Integrity.
  - **Amber (`SHIFTING`)**: Caution phase; passable at reduced lift speed (`0.65x`) while transitioning toward Cyan.
  - **Cyan (`OPEN`)**: Clear full-speed flow (`1.0x`), with a warning pulse shortly before cycling back to Red.
- **Win / Lose & Instant Restart**: Losing 3 parcels (`0/3` Integrity) triggers the Lose screen. Press `R` (or click **Restart**) at any time for instant reset.

## Controls

| Action | Keyboard | Mouse / Pointer |
| :--- | :--- | :--- |
| **Rotate Screw-Pump (Lift / Reverse)** | `W` / `S`, `↑` / `↓`, or `E` / `Q` | Circular drag on crank hub, vertical drag on shaft, or **Mouse Wheel** |
| **Move Shuttle-Weft / Switch Node** | `A` / `D`, `←` / `→`, `Tab`, or `1`–`3` | Click any screw-pump node or along the shuttle-weft rail |
| **Start / Next Level / Replay** | `Space` or `Enter` | Click anywhere on the modal card |
| **Instant Restart** | `R` | Click **Restart (R)** button |
| **Toggle Audio** | `M` | Click **Sound** button |

## Running Locally & Testing

Start a static server from the repository root and open `http://localhost:8080`:

```bash
npm run serve
```

Run the unit and full playthrough simulation test suite (`node --test`):

```bash
npm test
```

## Project Structure

- [index.html](index.html) & [styles/main.css](styles/main.css) — Single-screen HTML5 Canvas shell and loft UI
- [src/main.js](src/main.js) — Canvas DPR setup, animation loop, and toolbar bindings
- [src/game/](src/game/) — Custom state, barriers, Archimedes screw-pumps, shuttle-weft, collisions, warp threads, input, audio, and engine
- [src/levels/](src/levels/) — Level 1 and Level 2 single-screen configurations
- [src/render/](src/render/) — Loft background, mechanisms/sprites, HUD, and win/lose overlay renderers
- [tests/](tests/) — Unit tests (`mechanics.test.js`) and full simulation tests (`simulation.test.js`)
