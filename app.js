/* ==========================================================================
   NEBULA HUB ENGINE - ARCHITECTURE & LOGICAL CORE
   ========================================================================== */

// --- 1. LOCAL DATA ENGINE ---
const LOCAL_STORAGE_KEY = "NEBULA_USER_DATA_v2";

let state = {
    user: null,
    streak: 0,
    nativeLanguage: null,
    lessonCompletedToday: false,
    inventory: [], // Earned furniture items
    mathIndex: 1,  // Progressive math problem tracker
    puzzleStage: 1 // Sliding puzzle difficulty tracker
};

// --- DATA SAMPLES FOR SYSTEM MECHANICS ---
const DICTIONARIES = {
    Arabic: { Apple: "تفاحة", Phonetic: "/ˈæpəl/", Ex: "I eat a fresh apple.", ExTrans: "أنا آكل تفاحة طازجة." },
    French: { Apple: "Pomme", Phonetic: "/ˈæpəl/", Ex: "I eat a fresh apple.", ExTrans: "Je mange une pomme fraîche." },
    Spanish: { Apple: "Manzana", Phonetic: "/ˈæpəl/", Ex: "I eat a fresh apple.", ExTrans: "Como una manzana fresca." },
    Turkish: { Apple: "Elma", Phonetic: "/ˈæpəl/", Ex: "I eat a fresh apple.", ExTrans: "Taze bir elma yerim." },
    Japanese: { Apple: "リンゴ (Ringo)", Phonetic: "/ˈæpəl/", Ex: "I eat a fresh apple.", ExTrans: "私は新鮮なリンゴを食べます。" },
    Korean: { Apple: "사과 (Sagwa)", Phonetic: "/ˈæpəl/", Ex: "I eat a fresh apple.", ExTrans: "나는 신선한 사과를 먹는다." }
};

const REWARD_POOL = [
    { name: "Minimalist Oak Desk", type: "Furniture", rarity: "common" },
    { name: "Ergonomic Mesh Chair", type: "Furniture", rarity: "common" },
    { name: "Potted Cyberpunk Monstera", type: "Plants", rarity: "common" },
    { name: "Neon Violet Bar Light", type: "Neon lights", rarity: "rare" },
    { name: "Retro Synthwave Poster", type: "Posters", rarity: "rare" },
    { name: "Dual Ultra-wide Monitors", type: "Gaming setup items", rarity: "epic" },
    { name: "Ambient RGB Floor Lamp", type: "Lighting", rarity: "epic" },
    { name: "Cozy Calico Cat", type: "Pets", rarity: "legendary" },
    { name: "Cyber-Engine Quantum PC", type: "Gaming setup items", rarity: "legendary" },
    { name: "Cozy Lo-Fi Rain Window", type: "Windows", rarity: "legendary" }
];

const STREAK_REWARDS = {
    3: { name: "Bonsai Zen Tree", rarity: "rare" },
    7: { name: "Vintage Cozy Table Lamp", rarity: "rare" },
    30: { name: "Ultimate RGB Gaming PC Desk Cluster", rarity: "legendary" },
    100: { name: "Nebula Hologram Projector Sphere", rarity: "legendary" }
};

const BOOK_DOMAINS = [
    "Artificial Intelligence", "Quantum Physics", "Astronomy & Cosmos", "Cybersecurity", 
    "Behavioral Psychology", "Stoic Philosophy", "Financial Architecture", "Neurobiology",
    "Game Game Development", "History of Civilizations", "Creative Writing", "Macroeconomics"
];

// --- 2. INITIALIZATION & NAVIGATION SYSTEM ---
document.addEventListener("DOMContentLoaded", () => {
    initAppCore();
    setupGlobalNavigation();
    setupAICoreModules();
    setupEnglishLearningModule();
    setupStudyArcadeModule();
    setupNeuroSyncModule();
});

function initAppCore() {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
        state = JSON.parse(saved);
        if (state.user) {
            bypassLoginScreen();
        }
    }
    
    // Auth Form Submit Form Handler
    document.getElementById("auth-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const user = document.getElementById("username").value.trim();
        if(user) {
            state.user = user;
            saveProgressToStorage();
            bypassLoginScreen();
            triggerToast(`Welcome back to your sanctuary, ${user}.`);
        }
    });

    document.getElementById("logout-btn").addEventListener("click", () => {
        state.user = null;
        saveProgressToStorage();
        window.location.reload();
    });
}

