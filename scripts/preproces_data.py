from pathlib import Path
import json
import uuid

# import pandas as pd
import pyarrow.parquet as pq

###############################################################
# CONFIG
###############################################################

PLAYER_DATA_DIR = Path("player_data")
OUTPUT_DIR = Path("processed")

MATCH_DIR = OUTPUT_DIR / "matches"

MATCH_DIR.mkdir(parents=True, exist_ok=True)

MAP_CONFIG= {
    "AmbroseValley": {
        "scale": 900,
        "origin_x": -370,
        "origin_z": -473,
    },
    "GrandRift": {
        "scale": 581,
        "origin_x": -290,
        "origin_z": -290,
    },
    "Lockdown": {
        "scale": 1000,
        "origin_x": -500,
        "origin_z": -500,
    }
}
MINIMAP_SIZE=1024

###############################################################
# Helpers
###############################################################

def is_bot(user_id: str) -> bool:
    """
    Humans use UUIDs.
    Bots use numeric ids.
    """
    try:
        uuid.UUID(str(user_id))
        return False
    except Exception:
        return True


def decode_event(e):
    if isinstance(e, bytes):
        return e.decode("utf-8")
    return str(e)

#WORLD TO PIXEL
# Step 1: Convert world coords to UV (0-1 range)
    # u = (x - origin_x) / scale
    # v = (z - origin_z) / scale

    # Step 2: Convert UV to pixel coords (1024x1024 image)
    # pixel_x = u * 1024
    # pixel_y = (1 - v) * 1024    ← Y is flipped (image origin is top-left)
def word_to_pixel(map_id, x, z):
    cfg=MAP_CONFIG[map_id]

    u=(x-cfg["origin_x"])/cfg["scale"]
    v=(z-cfg["origin_z"])/cfg["scale"]

    pixel_x=u*MINIMAP_SIZE
    pixel_y=(1-v)*MINIMAP_SIZE

    return pixel_x, pixel_y

###############################################################
# Load every parquet file
###############################################################

matches = {}

for day_folder in sorted(PLAYER_DATA_DIR.iterdir()):

    if not day_folder.is_dir():
        continue

    date = day_folder.name

    print(f"Processing {date}")

    for file in day_folder.iterdir():

        if not file.is_file():
            continue

        try:
            table = pq.read_table(file)
            df = table.to_pandas()

        except Exception as e:
            print("Skipping", file.name, e)
            continue

        df["event"] = df["event"].apply(decode_event)

        df = df.sort_values("ts")

        user_id = str(df.iloc[0]["user_id"])
        match_id = str(df.iloc[0]["match_id"])
        map_id = str(df.iloc[0]["map_id"])

        player = {
            "user_id": user_id,
            "is_bot": is_bot(user_id),
            "events": []
        }

        for row in df.to_dict(orient="records"):
            ts=row["ts"]

            if hasattr(ts, "value"):
                time_ms=int(ts.value // 1_000_000)
            else:
                time_ms=int(ts)

            pixel_x, pixel_z=word_to_pixel(
                map_id,
                float(row["x"]),
                float(row["z"])
            )
            
            player["events"].append({
                "time":time_ms,
                "event":row["event"],
                "x": float(row["x"]),
                "z": float(row["z"]), # dropped 'y'

                "pixel_x":round(pixel_x,2),
                "pixel_z":round(pixel_z,2)
            })

        if match_id not in matches:

            matches[match_id] = {
                "match_id": match_id,
                "map_id": map_id,
                "date": date,
                "players": []
            }

        matches[match_id]["players"].append(player)

###############################################################
# Save one JSON per match
###############################################################

index = []

for match_id, match in matches.items():

    outfile = MATCH_DIR / f"{match_id}.json"

    with open(outfile, "w") as f:
        json.dump(match, f)

    index.append({
        "match_id": match_id,
        "map_id": match["map_id"],
        "date": match["date"],
        "players": len(match["players"])
    })

###############################################################
# Save index
###############################################################

with open(OUTPUT_DIR / "index.json", "w") as f:
    json.dump(index, f, indent=2)

print("Done.")
print(f"{len(matches)} matches written.")