# Architecture & Technical Decisions

## What I built and why I picked it
I chose a lightweight, highly optimized stack focused on performance and simplicity, avoiding the trap of over-engineering (like deploying a Postgres database for ~8MB of data).
* **Data Processing:** Python (Pandas/PyArrow) to pre-process the Parquet files. 
* **Backend:** FastAPI to serve the APIs and static assets.
* **Frontend:** Plain HTML, Bootstrap, and Vanilla JavaScript with HTML5 `<canvas>`.
* **Hosting:** AWS EC2.

I picked Vanilla JS + `<canvas>` because it offers the most granular control over the 60fps render loop for the timeline playback, allowing for smooth interpolations without the overhead of a heavy frontend framework like React.

## How data flows
1. **Pre-processing (Offline):** A Python script iterates through all raw Parquet files, decodes the byte strings, flags bots vs. humans, sorts by timestamp, drops the unused `y` (elevation) coordinate to reduce payload size, and groups the data by `match_id` into static JSON files.
2. **Serving (Backend):** FastAPI loads the lightweight JSON index into memory. When a match is requested, it serves the pre-compiled JSON file directly. 
3. **Rendering (Frontend):** The browser fetches the JSON. The `app.js` script filters events based on the current timeline state, computes the pixel coordinates, and draws paths, markers, and heatmaps on the `<canvas>` via `requestAnimationFrame`.

## Coordinate Mapping Approach
The trickiest part was converting 3D world coordinates (`x`, `z`) into 2D pixel coordinates for a 1024x1024 image. 
I implemented a utility function `worldToPixels(x, z, mapConfig)`:
1. Converted `x` and `z` into a normalized UV range (0.0 to 1.0) using `(coordinate - origin) / scale`.
2. Multiplied the UV value by 1024 to get pixel coordinates.
3. Flipped the vertical axis (`(1 - v) * 1024`) because 2D canvas origin (0,0) is top-left, whereas 3D world origins are typically bottom-left or center.

## Assumptions Made
* **Elevation ignored:** I assumed the `y` coordinate was vertical elevation in the 3D space, which isn't renderable on a top-down 2D minimap. I stripped this out during pre-processing to save network bandwidth.
* **Smooth Playback:** Raw telemetry data "skips" (samples every few seconds). I assumed Level Designers would want smooth movement, so I calculated delta time and linearly interpolated player coordinates between their previous and next known events during playback.

## Major Trade-offs

| Option Considered | Decision Made | Rationale |
| :--- | :--- | :--- |
| **PostgreSQL vs. Static JSONs** | Static JSONs via FastAPI | Setting up a relational DB for 8MB of data is overkill. Pre-computing matches into JSON files gives O(1) read times and lightning-fast API responses. |
| **React vs. Vanilla JS / Canvas** | Vanilla JS / Canvas | Allowed me to ship faster and manage the complex `requestAnimationFrame` loop natively without fighting React's render cycle and state batching. |
| **Third-Party Heatmap Lib** | HTML5 Canvas Blend Modes | Instead of importing a heavy mapping library (like Leaflet or deck.gl), I used `ctx.globalCompositeOperation = "screen"` to naturally create glowing heatmaps where kill/death coordinates overlap. |