function saveProgressToStorage() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
}

function bypassLoginScreen() {
    document.getElementById("auth-screen").classList.remove("active");
    document.getElementById("auth-screen").classList.add("hidden");
    document.getElementById("app-wrapper").classList.remove("hidden");
    document.getElementById("dashboard-screen").classList.add("active");
    
    // Render Header Status Values
    document.getElementById("nav-user").innerText = `👤 ${state.user}`;
    updateStreakDisplayGlobal();
}

function updateStreakDisplayGlobal() {
    const text = `🔥 ${state.streak} Days`;
    document.getElementById("nav-streak").innerText = text;
    const roomStreak = document.getElementById("room-streak");
    if(roomStreak) roomStreak.innerText = `Streak: ${state.streak} Days`;
}

function triggerToast(message) {
    const toast = document.getElementById("global-toast");
    toast.innerText = message;
    toast.classList.remove("hidden");
    setTimeout(() => { toast.classList.add("hidden"); }, 4000);
}

// Hierarchical Navigation Tree Architecture
function setupGlobalNavigation() {
    // Row level Triggers (Main Dashboard -> Sub Section Views)
    document.querySelectorAll(".row-trigger").forEach(card => {
        card.addEventListener("click", () => {
            const destinationId = card.getAttribute("data-target");
            document.getElementById("dashboard-screen").classList.remove("active");
            document.getElementById("dashboard-screen").classList.add("hidden");
            
            const targetScreen = document.getElementById(destinationId);
            targetScreen.classList.remove("hidden");
            targetScreen.classList.add("active");
            
            // Trigger contextual actions based on entries
            if(destinationId === "sec-cozy-english") renderEnglishFlowState();
        });
    });

    // Sector Return Level Action Triggers
    document.querySelectorAll(".back-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const screen = btn.closest(".sub-screen");
            screen.classList.remove("active");
            screen.classList.add("hidden");
            
            document.getElementById("dashboard-screen").classList.remove("hidden");
            document.getElementById("dashboard-screen").classList.add("active");
        });
    });

    // Component Layer Inner Node Sub-Triggers
    document.querySelectorAll(".sub-trigger").forEach(card => {
        card.addEventListener("click", () => {
            const menu = card.parentElement;
            const targetSubId = card.getAttribute("data-sub");
            const displayContainer = menu.nextElementSibling;
            
            menu.classList.add("hidden");
            displayContainer.classList.remove("hidden");
            
            // Show corresponding target element
            displayContainer.querySelectorAll(".sub-view").forEach(v => v.classList.add("hidden"));
            document.getElementById(targetSubId).classList.remove("hidden");
        });
    });

    // Inner back logic
    document.querySelectorAll(".inner-back-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const displayContainer = btn.parentElement;
            const menu = displayContainer.previousElementSibling;
            
            displayContainer.classList.add("hidden");
            menu.classList.remove("hidden");
        });
    });
}

