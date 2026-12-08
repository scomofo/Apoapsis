# Apoapsis

An interactive three-body dynamics lab that runs in the browser. Apoapsis
simulates the circular restricted three-body problem (CR3BP): two massive
bodies on a circular orbit, and a massless probe moving in their combined
gravity. In the frame that rotates with the two bodies there are five
equilibrium points — L1 through L5 — and the lab lets you drop probes on
them, watch which ones hold and which ones slide away, and see why.

The canvas opens on Sun–Earth L2 with JWST already in its halo orbit.

## What you can do

- **Switch systems.** Four mass ratios are built in, each with its real
  period and its real spacecraft:
  - *Earth–Moon* (μ = 0.01215, 27.32 days) — Lunar Gateway and Queqiao at
    L2, O'Neill colony sites at L5.
  - *Sun–Earth* (μ = 3.0034×10⁻⁶, 365.25 days) — SOHO and DSCOVR at L1,
    JWST, Gaia and Euclid at L2, the planned Vigil sentinel at L5.
  - *Sun–Jupiter* (μ = 9.5387×10⁻⁴, 4332.6 days) — the Greek camp at L4 and
    the Trojan camp at L5.
  - *Equal mass* (μ = 0.5, twin worlds) — no missions, because past the
    Routh limit the triangular points do not hold anything.
- **Drag the mass-ratio slider.** μ runs from 10⁻⁶ to 0.5. The five points
  move, the potential field rebuilds, and a stability badge flips when μ
  crosses the Routh critical value, μ ≈ 0.0385.
- **Drop probes.** Click a Lagrange point to place a probe there, with an
  optional kick. Collinear points shed their probes; L4 and L5 keep theirs
  on tadpole orbits while μ is below the limit.
- **Fling probes by hand.** Drag on the canvas to aim; a predicted path is
  drawn live from the release point and velocity before you let go.
- **Load real missions.** Fourteen spacecraft are catalogued with agency,
  years, status (active, complete, planned, en-route) and orbit kind —
  halo, Lissajous, tadpole, near-rectilinear halo (NRHO), or flyby:
  ISEE-3, SOHO, ACE, DSCOVR, Aditya-L1, WMAP, Gaia, JWST, Euclid, ARTEMIS,
  Queqiao, Gateway, Lucy, and Vigil.
- **Drop a Trojan swarm** at L4/L5, then perturb the whole fleet and watch
  it settle or disperse.
- **Toggle the overlays:** the effective-potential surface, the Hill
  forbidden regions for the selected probe's Jacobi constant, and probe
  trails. Pan with the keyboard or a two-finger drag, zoom, and use *Fit
  view* to reframe.
- **Switch frames.** The same motion can be viewed in the rotating frame,
  where the Lagrange points stand still, or in the inertial frame, where
  nothing stands still and the 1:1 dance is visible.
- **Read the stability essay.** A built-in sheet, "On stability — why three
  points fall and two can hold," explains saddles, the Routh limit, and
  what "stable" does and does not mean. Five guided lessons launch from it:
  the Sun–Jupiter swarm, past the Routh limit, Earth–Moon's barely-stable
  tadpoles, JWST orbiting L2, and leaving the rotating frame.

Sound effects (drops, perturbations, absorptions) are synthesized with the
Web Audio API and can be muted from the HUD.

## How it works

The physics lives in `src/lib/sim/cr3bp.ts` and is the standard planar CR3BP
in rotating-frame, dimensionless units (the two primaries sit at x = −μ and
x = 1 − μ):

- The effective potential is Ω = ½(x² + y²) + (1−μ)/r₁ + μ/r₂. Lagrange
  points are the zeros of ∇Ω. The three collinear points are found by
  Newton iteration on the syzygy line; L4 and L5 are the equilateral points
  (½ − μ, ±√3/2).
- Probe acceleration adds the Coriolis terms: a = (2ẏ + ∂Ω/∂x, −2ẋ + ∂Ω/∂y).
  Trajectories are integrated with fixed-step RK4.
- The Jacobi constant C = 2Ω − v² is computed per probe; it is the only
  integral of the problem, and it decides which Hill regions are open to
  that probe.
