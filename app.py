from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
from pathlib import Path

app=FastAPI()

#allow frontend to talk to API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
)

OUTPUT_DIR=Path("processed")


@app.get("/api/matches")
def get_matches():
    """Returns the index of all matches to populate the frontend dropdown"""
    with open(OUTPUT_DIR / "index.json", "r") as f:
        return json.load(f)
    
@app.get("/api/match/{match_id}")
def get_match_data(match_id: str):
    """Returns the pre-computed JSON for a specific match"""
    match_file= OUTPUT_DIR / "matches" / f"{match_id}.json"
    if not match_file.exists():
        return {"error": "Match not found"}
    
    with open(match_file, "r") as f:
        return json.load(f)