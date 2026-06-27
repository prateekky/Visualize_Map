// Map configurations from the README
const MAP_CONFIGS = {
    "AmbroseValley": { scale: 900, originX: -370, originZ: -473, image: "minimaps/AmbroseValley_Minimap.png" },
    "GrandRift":     { scale: 581, originX: -290, originZ: -290, image: "minimaps/GrandRift_Minimap.png" },
    "Lockdown":      { scale: 1000, originX: -500, originZ: -500, image: "minimaps/Lockdown_Minimap.jpg" }
};

// Canvas Setup
const canvas = document.getElementById("gameMap");
const ctx = canvas.getContext("2d");

// State
let allMatches = [];
let currentMatchData = null;
let currentMap = "AmbroseValley";
let mapImage = new Image();
let lastFrameTime = 0;

let minTime = 0, maxTime = 0, currentTime = 0;
let isPlaying = false;
let animationId = null;

// ==========================================
// 1. Math: World to Minimap Pixels
// ==========================================
function worldToPixels(x, z, mapConfig) {
    const u = (x - mapConfig.originX) / mapConfig.scale;
    const v = (z - mapConfig.originZ) / mapConfig.scale;
    return {
        px: u * 1024,
        py: (1 - v) * 1024 // Y is flipped in 2D graphics
    };
}

// FIX 4: drawMarker was called throughout draw() but never defined — added it here
function drawMarker(px, py, color, radius) {
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

// ==========================================
// 2. Data Fetching
// ==========================================
async function loadIndex() {
    const res = await fetch("http://localhost:8000/api/matches"); // Update if your API URL is different
    allMatches = await res.json();
    populateMatchDropdown();
}

async function loadMatch(matchId) {
    const res = await fetch(`http://localhost:8000/api/match/${matchId}`);
    currentMatchData = await res.json();
    
    // Find min and max time for the slider
    minTime = Infinity;
    maxTime = -Infinity;
    
    currentMatchData.players.forEach(player => {
        player.events.forEach(ev => {
            if (ev.time < minTime) minTime = ev.time;
            if (ev.time > maxTime) maxTime = ev.time;
        });
    });

    currentTime = minTime;
    document.getElementById("timeSlider").min = minTime;
    document.getElementById("timeSlider").max = maxTime;
    document.getElementById("timeSlider").value = currentTime;
    
    draw();
}

// ==========================================
// 3. Rendering Logic (Now with smooth interpolation!)
// ==========================================
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mapImage.complete) {
        ctx.drawImage(mapImage, 0, 0, 1024, 1024);
    }

    if (!currentMatchData) return;

    const showBots = document.getElementById("showBots").checked;
    const config = MAP_CONFIGS[currentMap];

    currentMatchData.players.forEach(player => {
        if (player.is_bot && !showBots) return;

        // Get events up to the current time
        const pastEvents = player.events.filter(e => e.time <= currentTime);
        if (pastEvents.length === 0) return;

        // 1. Draw the trail (Path)
        ctx.beginPath();
        ctx.strokeStyle = player.is_bot ? "rgba(150, 150, 150, 0.4)" : "rgba(0, 150, 255, 0.6)";
        ctx.lineWidth = 2;

        pastEvents.forEach((ev, index) => {
            const coords = worldToPixels(ev.x, ev.z, config);
            if (index === 0) ctx.moveTo(coords.px, coords.py);
            else ctx.lineTo(coords.px, coords.py);
            
            // Draw special events (Kills / Deaths)
            if (ev.event === "Kill" || ev.event === "BotKill") {
                drawMarker(coords.px, coords.py, "red", 5);
            }
            if (ev.event === "KilledByStorm") {
                drawMarker(coords.px, coords.py, "purple", 6);
            }
            if (ev.event === "Loot") {
                drawMarker(coords.px, coords.py, "gold", 3);
            }
        });
        ctx.stroke();

        // 2. Smooth Interpolation for current position
        const prevEvent = pastEvents[pastEvents.length - 1];
        const nextEvent = player.events.find(e => e.time > currentTime);
        
        let currentX = prevEvent.x;
        let currentZ = prevEvent.z;

        // If there is a next event, calculate exactly where they are between the two points
        if (nextEvent) {
            const timeDiff = nextEvent.time - prevEvent.time;
            if (timeDiff > 0) {
                const progress = (currentTime - prevEvent.time) / timeDiff;
                currentX = prevEvent.x + (nextEvent.x - prevEvent.x) * progress;
                currentZ = prevEvent.z + (nextEvent.z - prevEvent.z) * progress;
            }
        }

        const currentCoords = worldToPixels(currentX, currentZ, config);
        
        // Draw the moving player dot
        drawMarker(
            currentCoords.px, 
            currentCoords.py, 
            player.is_bot ? "#888" : "#fff", 
            player.is_bot ? 3 : 5
        );
    });

    // Update time display smoothly
    const elapsedSeconds = Math.floor((currentTime - minTime)/1000);
    document.getElementById("timeDisplay").innerText = 
        `${Math.floor(elapsedSeconds/60)}:${(elapsedSeconds%60).toString().padStart(2, '0')}`;
}