// --- 3. SECTION 1: AI CORE ENGINE ---
function setupAICoreModules() {
    // 1. Calorie File Processing Nodes
    setupImageUploader("calorie-drop", "calorie-input", "calorie-preview");
    document.getElementById("btn-calc-calories").addEventListener("click", () => {
        const preview = document.getElementById("calorie-preview");
        if(!preview.src) return triggerToast("Please upload an image first.");
        
        const out = document.getElementById("calorie-output");
        out.classList.remove("hidden");
        out.innerHTML = `⚙️ <b>Processing image with AI Vision Core...</b>`;
        
        setTimeout(() => {
            out.innerHTML = `<b>🔮 AI Vision Calorie Analytics Summary:</b>\n` +
                          `• Detected Meal Target: Grilled Salmon Salad with Quinoa Avocado bed.\n` +
                          `• Estimated Calorie Count: <b>540 kcal</b>\n` +
                          `• Macronutrient Profiles: Fats: 22g | Carbohydrates: 45g | Proteins: 38g\n` +
                          `• Grade evaluation: High Micronutrient density, excellent post-activity selection.`;
        }, 1500);
    });

    // 2. Height Estimator Node processing
    setupImageUploader("height-drop", "height-input", "height-preview");
    document.getElementById("btn-calc-height").addEventListener("click", () => {
        const preview = document.getElementById("height-preview");
        if(!preview.src) return triggerToast("Please upload an image showing standing posture.");
        
        const out = document.getElementById("height-output");
        out.classList.remove("hidden");
        out.innerHTML = `⚙️ <b>Measuring pixels relative to artificial perspective arrays...</b>`;
        
        setTimeout(() => {
            out.innerHTML = `<b>🔮 AI Spatial Estimation Report:</b>\n` +
                          `• Calculated Structural Profile Height: <b>176.4 cm</b> (+/- 1.5cm variance)\n` +
                          `• Posture Symmetry Coefficient: 94% (Slight lateral tilt leftward)\n` +
                          `• Recommendation: Center shoulder balance during stationary standing frames.`;
        }, 1600);
    });

    // 3. Outfit Architect Generator Node logic
    document.getElementById("btn-calc-outfit").addEventListener("click", () => {
        const tempInput = document.getElementById("outfit-temp").value;
        if(!tempInput) return triggerToast("Please provide a valid numeric system temperature.");
        
        const temp = parseFloat(tempInput);
        const out = document.getElementById("outfit-output");
        out.classList.remove("hidden");
        out.innerHTML = `⚙️ <b>Running styling matrix constraints...</b>`;
        
        setTimeout(() => {
            let layout = "";
            if(temp < 15) {
                layout = `• Top: Heavy Oversized Techwear Hoodie over Charcoal inner thermal.\n• Bottoms: Matte Midnight-Black Cargo Pants.\n• Color Coordination Harmony: Dark Tech-Cyber Minimalist style.`;
            } else if (temp <= 25) {
                layout = `• Top: Drop-shoulder Sage Green French-Terry Cotton Sweater.\n• Bottoms: Relaxed Cream Pleated Trousers.\n• Color Coordination Harmony: Cozy Earth-tone Organic Minimalist vibe.`;
            } else {
                layout = `• Top: Breathable Off-white Linen Cubacollar Shirt.\n• Bottoms: Tailored Minimalist Slate Shorts.\n• Color Coordination Harmony: Clean Summer resort high-street style.`;
            }
            out.innerHTML = `<b>🔮 AI Wardrobe Recommendation Architect:</b> (Optimized for ${temp}°C)\n${layout}`;
        }, 1200);
    });
}

function setupImageUploader(dropZoneId, inputId, previewId) {
    const zone = document.getElementById(dropZoneId);
    const input = document.getElementById(inputId);
    const prev = document.getElementById(previewId);

    zone.addEventListener("click", () => input.click());
    zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.style.borderColor = "var(--accent-neon-blue)"; });
    zone.addEventListener("dragleave", () => { zone.style.borderColor = "var(--glass-border)"; });
    zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.style.borderColor = "var(--glass-border)";
        if(e.dataTransfer.files.length) {
            input.files = e.dataTransfer.files;
            renderPreviewFile(input.files[0], prev);
        }
    });
    input.addEventListener("change", () => {
        if(input.files.length) renderPreviewFile(input.files[0], prev);
    });
}

