# Level Design Insights from LILA BLACK

Here are three actionable insights gathered using the Player Journey Visualization Tool, focusing on player flow, environmental threats, and map traversal.

## 1. Predictable Map Flow (Edge-Spawning)
* **What caught my eye:** Player journeys almost exclusively begin at the extreme borders of the map and immediately converge toward the center.
* **Back it up:** By watching the timeline playback from the start of multiple matches, the movement paths consistently originate on the outer perimeter. The edges of the map are quickly abandoned after the first few minutes.
* **Actionable Insight:** The current spawn logic makes player movement highly predictable. We should introduce randomized inland spawn points or allow players to actively choose their drop/spawn locations.
* **Affected Metrics:** Map utilization percentage, early-game engagement rate, and average time to first combat.
* **Why a level designer should care:** Because players immediately leave the edges, a large portion of the map's outer geometry and loot is wasted. Redesigning spawn logic ensures the entire map is utilized throughout the match, validating the development effort spent on outer POIs (Points of Interest).

## 2. Low Storm Lethality and Threat Level
* **What caught my eye:** The shrinking storm does not seem to pose a significant threat to players, acting more as a gentle nudge than a deadly mechanic.
* **Back it up:** When filtering the events to specifically look at the "Kill / Death Zones" heatmap, `KilledByStorm` events are incredibly rare across the vast majority of matches. 
* **Actionable Insight:** The storm needs to be more punishing to maintain match tension. We could increase the storm's movement speed/damage, or introduce randomized, localized "micro-storms" (red zones) inside the playable area to force players to rotate out of hiding spots.
* **Affected Metrics:** Player movement frequency (rotations), average match duration, and AFK/Bot survival rates.
* **Why a level designer should care:** In an extraction shooter/battle royale, the storm is the primary tool for pacing the match and forcing engagements. If players can easily outrun or ignore the storm, the mid-game becomes stagnant and lacks tension.

## 3. Rigid Terrain Navigation (Non-Interactive Obstacles)
* **What caught my eye:** Large topographical features (like mountains or massive terrains) are acting as complete dead zones that players are forced to awkwardly navigate around.
* **Back it up:** Tracking player movement lines shows heavy "U-shapes" or circular paths tracing the edges of these mountains. There are almost zero paths cutting across or climbing over them, creating tedious travel routes.
* **Actionable Insight:** These obstacles need to become interactive environments rather than just walls. We should add traversal utility (e.g., climbable surfaces, ziplines, jump pads) or carve tunnel pathways through the bases of the mountains.
* **Affected Metrics:** Time spent traversing vs. looting/fighting, and the rate of players getting "trapped" by the storm due to terrain bottlenecks.
* **Why a level designer should care:** When players are forced to walk around large obstacles, movement feels like a chore, and rotations become highly predictable to campers. Making vertical terrain traversable opens up new flanking routes, makes movement fun, and reduces frustration.