- Halo orbits around the collinear points start from the linear planar
  Lyapunov solution (amplitude and in-plane frequency from the Hessian of Ω
  at the point).
- L4/L5 linear stability is decided by the Routh criterion: stable iff
  μ < ½(1 − √(69)/9) ≈ 0.0385, equivalently 27μ(1−μ) < 1.

The engine (`src/lib/sim/engine.ts`) runs the simulation on a 2D canvas
outside React's render loop and publishes a HUD snapshot (pause state, time
scale, frame, μ, probe count, elapsed simulated days, the selected probe's
Jacobi constant) that the React HUD polls. Rendering — starfield, potential
field, contours, Hill mask, halo ghosts, trails, predicted fling paths — is
in `src/lib/sim/draw.ts`. The potential field and Hill mask are precomputed
to offscreen canvases per μ rather than redrawn per pixel per frame.

## Run it

```sh
npm ci
npm run dev   # http://localhost:8087
```

Port 8087 is a preference, not a requirement. `startup.sh` (or
`node scripts/dev-server.mjs`) starts the same server in the background
from any checkout location. Port selection is shared by both paths:

1. An explicit `PORT`, CLI `--port`, or `DEV_PORT` wins; it must be an
   integer from 1 to 65535, and if it is occupied startup fails rather
   than silently moving.
2. Otherwise a healthy server already belonging to this checkout is
   reused, verified by a dev-only identity endpoint tied to the
   repository path — a bare HTTP 200 is not enough.
3. Otherwise ports are scanned from the preferred port up to 50 above it.

See `docs/dev-launcher.md` for the full launcher contract and
`AGENTS.project.md` for the port rules. `npm run build` produces the
production build and runs the database migrations; `npm run preview`
serves the built output.

The app is built on React 19, TanStack Start/Router, Vite, and Tailwind
CSS 4. Sign-in and per-user storage come from the app-builder scaffold
(Better Auth, PGlite/Postgres via Kysely, migrations in `migrations/auth/`);
the simulator itself needs no account.

## Files

- `src/routes/index.tsx` — the single route; mounts the simulator.
- `src/components/sim/simulator.tsx` — canvas host and engine lifecycle.
- `src/components/sim/hud.tsx` — system picker, μ and time-scale sliders,
  point and mission panels, overlay toggles.
- `src/components/sim/stability-sheet.tsx` — the "On stability" essay sheet.
- `src/lib/sim/cr3bp.ts` — potential, gradient, Jacobi constant, Lagrange
  point solver, RK4, path prediction, Lyapunov orbit seed.
- `src/lib/sim/engine.ts` — simulation loop, probes, camera, pointer
  input (fling, pan, pinch), lessons, mission loading.
- `src/lib/sim/draw.ts` — all canvas rendering, including the cached
  potential field, contour and Hill-mask builders.
- `src/lib/sim/systems.ts` — the four systems and the per-point copy.
- `src/lib/sim/missions.ts` — the fourteen catalogued spacecraft.
- `src/lib/sim/stability.ts` — essay text, the five lessons, per-system
  stability notes.
- `src/lib/sim/audio.ts` — Web Audio sound effects.
- `src/lib/sim/types.ts` — shared types (`Probe`, `Halo`, `HudSnapshot`,
  `EngineApi`).
- `scripts/` — dev launcher, preview tooling, and the platform scaffold
  scripts, most with their own tests.
- `docs/dev-launcher.md` — launcher behaviour and focused validation.

## Checks

```sh
npm test            # Node test runner: scripts/*.test.mjs plus the
                    # app-data and auth-gate TypeScript tests
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm run check:auth  # auth invariant check
```

The `Dev launcher` GitHub Actions workflow runs the launcher test subset
(`scripts/dev-ports.test.mjs`, `scripts/dev-launch.test.mjs`, plus the
preview tests on Linux) on Ubuntu and native Windows, on Node 24, whenever
the launcher files change. It exercises real TCP/HTTP listeners and a real
`.cmd` shim fixture; it does not certify the full application build.

Exported from a Grok App Builder project.