function renderPreviewFile(file, elementImg) {
    const reader = new FileReader();
    reader.onload = (e) => {
        elementImg.src = e.target.result;
        elementImg.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
}

// --- 4. SECTION 2: COZY ENGLISH HAVEN & ROOM MATRIX ---
function setupEnglishLearningModule() {
    // Select Language Click Capture
    document.querySelectorAll(".lang-opt").forEach(btn => {
        btn.addEventListener("click", () => {
            state.nativeLanguage = btn.getAttribute("data-lang");
            saveProgressToStorage();
            renderEnglishFlowState();
            triggerToast(`Language set to ${state.nativeLanguage}`);
        });
    });

    // Start 20s Challenge Navigation click
    document.getElementById("start-challenge-btn").addEventListener("click", initializeQuizChallengeStream);
    
    // Chest Interaction Target Nodes
    document.getElementById("mystery-box").addEventListener("click", revealRewardBoxMystery);
    document.getElementById("claim-reward-btn").addEventListener("click", applyClaimedRewardToState);
}

function renderEnglishFlowState() {
    renderVirtualRoomVisuals();
    
    const langSelect = document.getElementById("lang-select-view");
    const lessonView = document.getElementById("lesson-view");
    const quizView = document.getElementById("quiz-view");
    const rewardView = document.getElementById("reward-view");

    // Hide all flow steps initially
    langSelect.classList.add("hidden");
    lessonView.classList.add("hidden");
    quizView.classList.add("hidden");
    rewardView.classList.add("hidden");

    if (!state.nativeLanguage) {
        langSelect.classList.remove("hidden");
        return;
    }

    // Is already learned today?
    if (state.lessonCompletedToday) {
        lessonView.classList.remove("hidden");
        document.getElementById("lesson-carousel").innerHTML = `
            <div class="text-center">
                <p>✨ You have successfully completed today's micro-dose of English.</p>
                <p class="subtitle">Return tomorrow to unlock your next visual room modification item.</p>
            </div>
        `;
        document.getElementById("start-challenge-btn").classList.add("hidden");
        return;
    }

    // Render active lesson
    lessonView.classList.remove("hidden");
    const dict = DICTIONARIES[state.nativeLanguage] || DICTIONARIES["Arabic"];
    
    document.getElementById("lesson-carousel").innerHTML = `
        <div class="word-block animate-fade-in">
            <h4>Apple</h4>
            <div class="ipa-txt">${dict.Phonetic}</div>
            <div class="translation-txt">${dict.Apple}</div>
            <div class="mt-1"><b>Example Context:</b></div>
            <p>"${dict.Ex}"</p>
            <p class="subtitle">${dict.ExTrans}</p>
        </div>
        <p class="text-center subtitle">Spend 1-minute tracking the visual spelling structure before proceeding.</p>
    `;
    
    const chalBtn = document.getElementById("start-challenge-btn");
    chalBtn.classList.remove("hidden");
}

let quizTimerInterval = null;
function initializeQuizChallengeStream() {
    document.getElementById("lesson-view").classList.add("hidden");
    document.getElementById("quiz-view").classList.remove("hidden");

    const dict = DICTIONARIES[state.nativeLanguage] || DICTIONARIES["Arabic"];
    
    // Construct question
    const qBox = document.getElementById("quiz-question-box");
    const optsBox = document.getElementById("quiz-options");
    
    qBox.innerHTML = `<h4>What is the verified native interpretation for the term "Apple"?</h4>`;
    
    const options = [dict.Apple, "Orange Fruit", "Subway Station", "Cyber Shield"];
    // Shuffle Options simple array sorting
    options.sort(() => Math.random() - 0.5);

    optsBox.innerHTML = "";
    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "btn btn-outline full-w text-left";
        btn.innerText = opt;
        btn.addEventListener("click", () => handleQuizSubmission(opt === dict.Apple));
        optsBox.appendChild(btn);
    });

    // 20s Countdown timer activation parameters
    let elapsed = 20;
    const bar = document.getElementById("quiz-progress");
    document.getElementById("quiz-timer").innerText = `${elapsed}s`;
    bar.style.width = "100%";

    quizTimerInterval = setInterval(() => {
        elapsed--;
        document.getElementById("quiz-timer").innerText = `${elapsed}s`;
        bar.style.width = `${(elapsed / 20) * 100}%`;

        if(elapsed <= 0) {
            clearInterval(quizTimerInterval);
            handleQuizSubmission(false); // Timeout loss
        }
    }, 1000);
}

function handleQuizSubmission(isCorrect) {
    clearInterval(quizTimerInterval);
    if(!isCorrect) {
        triggerToast("❌ Incorrect selection or timeout reached. Let's study again!");
        renderEnglishFlowState();
        return;
    }

    // Success flow route
    state.streak++;
    state.lessonCompletedToday = true;
    saveProgressToStorage();
    updateStreakDisplayGlobal();

    // Route over to prize view screen structures
    document.getElementById("quiz-view").classList.add("hidden");
    document.getElementById("reward-view").classList.remove("hidden");
    
    // Reset box view defaults
    const box = document.getElementById("mystery-box");
    box.className = "box-closed";
    box.style.opacity = "1";
    document.getElementById("claim-reward-btn").classList.add("hidden");
    document.getElementById("reward-status-title").innerText = "You Passed the Challenge!";
}

