# Apoapsis

An interactive three-body dynamics lab. Explore the circular restricted
three-body problem: the five Lagrange points, Hill forbidden regions, mass
ratio vs. stability, and the real spacecraft parked at the quiet points.

## Run it

```sh
npm ci
npm run dev   # http://localhost:8087
```

## Layout

- `src/components/sim/` — simulator, HUD and the stability sheet
- `src/lib/sim/` — CR3BP engine (`cr3bp.ts`), simulation engine and mission data

Exported from a Grok App Builder project.