// ==========================================
// 4. Time-based Playback Loop
// ==========================================
document.getElementById("playBtn").addEventListener("click", () => {
    isPlaying = !isPlaying;
    document.getElementById("playBtn").innerText = isPlaying ? "Pause" : "Play";
    document.getElementById("playBtn").className = isPlaying ? "btn btn-warning btn-sm px-4" : "btn btn-success btn-sm px-4";
    
    if (isPlaying) {
        lastFrameTime = performance.now(); // Start tracking real time
        animationId = requestAnimationFrame(playbackLoop);
    } else {
        cancelAnimationFrame(animationId);
    }
});

function playbackLoop(timestamp) {
    if (!isPlaying) return;
    
    // 1. Calculate how much REAL time passed since last frame (delta time)
    const deltaMs = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    
    // 2. Multiply by selected speed
    const playbackSpeed = parseInt(document.getElementById("speedSelect").value);
    currentTime += ((deltaMs * playbackSpeed)/10); 
    
    if (currentTime >= maxTime) {
        currentTime = maxTime;
        isPlaying = false;
        document.getElementById("playBtn").innerText = "Play";
        document.getElementById("playBtn").className = "btn btn-success btn-sm px-4";
    }
    
    document.getElementById("timeSlider").value = currentTime;
    draw();
    
    if (isPlaying) {
        animationId = requestAnimationFrame(playbackLoop);
    }
}

// ==========================================
// 5. UI Event Listeners
// ==========================================

// matchSelect listener
document.getElementById("matchSelect").addEventListener("change", (e) => {
    const matchId = e.target.value;
    if (matchId) {
        // Stop any active playback before loading a new match
        isPlaying = false;
        cancelAnimationFrame(animationId);
        document.getElementById("playBtn").innerText = "Play";
        document.getElementById("playBtn").className = "btn btn-success btn-sm px-4";
        loadMatch(matchId);
    }
});

// map switching
document.getElementById("mapSelect").addEventListener("change", (e) => {
    currentMap = e.target.value;
    currentMatchData = null;

    // Stop playback
    isPlaying = false;
    cancelAnimationFrame(animationId);
    document.getElementById("playBtn").innerText = "Play";
    document.getElementById("playBtn").className = "btn btn-success btn-sm px-4";

    // Swap the minimap image
    mapImage = new Image();
    mapImage.src = MAP_CONFIGS[currentMap].image;
    mapImage.onload = () => draw();

    // Re-populate match list for the new map
    populateMatchDropdown();
    draw();
});


document.getElementById("timeSlider").addEventListener("input", (e) => {
    currentTime = parseFloat(e.target.value);
    draw();
});


function populateMatchDropdown() {
    const select = document.getElementById("matchSelect");
    select.innerHTML = "<option value=''>-- Select a match --</option>";
    allMatches.filter(m => m.map_id === currentMap).forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.match_id;
        opt.innerText = `${m.match_id.split('.')[0]} (${m.players} players)`;
        select.appendChild(opt);
    });
}

// Initialize
mapImage.src = MAP_CONFIGS[currentMap].image;
mapImage.onload = () => draw();
loadIndex();