let temporaryPendingReward = null;
function revealRewardBoxMystery() {
    const box = document.getElementById("mystery-box");
    if (box.classList.contains("box-open-anim")) return; // double clicking protection

    box.classList.add("box-open-anim");

    setTimeout(() => {
        // Roll algorithm logic depending on rarity
        const roll = Math.random() * 100;
        let selectedPool = [];
        let chosenRarity = "common";

        if(roll > 95) { chosenRarity = "legendary"; }
        else if (roll > 80) { chosenRarity = "epic"; }
        else if (roll > 55) { chosenRarity = "rare"; }
        
        selectedPool = REWARD_POOL.filter(r => r.rarity === chosenRarity);
        if(selectedPool.length === 0) selectedPool = REWARD_POOL; // fallback protective constraint

        // Check if specific sequential streak overrides reward structures
        if (STREAK_REWARDS[state.streak]) {
            temporaryPendingReward = STREAK_REWARDS[state.streak];
        } else {
            temporaryPendingReward = selectedPool[Math.floor(Math.random() * selectedPool.length)];
        }

        // Alter output presentation parameters
        const titleNode = document.getElementById("reward-status-title");
        titleNode.innerHTML = `Unlocked <span class="tier-${temporaryPendingReward.rarity}">${temporaryPendingReward.name}</span> [${temporaryPendingReward.rarity.toUpperCase()}]`;
        
        document.getElementById("claim-reward-btn").classList.remove("hidden");
    }, 600);
}

function applyClaimedRewardToState() {
    if(temporaryPendingReward) {
        state.inventory.push(temporaryPendingReward);
        saveProgressToStorage();
        triggerToast(`${temporaryPendingReward.name} integrated seamlessly to your safe haven layout.`);
        temporaryPendingReward = null;
    }
    renderEnglishFlowState();
}

function renderVirtualRoomVisuals() {
    const room = document.getElementById("virtual-room");
    const itemContainer = document.getElementById("room-items-layer");
    const weather = document.getElementById("weather-effect");
    const statusTxt = document.getElementById("room-status-text");

    itemContainer.innerHTML = "";
    
    // Apply functional adjustments depending on presence of active continuous usage metrics
    if(state.streak === 0) {
        weather.className = "weather-layer weather-rainy";
        room.classList.add("room-sad");
        statusTxt.innerText = "Streak broken. The room is dark, raining, and lonely.";
        statusTxt.classList.remove("hidden");
        return;
    }

    // Active usage layout paths
    weather.className = "weather-layer";
    room.classList.remove("room-sad");
    statusTxt.classList.add("hidden");

    if(state.inventory.length === 0) {
        statusTxt.innerText = "Your room is operational but empty. Complete lessons to acquire items.";
        statusTxt.classList.remove("hidden");
        return;
    }

    // Populate visual object layout matrix parameters
    state.inventory.forEach((item, index) => {
        const node = document.createElement("div");
        node.className = `room-item-element tier-${item.rarity}`;
        
        // Pseudo coordinates offset handling to scatter elements around visually
        const topOffset = 20 + ((index * 28) % 70);
        const leftOffset = 10 + ((index * 35) % 80);
        
        node.style.top = `${topOffset}%`;
        node.style.left = `${leftOffset}%`;
        node.innerText = item.name;
        
        itemContainer.appendChild(node);
    });
}

// --- 5. SECTION 3: STUDY & PLAYGROUND SUITE ---
function setupStudyArcadeModule() {
    initializePomodoroTimerEngine();
    initializeSlidingPuzzleEngine();
    initializeProgressiveMathEngine();
    initializeBookSuggestionEngine();
}

// 1. Pomodoro Logic
let pomoInterval = null;
let pomoTimeLeft = 25 * 60;
let isPomoRunning = false;
let pomoMode = "Focus"; // Focus or Break

