# LILA BLACK – Player Journey Visualization Tool

A web-based visualization tool built for the **LILA Games Product Engineer Assessment**. The application enables Level Designers to explore player movement, combat activity, and gameplay patterns using production telemetry data from **LILA BLACK**.

## Live Demo

**Deployment:** http://13.60.72.219

> **Note:** The application is hosted on AWS EC2 and currently serves over **HTTP**.

---
![alt text](image.png)

![alt text](image-1.png)

## Overview

Level Designers often work with raw telemetry data that is difficult to interpret directly. This tool transforms gameplay events into an interactive visualization, making it easy to analyze:

* Player movement across different maps
* Combat hotspots
* Loot distribution
* Storm deaths
* Human vs Bot behavior
* Match progression over time

The application preprocesses raw Parquet telemetry into optimized JSON files, allowing the frontend to load and render matches quickly.

---

## Features

### Interactive Match Playback

* Smooth timeline playback
* Adjustable playback speed (1x–60x)
* Play, pause, and seek through an entire match

### Player Journey Visualization

* Displays complete player paths
* Correct world-to-minimap coordinate mapping
* Distinguishes human players and bots

### Event Visualization

Different gameplay events are rendered using unique markers:

* Human Players
* Bots
* Kills
* Deaths
* Loot
* Storm Deaths

### Heatmaps

Visualize:

* High-traffic areas
* Kill hotspots
* Death zones

using HTML5 Canvas for fast rendering.

### Filtering

Filter matches by:

* Map
* Match ID
* Bot visibility

---

## Tech Stack

### Data Processing

* Python
* PyArrow

### Backend

* FastAPI
* Uvicorn

### Frontend

* HTML5
* Bootstrap 5
* Vanilla JavaScript
* HTML5 Canvas

### Hosting

* AWS EC2 (Ubuntu)

---

## Project Structure

```text
.
├── main.py                  # FastAPI backend
├── process_data.py          # Preprocesses raw Parquet files
├── index.html               # Frontend entry point
├── app.js                   # Visualization logic
├── processed/
│   ├── index.json
│   └── matches/
├── minimaps/
├── player_data/
├── requirements.txt
├── ARCHITECTURE.md
├── INSIGHTS.md
└── README.md
```

---

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<repository-name>.git

cd <repository-name>
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

Activate it:

**Linux/macOS**

```bash
source .venv/bin/activate
```

**Windows**

```bash
.venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

---

## Processing the Dataset

The repository already includes the processed JSON files inside the `processed/` directory.

You only need to run preprocessing if you are using new telemetry data.

Place the raw dataset inside:

```text
player_data/
```

Then execute:

```bash
python process_data.py
```

The preprocessing script:

* Reads all Parquet files
* Decodes byte-encoded events
* Identifies human players and bots
* Reconstructs complete matches
* Converts world coordinates into minimap pixel coordinates
* Generates optimized JSON files for the frontend

---

## Running the Application

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Open your browser:

```text
http://localhost:8000
```

---

## Environment Variables

This project does not require any environment variables or external database configuration.

All gameplay data is preprocessed into static JSON files and served directly by the FastAPI backend.

---

## Documentation

This repository also contains:

* **ARCHITECTURE.md** — System architecture, design decisions, coordinate mapping, assumptions, and trade-offs.
* **INSIGHTS.md** — Three gameplay insights discovered using the visualization tool, along with supporting evidence and possible design actions.

---

## Submission Checklist

* Interactive visualization tool
* Player paths rendered correctly
* Human and bot differentiation
* Kill, Death, Loot, and Storm event visualization
* Timeline playback
* Heatmap overlays
* Match and map filtering
* Architecture documentation
* Gameplay insights
* Live deployment

---

## License

This project was developed as part of the **LILA Games Product Engineer Assessment** and is intended solely for evaluation purposes.