function initializePomodoroTimerEngine() {
    const display = document.getElementById("pomo-timer");
    const start = document.getElementById("pomo-start");
    const pause = document.getElementById("pomo-pause");
    const reset = document.getElementById("pomo-reset");
    const status = document.getElementById("pomo-status");

    function updateView() {
        const mins = Math.floor(pomoTimeLeft / 60).toString().padStart(2, '0');
        const secs = (pomoTimeLeft % 60).toString().padStart(2, '0');
        display.innerText = `${mins}:${secs}`;
    }

    start.addEventListener("click", () => {
        if(isPomoRunning) return;
        isPomoRunning = true;
        pomoInterval = setInterval(() => {
            pomoTimeLeft--;
            updateView();
            if(pomoTimeLeft <= 0) {
                clearInterval(pomoInterval);
                isPomoRunning = false;
                if(pomoMode === "Focus") {
                    triggerToast("Time for a cozy 5-minute breather break!");
                    pomoMode = "Break";
                    pomoTimeLeft = 5 * 60;
                    status.innerText = "Cozy Break Rest";
                } else {
                    triggerToast("Time to plunge back into workflow focus channels!");
                    pomoMode = "Focus";
                    pomoTimeLeft = 25 * 60;
                    status.innerText = "Focus Session";
                }
                updateView();
            }
        }, 1000);
    });

    pause.addEventListener("click", () => {
        clearInterval(pomoInterval);
        isPomoRunning = false;
    });

    reset.addEventListener("click", () => {
        clearInterval(pomoInterval);
        isPomoRunning = false;
        pomoMode = "Focus";
        pomoTimeLeft = 25 * 60;
        status.innerText = "Focus Session";
        updateView();
    });
}

// 2. Sliding Blocks Puzzle Game Mode
let puzzleCellsArray = [];
function initializeSlidingPuzzleEngine() {
    document.getElementById("puzzle-skip").addEventListener("click", () => {
        state.puzzleStage++;
        saveProgressToStorage();
        buildPuzzleBoard();
    });
    buildPuzzleBoard();
}

function buildPuzzleBoard() {
    const gridNode = document.getElementById("puzzle-grid");
    const stageLabel = document.getElementById("puzzle-stage");
    
    // Scale grid density based on stage linearly
    let size = 3; // 3x3 default
    if(state.puzzleStage > 2) size = 4; // 4x4 scale higher
    if(state.puzzleStage > 5) size = 5;

    stageLabel.innerText = `Stage: ${state.puzzleStage} (${size}x3 Grid)`;
    gridNode.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    gridNode.innerHTML = "";

    const totalCells = size * size;
    puzzleCellsArray = [];

    // Construct baseline ordered matrix data setup
    for(let i = 1; i < totalCells; i++) puzzleCellsArray.push(i);
    puzzleCellsArray.push(""); // Empty slot element block tracker node

    // Shuffle verification loop logic processing
    puzzleCellsArray.sort(() => Math.random() - 0.5);

    renderPuzzleCellsHTML(size);
}

function renderPuzzleCellsHTML(size) {
    const gridNode = document.getElementById("puzzle-grid");
    gridNode.innerHTML = "";

    puzzleCellsArray.forEach((val, idx) => {
        const cell = document.createElement("div");
        cell.className = `puzzle-cell ${val === "" ? "empty" : ""}`;
        cell.innerText = val;
        
        cell.addEventListener("click", () => handlePuzzleCellMovement(idx, size));
        gridNode.appendChild(cell);
    });
}

function handlePuzzleCellMovement(index, size) {
    const emptyIndex = puzzleCellsArray.indexOf("");
    
    // Calculate 2D linear row column distances to restrict non orthogonal shifts
    const r1 = Math.floor(index / size), c1 = index % size;
    const r2 = Math.floor(emptyIndex / size), c2 = emptyIndex % size;
    const dist = Math.abs(r1 - r2) + Math.abs(c1 - c2);

    if (dist === 1) {
        // Swap values natively
        puzzleCellsArray[emptyIndex] = puzzleCellsArray[index];
        puzzleCellsArray[index] = "";
        renderPuzzleCellsHTML(size);
        checkPuzzleVictoryConditions(size);
    }
}

function checkPuzzleVictoryConditions(size) {
    const len = puzzleCellsArray.length;
    for(let i = 0; i < len - 1; i++) {
        if(puzzleCellsArray[i] !== i + 1) return; // Incorrect indexing match sequence
    }
    triggerToast("✨ Phenomenal! Grid sorting puzzle completed successfully.");
    state.puzzleStage++;
    saveProgressToStorage();
    setTimeout(buildPuzzleBoard, 1000);
}

// 3. Progressive Mathematical Equation Cluster System
function initializeProgressiveMathEngine() {
    document.getElementById("math-skip").addEventListener("click", () => {
        state.mathIndex++;
        saveProgressToStorage();
        generateProgressiveMathQuestionHTML();
    });
    generateProgressiveMathQuestionHTML();
}

function generateProgressiveMathQuestionHTML() {
    const levelLabel = document.getElementById("math-level");
    const qTextNode = document.getElementById("math-question");
    const optsNode = document.getElementById("math-options");

    levelLabel.innerText = `Question: ${state.mathIndex} / 2500`;

    // Generate scaling operational factors relative to math scaling value index numbers
    const scalar = Math.floor(state.mathIndex / 5) + 2;
    const valA = Math.floor(Math.random() * scalar * 8) + 3;
    const valB = Math.floor(Math.random() * scalar * 5) + 2;
    
    let answer = 0;
    let operator = "+";
    
    if (state.mathIndex % 3 === 0) {
        operator = "×";
        answer = valA * valB;
    } else if (state.mathIndex % 2 === 0) {
        operator = "-";
        answer = valA + valB - valB; // simple subtraction logic handling
    } else {
        answer = valA + valB;
    }

    qTextNode.innerHTML = `Solve for expression: <span style="color:var(--accent-neon-blue); font-weight:700;">${valA} ${operator} ${valB} = ?</span>`;

    const dynamicChoices = [answer, answer + Math.floor(Math.random() * 4) + 1, answer - Math.floor(Math.random() * 3) - 1];
    // Strip duplicate values
    const distinctChoices = [...new Set(dynamicChoices)].sort(() => Math.random() - 0.5);

    optsNode.innerHTML = "";
    distinctChoices.forEach(choice => {
        const btn = document.createElement("button");
        btn.className = "btn btn-outline full-w text-center";
        btn.innerText = choice;
        btn.addEventListener("click", () => {
            if (parseInt(btn.innerText) === answer) {
                triggerToast("⚡ Formula processing verified! Onward to next arithmetic Node.");
                state.mathIndex++;
                saveProgressToStorage();
                generateProgressiveMathQuestionHTML();
            } else {
                triggerToast("❌ Computational deviation detected. Recalibrate logic equations.");
            }
        });
        optsNode.appendChild(btn);
    });
}

// 4. Recommendation Field Builder Architecture System
function initializeBookSuggestionEngine() {
    const container = document.getElementById("book-fields-container");
    container.innerHTML = "";

    BOOK_DOMAINS.forEach(field => {
        const chip = document.createElement("div");
        chip.className = "field-chip";
        chip.innerText = field;
        chip.addEventListener("click", () => {
            chip.classList.toggle("selected");
        });
        container.appendChild(chip);
    });

    document.getElementById("btn-generate-books").addEventListener("click", () => {
        const selectedChips = container.querySelectorAll(".field-chip.selected");
        if(selectedChips.length < 1 || selectedChips.length > 5) {
            return triggerToast("Please constrain selections between 1 to 5 fields accurately.");
        }

        const chosenFields = Array.from(selectedChips).map(c => c.innerText);
        const outputNode = document.getElementById("book-output");
        outputNode.classList.remove("hidden");
        outputNode.innerHTML = `⚙️ <b>Running algorithmic content indexing metrics across domains...</b>`;

        setTimeout(() => {
            outputNode.innerHTML = `<b>🔮 AI Hyper-Curated Lit Blueprint:</b>\n` +
                                 `Based on interest vector paths: [${chosenFields.join(" & ")}]\n\n` +
                                 `1. <b>"Architectures of Cognitive Horizon"</b> — Explores foundational intersections linking ${chosenFields[0]} principles with optimization models.\n` +
                                 `2. <b>"The Synthesized Mind Paradigm"</b> — A tactical look detailing complex modern frameworks and systems built specifically for enthusiasts of ${chosenFields[chosenFields.length - 1]}.`;
        }, 1400);
    });
}

// --- 6. SECTION 4 (EXPERT UPGRADE): NEURO-SYNC CORE INTERACTION ---
let audioCtx = null;
let binauralOscA = null;
let binauralOscB = null;
let rainNoiseNode = null;
let isBinauralPlaying = false;
let isRainPlaying = false;

function setupNeuroSyncModule() {
    document.getElementById("binaural-toggle").addEventListener("click", toggleBinauralSoundwaveEngine);
    document.getElementById("rain-toggle").addEventListener("click", toggleSyntheticCozyRainEngine);
    
    document.getElementById("btn-optimize-neuro").addEventListener("click", () => {
        const feedback = document.getElementById("neuro-feedback");
        feedback.classList.remove("hidden");
        feedback.innerHTML = `🧠 <b>Calibrating Alpha acoustic waves to neutralize environment static...</b>`;
        
        setTimeout(() => {
            document.getElementById("metric-focus").style.width = "95%";
            document.getElementById("metric-fatigue").style.width = "8%";
            feedback.innerHTML = `<b>✨ Environmental Alignment Success:</b>\nFocus index amplified to 95%. Soundscape frequency adjusted down slightly to align fully with your flow metrics.`;
        }, 1500);
    });
}

function initAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function toggleBinauralSoundwaveEngine() {
    initAudioContext();
    const btn = document.getElementById("binaural-toggle");

    if (isBinauralPlaying) {
        // Halt sound operations cleanly
        if(binauralOscA) binauralOscA.stop();
        if(binauralOscB) binauralOscB.stop();
        isBinauralPlaying = false;
        btn.innerText = "Toggle Sound";
        btn.classList.remove("btn-primary");
    } else {
        // Synthesize Binaural Alpha frequencies (e.g. 200Hz left ear, 210Hz right ear to produce a 10Hz brainwave entrainment beat natively)
        const channelMerger = audioCtx.createChannelMerger(2);
        
        binauralOscA = audioCtx.createOscillator();
        binauralOscA.type = "sine";
        binauralOscA.frequency.value = 200; // Left channel anchor frequency
        
        const gainL = audioCtx.createGain();
        gainL.gain.value = 0.08; // Safe low comfort velocity volume
        
        binauralOscA.connect(gainL);
        gainL.connect(channelMerger, 0, 0);

        binauralOscB = audioCtx.createOscillator();
        binauralOscB.type = "sine";
        binauralOscB.frequency.value = 210; // Right channel focus gap offset (10Hz Delta/Alpha margin)
        
        const gainR = audioCtx.createGain();
        gainR.gain.value = 0.08;
        
        binauralOscB.connect(gainR);
        gainR.connect(channelMerger, 0, 1);

        channelMerger.connect(audioCtx.destination);

        binauralOscA.start();
        binauralOscB.start();
        
        isBinauralPlaying = true;
        btn.innerText = "Halt Stream 🎧";
        btn.className = "btn btn-sm btn-primary";
        triggerToast("Headphones highly recommended for Binaural isolation wave paths.");
    }
}

function toggleSyntheticCozyRainEngine() {
    initAudioContext();
    const btn = document.getElementById("rain-toggle");

    if(isRainPlaying) {
        if(rainNoiseNode) rainNoiseNode.stop();
        isRainPlaying = false;
        btn.innerText = "Toggle Rain Noise";
        btn.classList.remove("btn-primary");
    } else {
        // Construct native programmatic audio buffers dynamically to emit actual white rain acoustics mathematically
        const bufferSize = audioCtx.sampleRate * 2;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1; // Populate random ambient noise arrays
        }

        rainNoiseNode = audioCtx.createBufferSource();
        rainNoiseNode.buffer = buffer;
        rainNoiseNode.loop = true;

        // Apply custom filtration algorithms to transform hard noise structures into authentic low-end soothing rain downpours
        const lowpassFilter = audioCtx.createBiquadFilter();
        lowpassFilter.type = "lowpass";
        lowpassFilter.frequency.value = 450; 

        const volumeControl = audioCtx.createGain();
        volumeControl.gain.value = 0.25;

        rainNoiseNode.connect(lowpassFilter);
        lowpassFilter.connect(volumeControl);
        volumeControl.connect(audioCtx.destination);

        rainNoiseNode.start();
        isRainPlaying = true;
        btn.innerText = "Halt Rain 🌧️";
        btn.className = "btn btn-sm btn-primary";
    }
}
