window.Orange = window.Orange || {};
const Orange = window.Orange;
Orange.state = Object.create(null);

function getActiveAccentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#DC5C2C';
}

function isTouchOrMobileCursor() {
    return window.innerWidth <= 768 || window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

function initSeasonalTheme() {
    const params = new URLSearchParams(window.location.search);
    const requestedSeason = params.get('season');
    let season = requestedSeason === 'winter' || requestedSeason === 'default'
        ? requestedSeason
        : null;

    if (!season) {
        const now = new Date();
        const month = now.getMonth();
        const day = now.getDate();
        season = (month === 11 && day >= 15) || (month === 0 && day <= 5)
            ? 'winter'
            : 'default';
    }

    document.documentElement.dataset.season = season;

    let themeColor = document.querySelector('meta[name="theme-color"]');
    if (!themeColor) {
        themeColor = document.createElement('meta');
        themeColor.name = 'theme-color';
        document.head.appendChild(themeColor);
    }
    themeColor.content = getActiveAccentColor();
}

initSeasonalTheme();
document.body.classList.remove('blueprint-xray');

let cursor = document.querySelector('.custom-cursor');
let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;
let lastMouseX = 0, lastMouseY = 0;
let velX = 0, velY = 0;
let scaleX = 1, scaleY = 1, scaleVelX = 0, scaleVelY = 0;
let targetScaleX = 1, targetScaleY = 1;
let magnetTarget = null;
let orangeMode = 'cursor';
let standingEl = null;
let roamActionTimer = 0;
let roamWalkFrames = 0;
let roamDirection = 1;
let roamLean = 0;
const roamPlatforms = '.work-media, .card-image, .image-frame, .orange-ai-box, .note-card, .cs-image, .about-photo-main, .footer-game-bar';
const visitedRoamProjects = new WeakSet();
let grabState = null;
let isInlineChatOpen = false;
let isMoveDismissArmed = false;
let inlineChatArmTimer = null;
let pinX = 0;
let pinY = 0;
let dismissOriginX = 0;
let dismissOriginY = 0;

let isMouseActive = false;
let hasStartedMoving = false;
let hasGreeted = sessionStorage.getItem('cursorGreeted') === 'true';
let activeMsgTarget = null;
let reactionTimeout = null;
let moodTimeout = null;
let clickCount = 0;
let shakeScore = 0;
let lastMoveDirX = 0;
let aiTypeInterval = null;

const FIREBASE_DB_URL = "https://sanju-portfolio-notes-default-rtdb.asia-southeast1.firebasedatabase.app/";
const VISITOR_CACHE_KEY = 'sanju_total_visits_cache';
const VISITOR_SESSION_KEY = 'sanju_visit_counted_v1';
const VISITOR_SESSION_CACHE_KEY = 'sanju_visit_session_v1';
let cachedVisitCount = null;
try {
    cachedVisitCount = Number.parseInt(localStorage.getItem(VISITOR_CACHE_KEY) || '', 10);
} catch (error) {
    console.warn('Orange visitor counter cache is unavailable.', error);
}
window.SITE_TOTAL_VISITS = Number.isFinite(cachedVisitCount) && cachedVisitCount >= 0 ? cachedVisitCount : null;
window.SITE_LIVE_VISITORS = 1;
Orange.firebaseUrl = FIREBASE_DB_URL;
Orange.starterNotes = [];

Object.defineProperties(Orange.state, {
    cursor: { enumerable: true, get: () => cursor },
    mouseX: { enumerable: true, get: () => mouseX, set: value => { mouseX = value; } },
    mouseY: { enumerable: true, get: () => mouseY, set: value => { mouseY = value; } },
    cursorX: { enumerable: true, get: () => cursorX, set: value => { cursorX = value; } },
    cursorY: { enumerable: true, get: () => cursorY, set: value => { cursorY = value; } },
    velocityX: { enumerable: true, get: () => velX, set: value => { velX = value; } },
    velocityY: { enumerable: true, get: () => velY, set: value => { velY = value; } },
    scaleX: { enumerable: true, get: () => scaleX },
    scaleY: { enumerable: true, get: () => scaleY },
    scaleVelocityX: { enumerable: true, get: () => scaleVelX, set: value => { scaleVelX = value; } },
    scaleVelocityY: { enumerable: true, get: () => scaleVelY, set: value => { scaleVelY = value; } },
    targetScaleX: { enumerable: true, get: () => targetScaleX, set: value => { targetScaleX = value; } },
    targetScaleY: { enumerable: true, get: () => targetScaleY, set: value => { targetScaleY = value; } },
    mode: { enumerable: true, get: () => orangeMode, set: value => { orangeMode = value; } },
    roaming: { enumerable: true, get: () => orangeMode === 'roaming' },
    grabbed: { enumerable: true, get: () => orangeMode === 'grabbed' },
    inlineChat: { enumerable: true, get: () => isInlineChatOpen },
    mood: { enumerable: true, writable: true, value: 'neutral' }
});

async function initVisitorCounter() {
    const base = FIREBASE_DB_URL.replace(/\/$/, '');
    const getTotal = async () => {
        const response = await fetch(`${base}/stats/totalVisits.json`);
        if (!response.ok) throw new Error(`Visitor counter read failed (${response.status})`);
        const value = await response.json();
        const total = Number(value);
        if (Number.isFinite(total) && total >= 0) {
            window.SITE_TOTAL_VISITS = Math.floor(total);
            localStorage.setItem(VISITOR_CACHE_KEY, String(window.SITE_TOTAL_VISITS));
        }
    };

    try {
        const now = Date.now();
        const lastVisitorActivity = Number(localStorage.getItem(VISITOR_SESSION_CACHE_KEY));
        const sameVisitorSession = Number.isFinite(lastVisitorActivity)
            && lastVisitorActivity > 0
            && now - lastVisitorActivity < 30 * 60 * 1000;
        if (sessionStorage.getItem(VISITOR_SESSION_KEY) === 'true' || sameVisitorSession) {
            sessionStorage.setItem(VISITOR_SESSION_KEY, 'true');
            localStorage.setItem(VISITOR_SESSION_CACHE_KEY, String(now));
            await getTotal();
            return;
        }

        sessionStorage.setItem(VISITOR_SESSION_KEY, 'true');
        localStorage.setItem(VISITOR_SESSION_CACHE_KEY, String(now));
        let incrementResponse;
        try {
            incrementResponse = await fetch(`${base}/stats.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ totalVisits: { '.sv': { increment: 1 } } })
            });
        } catch (error) {
            console.warn('Orange visitor counter increment request failed.', error);
        }

        if (!incrementResponse || !incrementResponse.ok) {
            const currentResponse = await fetch(`${base}/stats/totalVisits.json`);
            if (!currentResponse.ok) throw new Error(`Visitor counter fallback read failed (${currentResponse.status})`);
            const currentValue = Number(await currentResponse.json());
            const nextValue = (Number.isFinite(currentValue) && currentValue >= 0 ? currentValue : 0) + 1;
            const fallbackResponse = await fetch(`${base}/stats/totalVisits.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nextValue)
            });
            if (!fallbackResponse.ok) throw new Error(`Visitor counter fallback write failed (${fallbackResponse.status})`);
        }

        await getTotal();
    } catch (error) {
        console.warn('Orange visitor counter could not sync with Firebase.', error);
    }
}

window.addEventListener('load', initVisitorCounter, { once: true });

const clickReactions = [
    "hey, that tickles!",
    "press / to ask me anything",
    "leave a doodle on the Notes wall!",
    "boop! 100% organic pixels",
    "click Ask Orange to chat!"
];

const savedX = sessionStorage.getItem('cursorX');
const savedY = sessionStorage.getItem('cursorY');

if (savedX !== null && savedY !== null) {
    mouseX = parseFloat(savedX);
    mouseY = parseFloat(savedY);
    cursorX = mouseX;
    cursorY = mouseY;
    lastMouseX = mouseX;
    lastMouseY = mouseY;
    hasStartedMoving = true;
    isMouseActive = true;
    if (cursor) cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
}

function ensureCursorFace() {
    cursor = document.querySelector('.custom-cursor');
    if (!cursor) return;
    const shape = cursor.querySelector('.cursor-shape');
    if (shape && !shape.querySelector('.cursor-face')) {
        const face = document.createElement('div');
        face.className = 'cursor-face';
        shape.insertBefore(face, shape.firstChild);
    }
}
ensureCursorFace();

function setCursorMood(mood, duration = 0) {
    if (!cursor) return;
    clearTimeout(moodTimeout);
    cursor.classList.remove('mood-happy', 'mood-excited', 'mood-thinking');
    if (mood === 'happy' || mood === 'excited' || mood === 'thinking') {
        cursor.classList.add(`mood-${mood}`);
        if (duration > 0) {
            moodTimeout = setTimeout(() => {
                if (cursor) cursor.classList.remove(`mood-${mood}`);
            }, duration);
        }
    }
}

function impulseCursorScale(sx, sy) {
    if (typeof Orange.impulseRig === 'function') {
        Orange.impulseRig({
            sx: (sx - 1) * 0.45,
            sy: (sy - 1) * 0.45
        });
    } else {
        scaleVelX += (sx - scaleX) * 0.5;
        scaleVelY += (sy - scaleY) * 0.5;
    }
    Orange.wakeLoop?.();
}

function showCursorSpeech(msg, duration = 0, mood = 'happy') {
    if (isInlineChatOpen || isTouchOrMobileCursor()) return;
    ensureCursorFace();
    if (!cursor || !isMouseActive) return;
    const textSpan = cursor.querySelector('.cursor-text-content');
    const shape = cursor.querySelector('.cursor-shape');
    if (!textSpan || !shape) return;

    clearTimeout(reactionTimeout);
    if (mood === ';') setCursorMood('happy');
    else if (mood === ':') setCursorMood('skeptical');
    else if (mood) setCursorMood(mood);

    const prefix = (mood === 'happy' || mood === ';') ? ';' : ':';
    const formattedMsg = (msg.startsWith(':') || msg.startsWith(';')) ? msg : `${prefix} ${msg}`;
    textSpan.textContent = formattedMsg;

    cursor.classList.remove('cursor-text', 'cursor-link');
    cursor.classList.add('cursor-chat');
    impulseCursorScale(1.18, 0.86);

    const targetWidth = textSpan.offsetWidth + 50;
    shape.style.width = `${targetWidth}px`;
    shape.style.height = '34px';
    textSpan.style.opacity = '1';
    Orange.wakeLoop?.();

    if (duration > 0) {
        reactionTimeout = setTimeout(() => {
            if (!activeMsgTarget) hideCursorSpeech();
        }, duration);
    }
}

function hideCursorSpeech() {
    if (!cursor) return;
    const textSpan = cursor.querySelector('.cursor-text-content');
    const shape = cursor.querySelector('.cursor-shape');
    setCursorMood(null);

    if (textSpan && shape) {
        textSpan.style.opacity = '0';
        cursor.classList.remove('cursor-chat');
        shape.style.width = '';
        shape.style.height = '';
    }
}

Orange.core = {
    ensureCursorFace,
    setCursorMood,
    impulseCursorScale,
    showCursorSpeech,
    hideCursorSpeech,
    getActiveAccentColor
};
window.getActiveAccentColor = getActiveAccentColor;
window.showCursorSpeech = showCursorSpeech;
window.hideCursorSpeech = hideCursorSpeech;
window.impulseCursorScale = impulseCursorScale;
window.setCursorMood = setCursorMood;


(function () {
    function createSpring(initial, stiffness = 0.2, damping = 0.78) {
        return {
            val: initial,
            target: initial,
            vel: 0,
            k: stiffness,
            d: damping,
            step() {
                this.vel += (this.target - this.val) * this.k;
                this.vel *= this.d;
                this.val += this.vel;
                return this.val;
            },
            impulse(force) {
                this.vel += force;
            },
            isSettled(eps = 0.006) {
                return Math.abs(this.target - this.val) < eps && Math.abs(this.vel) < eps;
            },
            snap() {
                this.val = this.target;
                this.vel = 0;
            }
        };
    }

    // 12 curated Figma reactions — normalized to consistent medium eye proportions
    // matching neutral (10x22) inside viewBox="14 0 72 72"
    const FIGMA_REACTIONS = {
        neutral: {
            left:  '<rect x="27" y="27" width="10" height="22"/>',
            right: '<rect x="63" y="27" width="10" height="22"/>',
            gx: 6.5, gy: 6.5, blush: false
        },
        happy: {
            left:  '<path d="M23 42 32 30l9 12-5 4-4-5-4 5Z"/>',
            right: '<path d="M59 42 68 30l9 12-5 4-4-5-4 5Z"/>',
            gx: 4.0, gy: 4.5, blush: true
        },
        excited: {
            left:  '<path d="m23 29 9 4 9-4-3 18H26Z"/>',
            right: '<path d="m59 29 9 4 9-4-3 18H62Z"/>',
            gx: 4.0, gy: 4.5, blush: true
        },
        listening: {
            left:  '<path d="M26 29h10l6 9-6 9H26l5-9Z"/>',
            right: '<path d="M62 29h10l6 9-6 9H62l5-9Z"/>',
            gx: 3.0, gy: 4.0, blush: false
        },
        thinking: {
            left:  '<path d="m23 38 18-5 2 6-18 5Z"/>',
            right: '<path d="M60 26h13l4 4v6l-6 4v3h-6v-6l6-4v-2H60Z"/><rect x="65" y="45" width="6" height="5"/>',
            gx: 3.0, gy: 3.5, blush: false
        },
        wink: {
            left:  '<path d="m23 38 18-5 2 6-18 5Z"/>',
            right: '<rect x="63" y="27" width="10" height="22"/>',
            gx: 4.0, gy: 4.5, blush: true
        },
        surprised: {
            left:  '<path d="m32 27 9 11-9 11-9-11Z"/>',
            right: '<path d="m68 27 9 11-9 11-9-11Z"/>',
            gx: 4.0, gy: 4.0, blush: false
        },
        confused: {
            left:  '<path d="m24 33 15 4-2 10-15-4Z"/>',
            right: '<path d="m62 28 13 6-6 14-13-6Z"/>',
            gx: 3.5, gy: 4.0, blush: false
        },
        skeptical: {
            left:  '<path d="m23 38 18-5 2 6-18 5Z"/>',
            right: '<path d="m61 30 14 2-2 14-14-2Z"/>',
            gx: 3.5, gy: 4.0, blush: false
        },
        angry: {
            left:  '<path d="m22 29 20 8-3 10-14-6Z"/>',
            right: '<path d="m78 29-20 8 3 10 14-6Z"/>',
            gx: 3.0, gy: 3.5, blush: false
        },
        sad: {
            left:  '<path d="m22 40 17-10 4 6-17 10Z"/>',
            right: '<path d="m78 40-17-10-4 6 17 10Z"/>',
            gx: 3.5, gy: 4.0, blush: false
        },
        love: {
            left:  '<path d="M32 48 23 38c-5-6 3-13 9-7 6-6 14 1 9 7Z"/>',
            right: '<path d="M68 48 59 38c-5-6 3-13 9-7 6-6 14 1 9 7Z"/>',
            gx: 3.0, gy: 3.5, blush: true
        }
    };

    const MOOD_ALIASES = {
        normal: 'neutral',
        'chat-listening': 'listening',
        speaking: 'listening',
        focus: 'listening',
        curious: 'skeptical',
        sideeye: 'skeptical',
        mischievous: 'skeptical',
        dizzy: 'confused',
        proud: 'happy',
        giggle: 'happy',
        zen: 'happy',
        starstruck: 'excited',
        hyped: 'excited',
        cool: 'wink',
        shades: 'wink',
        smug: 'wink',
        shock: 'surprised',
        scared: 'surprised',
        anxious: 'surprised',
        panicked: 'surprised',
        worried: 'sad',
        lonely: 'sad',
        disappointed: 'sad',
        sick: 'sad',
        pleading: 'sad',
        shy: 'love',
        embarrassed: 'love',
        heart: 'love',
        'heart-eyes': 'love',
        deadpan: 'skeptical',
        annoyed: 'angry'
    };

    function resolveMood(name) {
        if (!name) return 'neutral';
        const key = String(name).toLowerCase().trim();
        if (FIGMA_REACTIONS[key]) return key;
        return MOOD_ALIASES[key] || 'neutral';
    }
    Orange.reactions = Object.keys(FIGMA_REACTIONS);
    Orange.resolveMood = resolveMood;

    function detectMoodFromText(text) {
        const s = (text || '').toLowerCase();
        if (!s) return null;
        if (/\b(angry|mad|hate|stupid|ugly|dumb|shut up|wtf|annoyed|ugh|lag)\b/.test(s)) return { m: 'angry' };
        if (/\b(love|heart|adore|hire|gorgeous|favorite|marry|copied|cute|thanks|thank|sweet)\b/.test(s)) return { m: 'love' };
        if (/\b(excited|amazing|awesome|incredible|fire|hype|woah|wow|winter|masterpiece|genius|goat|insane|10\/10)\b/.test(s)) return { m: 'excited' };
        if (/\b(shocked|omg|no way|unbelievable|scared|panic|danger|!)\b/.test(s)) return { m: 'surprised' };
        if (/\b(sad|cry|sorry|miss|heartbroken|lonely|worried|bug|error|broken|fail|oops)\b/.test(s)) return { m: 'sad' };
        if (/\b(sus|suspicious|really\?|cap|doubt|hmm|secret|sneaky|trick|tucked away)\b/.test(s)) return { m: 'skeptical' };
        if (/\b(confused|huh|idk|what|why|how|\?)\b/.test(s)) return { m: 'confused' };
        if (/\b(cool|swag|smooth|clean|clutch|pro|dark mode|easy|ez|quick math|3d|blender|webgl|shader)\b/.test(s)) return { m: 'wink' };
        if (/\b(hi|hello|hey|happy|good|great|nice|coffee|haha|lol|lmao|funny|proud|won|built|shipped|calm|zen|reset|undone)\b/.test(s)) return { m: 'happy' };
        return null;
    }
    Orange.detectMood = detectMoodFromText;

    function bootUnifiedOrangeSystem() {
        function mountRig() {
            ensureCursorFace();
            const face = document.querySelector('.custom-cursor .cursor-face');
            if (!face) return null;
            let rig = document.getElementById('orangeRig');
            if (!rig) {
                rig = document.createElement('div');
                rig.id = 'orangeRig';
                rig.className = 'orange-rig';
                rig.innerHTML = `
                    <svg class="orange-face-svg" viewBox="14 0 72 72" fill="#FFFFFF" aria-hidden="true">
                        <g id="orangeEyeL"></g>
                        <g id="orangeEyeR"></g>
                    </svg>
                    <div class="orange-cheek left"></div>
                    <div class="orange-cheek right"></div>
                `;
                face.appendChild(rig);
            }
            if (!rig.querySelector('.orange-santa-hat')) {
                rig.insertAdjacentHTML('afterbegin', `
                    <svg class="orange-santa-hat" viewBox="2.8 3.6 23 10.4" fill="none" aria-hidden="true">
                      <polygon points="4,10.8 11.6,4 17.6,4 23.2,6.4 19.4,10.8" fill="#D13438" />
                      <polygon points="17.6,4 23.2,6.4 19.4,10.8 16.8,7.6" fill="#B22529" />
                      <rect x="3.2" y="10.6" width="21.6" height="3.0" fill="#FAF5EB" stroke="#D5CEC0" stroke-width="0.6" />
                      <rect x="22.0" y="4.6" width="3.4" height="3.4" fill="#FAF5EB" stroke="#D5CEC0" stroke-width="0.6" />
                    </svg>
                `);
            }
            return rig;
        }
        Orange.mountRig = mountRig;

        if (!mountRig()) {
            setTimeout(bootUnifiedOrangeSystem, 100);
            return;
        }

        // Unified spring set driving the single .cursor-face transform & eyes
        const sScaleX = createSpring(1, 0.22, 0.76);
        const sScaleY = createSpring(1, 0.22, 0.76);
        const sRot    = createSpring(0, 0.18, 0.78);
        const sBobY   = createSpring(0, 0.18, 0.80);

        const sLookX  = createSpring(0, 0.24, 0.76);
        const sLookY  = createSpring(0, 0.24, 0.76);
        const sLookXR = createSpring(0, 0.20, 0.76);
        const sLookYR = createSpring(0, 0.20, 0.76);

        const sEyeSX  = createSpring(1, 0.28, 0.72);
        const sEyeSY  = createSpring(1, 0.28, 0.72);

        const allSprings = [sScaleX, sScaleY, sRot, sBobY, sLookX, sLookY, sLookXR, sLookYR, sEyeSX, sEyeSY];

        let mood = 'neutral';
        let renderedMood = '';
        let moodTimer = null;
        let isThinkingLocked = false;
        let isSpeaking = false;
        let speechCharCounter = 0;
        let thinkingClock = 0;
        let moodLockUntil = 0;
        let prevX = window.innerWidth / 2;
        let prevY = window.innerHeight / 2;
        let prevScrollY = window.scrollY;
        let dirChanges = 0;
        let lastDirX = 0;
        let petDecayTimer = null;
        let rapidClicks = 0;
        let clickResetTimer = null;
        let backspaceCount = 0;
        let isPeekingEdge = false;
        let t = 0;

        Orange.state.mood = 'neutral';
        Orange.state.isThinking = false;

        let cachedRig = mountRig();
        let cachedFace = document.querySelector('.custom-cursor .cursor-face');
        let cachedEyeL = document.getElementById('orangeEyeL');
        let cachedEyeR = document.getElementById('orangeEyeR');
        let cachedCursor = document.querySelector('.custom-cursor');
        let wasDocked = null;
        let lastCursorTransform = '';
        let lastFaceTransform = '';
        let lastEyeLTransform = '';
        let lastEyeRTransform = '';
        let rafId = null;

        function wakeLoop() {
            if (document.hidden || isTouchOrMobileCursor()) return;
            if (rafId === null) {
                rafId = requestAnimationFrame(stepFrame);
            }
        }
        Orange.wakeLoop = wakeLoop;

        function applyPreset(name, force = false) {
            const key = resolveMood(name);
            const p = FIGMA_REACTIONS[key] || FIGMA_REACTIONS.neutral;

            if (!cachedRig || !cachedRig.isConnected) {
                cachedRig = mountRig();
                cachedFace = document.querySelector('.custom-cursor .cursor-face');
                cachedEyeL = document.getElementById('orangeEyeL');
                cachedEyeR = document.getElementById('orangeEyeR');
                cachedCursor = document.querySelector('.custom-cursor');
                force = true;
            }

            if (cachedEyeL && cachedEyeR && (force || renderedMood !== key)) {
                cachedEyeL.innerHTML = p.left;
                cachedEyeR.innerHTML = p.right;
                renderedMood = key;
                if (!force) {
                    sEyeSX.impulse(0.14);
                    sEyeSY.impulse(-0.12);
                }
            }

            if (cachedRig) {
                cachedRig.className = `orange-rig ${p.blush ? 'show-blush' : ''}`.trim();
            }
            if (cachedCursor) {
                cachedCursor.classList.toggle('is-angry', key === 'angry');
            }
        }

        function getMoodPriority(name) {
            if (name === 'thinking' || name === 'angry') return 100;
            if (isSpeaking) return 80;
            if (name === 'listening') return 70;
            if (name === 'neutral') return 10;
            if (['skeptical', 'happy', 'wink', 'sad'].includes(name)) return 30;
            return 50;
        }

        function setMood(newMood, duration = 0) {
            const mapped = resolveMood(newMood);
            if (isThinkingLocked && mapped !== 'thinking') return;
            const now = Date.now();
            if (now < moodLockUntil && getMoodPriority(mapped) < getMoodPriority(mood)) return;

            const changed = mapped !== mood;
            if (mapped !== 'listening') isSpeaking = false;
            mood = mapped;
            Orange.state.mood = mapped;
            applyPreset(mapped);
            moodLockUntil = duration > 0 && getMoodPriority(mapped) >= 50 ? now + duration : 0;

            if (mapped === 'thinking') {
                thinkingClock = 0;
            } else if (changed) {
                // Single crisp entry impulse per mood — no continuous shaking
                if (mapped === 'excited') {
                    sBobY.impulse(-2.0);
                    sScaleY.impulse(0.14);
                    sScaleX.impulse(-0.08);
                } else if (mapped === 'angry') {
                    sScaleX.impulse(0.20);
                    sScaleY.impulse(-0.16);
                } else if (mapped === 'surprised') {
                    sScaleY.impulse(0.16);
                    sScaleX.impulse(-0.10);
                } else if (mapped === 'love') {
                    sEyeSX.impulse(0.16);
                    sEyeSY.impulse(0.16);
                }
            }

            clearTimeout(moodTimer);
            if (duration > 0 && mapped !== 'thinking') {
                moodTimer = setTimeout(() => {
                    if (mood === mapped && !isThinkingLocked) {
                        moodLockUntil = 0;
                        setMood(isInlineChatOpen ? 'listening' : 'neutral');
                    }
                }, duration);
            }
            wakeLoop();
        }

        Orange.impulseRig = function ({ sx = 0, sy = 0, rot = 0, bobY = 0, lookX = null, lookY = null } = {}) {
            if (sx) sScaleX.impulse(sx);
            if (sy) sScaleY.impulse(sy);
            if (rot) sRot.impulse(rot);
            if (bobY) sBobY.impulse(bobY);
            if (lookX !== null) { sLookX.target = lookX; sLookXR.target = lookX; }
            if (lookY !== null) { sLookY.target = lookY; sLookYR.target = lookY; }
            wakeLoop();
        };

        Orange.setThinking = function (active) {
            isThinkingLocked = Boolean(active);
            Orange.state.isThinking = isThinkingLocked;
            isSpeaking = false;
            speechCharCounter = 0;
            if (isThinkingLocked) {
                clearTimeout(moodTimer);
                moodLockUntil = 0;
                setMood('thinking');
                sScaleX.impulse(0.12);
                sScaleY.impulse(-0.10);
                sRot.impulse(-4.5);
            } else {
                moodLockUntil = 0;
                mood = 'surprised';
                Orange.state.mood = 'surprised';
                applyPreset('surprised');
                sScaleY.impulse(0.20);
                sScaleX.impulse(-0.14);
                sBobY.impulse(-2.2);
                sEyeSY.impulse(0.16);
                sRot.target = 0;
            }
            wakeLoop();
        };

        Orange.setChatListening = function (active) {
            if (isThinkingLocked) return;
            isSpeaking = false;
            if (active) {
                moodLockUntil = 0;
                setMood('listening');
                sScaleX.impulse(0.14);
                sScaleY.impulse(-0.10);
                sRot.target = -3.0;
            } else {
                sRot.target = 0;
                if (mood === 'listening' || mood === 'surprised') setMood('neutral');
            }
            wakeLoop();
        };

        Orange.pulseSpeech = function (char) {
            if (isThinkingLocked || mood === 'angry') return;
            speechCharCounter++;
            if (speechCharCounter % 3 === 0) Orange.playTinyRustle?.();

            if (!isSpeaking) {
                isSpeaking = true;
                mood = 'listening';
                Orange.state.mood = 'listening';
                applyPreset('listening');
                wakeLoop();
            }
        };

        window.setOrangeExpression = setMood;
        const origSetCursorMood = window.setCursorMood;
        window.setCursorMood = function (m, dur = 0) {
            if (typeof origSetCursorMood === 'function') origSetCursorMood(m, dur);
            if (mood === 'angry' || (isThinkingLocked && m !== 'thinking')) return;
            setMood(m || (isInlineChatOpen ? 'listening' : 'neutral'), dur);
        };

        function triggerBlink(doubleBlink = false) {
            if (mood !== 'neutral' && mood !== 'listening') return;
            sEyeSY.target = 0.14;
            sEyeSX.target = 1.10;
            wakeLoop();
            setTimeout(() => {
                sEyeSY.target = 1;
                sEyeSX.target = 1;
                wakeLoop();
                if (doubleBlink && (mood === 'neutral' || mood === 'listening')) {
                    setTimeout(() => {
                        sEyeSY.target = 0.14;
                        sEyeSX.target = 1.10;
                        wakeLoop();
                        setTimeout(() => {
                            sEyeSY.target = 1;
                            sEyeSX.target = 1;
                            wakeLoop();
                        }, 85);
                    }, 105);
                }
            }, 85);
        }

        setInterval(() => {
            if (document.hidden || isTouchOrMobileCursor() || !hasStartedMoving || !isMouseActive || isThinkingLocked) return;
            if (mood === 'listening') {
                if (Math.random() < 0.72) triggerBlink(Math.random() < 0.28);
                return;
            }
            if (mood !== 'neutral') return;
            const r = Math.random();
            if (r < 0.68) {
                triggerBlink(Math.random() < 0.30);
            } else if (r < 0.86) {
                const dartX = (Math.random() - 0.5) * 9;
                const dartY = (Math.random() - 0.5) * 6;
                sLookX.target = dartX;
                sLookXR.target = dartX;
                sLookY.target = dartY;
                sLookYR.target = dartY;
                wakeLoop();
                setTimeout(() => {
                    if (mood !== 'neutral') return;
                    sLookX.target = 0;
                    sLookXR.target = 0;
                    sLookY.target = 0;
                    sLookYR.target = 0;
                    wakeLoop();
                }, 520);
            } else if (r < 0.94) {
                setMood('wink', 520);
                sRot.impulse(3.5);
            } else {
                setMood('skeptical', 720);
                sRot.target = -4;
                setTimeout(() => {
                    if (mood === 'neutral') {
                        sRot.target = 0;
                        wakeLoop();
                    }
                }, 720);
            }
        }, 3200);

        document.addEventListener('mouseleave', () => {
            targetScaleX = 1;
            targetScaleY = 1;
            if (!isThinkingLocked && !isInlineChatOpen) setMood('neutral');
            wakeLoop();
        });

        document.addEventListener('copy', () => {
            if (isThinkingLocked || mood === 'angry') return;
            setMood('happy', 1100);
            sBobY.impulse(-2.0);
            sScaleY.impulse(0.16);
            sScaleX.impulse(-0.10);
        });

        document.addEventListener('click', (e) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target || isThinkingLocked || mood === 'angry') return;
            if (target.closest('#openComposerBtn')) {
                setMood('excited', 1400);
            } else if (target.closest('#submitNoteBtn')) {
                setMood('love', 1700);
                sBobY.impulse(-2.5);
            }
        });

        document.addEventListener('pointermove', (e) => {
            if (isTouchOrMobileCursor() || isThinkingLocked || mood === 'angry' || !e.target?.closest?.('#doodleCanvas')) return;
            const canvas = e.target.closest('#doodleCanvas');
            const rect = canvas.getBoundingClientRect();
            const lx = Math.max(-6, Math.min(6, ((e.clientX - rect.left) / rect.width - 0.5) * 12));
            const ly = Math.max(-5, Math.min(5, ((e.clientY - rect.top) / rect.height - 0.5) * 10));
            sLookX.target = lx;
            sLookY.target = ly;
            sLookXR.target = lx;
            sLookYR.target = ly;
            wakeLoop();
        }, { passive: true });

        document.addEventListener('selectionchange', () => {
            const sel = window.getSelection();
            const selectedText = sel ? sel.toString().trim() : '';
            if (selectedText.length > 2 && mood !== 'angry' && !isThinkingLocked && !isInlineChatOpen) {
                setMood('skeptical', 1100);
                const sweep = ((selectedText.length % 12) / 12) * 4.4 - 2.2;
                sLookX.target = sweep;
                sLookXR.target = sweep;
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (isTouchOrMobileCursor()) return;
            const dx = e.clientX - prevX;
            const dy = e.clientY - prevY;
            prevX = e.clientX;
            prevY = e.clientY;
            const speed = Math.hypot(dx, dy);

            if (!isThinkingLocked && !isInlineChatOpen) {
                const lx = Math.max(-6.5, Math.min(6.5, dx * 0.4));
                const ly = Math.max(-5.5, Math.min(5.5, dy * 0.4));
                sLookX.target = lx;
                sLookY.target = ly;
                sLookXR.target = lx;
                sLookYR.target = ly;
            }

            const pad = 12;
            const nearEdge = e.clientX <= pad || e.clientX >= window.innerWidth - pad || e.clientY <= pad || e.clientY >= window.innerHeight - pad;
            if (nearEdge) {
                if (!isPeekingEdge && mood === 'neutral' && !isInlineChatOpen) {
                    isPeekingEdge = true;
                    setMood('skeptical', 0);
                }
            } else if (isPeekingEdge) {
                isPeekingEdge = false;
                if (mood === 'skeptical') setMood('neutral');
            }

            // Gentle petting reaction (no floating/helium mode)
            const curDirX = Math.sign(dx);
            if (curDirX !== 0 && curDirX !== lastDirX && speed > 4 && speed < 40 && !isInlineChatOpen) {
                dirChanges++;
                lastDirX = curDirX;
                clearTimeout(petDecayTimer);
                petDecayTimer = setTimeout(() => { dirChanges = 0; }, 850);

                if (dirChanges >= 5 && mood !== 'angry' && !isThinkingLocked) {
                    dirChanges = 0;
                    setMood('love', 1500);
                    showCursorSpeech('; purr... that feels nice!', 1500, ';');
                    sScaleX.impulse(0.18);
                    sScaleY.impulse(0.14);
                }
            }

            if (speed > 140 && !isThinkingLocked && !isSpeaking && mood !== 'angry' && !isInlineChatOpen) {
                setMood('confused', 800);
                sRot.impulse(dx > 0 ? 8 : -8);
            }

            wakeLoop();
        }, { passive: true });

        window.addEventListener('scroll', () => {
            if (isTouchOrMobileCursor()) return;
            const sy = window.scrollY;
            const sDelta = sy - prevScrollY;
            prevScrollY = sy;
            if (Math.abs(sDelta) > 18 && mood === 'neutral' && hasStartedMoving && !isThinkingLocked && !isInlineChatOpen) {
                sScaleY.impulse(Math.min(0.16, Math.abs(sDelta) * 0.0028));
                sScaleX.impulse(-Math.min(0.10, Math.abs(sDelta) * 0.002));
                const dirY = Math.max(-5.5, Math.min(5.5, sDelta * 0.14));
                sLookY.target = dirY;
                sLookYR.target = dirY;
                if (Math.abs(sDelta) > 80) setMood('surprised', 240);
                wakeLoop();
            }
            const path = window.location.pathname.toLowerCase();
            const isCaseStudy = /\/(velo|dormi|workmate|esummit)(?:\.html)?$/.test(path);
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            if (isCaseStudy && maxScroll > 0 && sy / maxScroll > 0.95 && !isThinkingLocked) {
                setMood('happy', 1600);
                sBobY.impulse(-2.2);
            }
        }, { passive: true });

        const interactiveClickSelector = 'a, button, input, textarea, select, canvas, .frame-31, .orange-ai-wrapper, .orange-inline-chat, .work-card-wrap, .work-card, .project-card, .note-card, .modal-sheet, .lost-card';

        window.addEventListener('mousedown', (e) => {
            if (isTouchOrMobileCursor()) return;
            const isInteractive = e.target instanceof Element && e.target.closest(interactiveClickSelector);
            if (!isInteractive && !isInlineChatOpen) {
                rapidClicks++;
                clearTimeout(clickResetTimer);
                clickResetTimer = setTimeout(() => { rapidClicks = 0; }, 900);

                if (rapidClicks >= 4 && !isThinkingLocked) {
                    rapidClicks = 0;
                    setMood('angry', 2000);
                    showCursorSpeech(': HEY! Stop poking me!!', 1900, 'angry');
                    return;
                }
            }

            sScaleX.impulse(0.22);
            sScaleY.impulse(-0.18);
            wakeLoop();
        });

        window.addEventListener('dblclick', (e) => {
            if (isTouchOrMobileCursor() || mood === 'angry' || isThinkingLocked) return;
            if (e.target instanceof Element && e.target.closest('a, button, input, textarea, .orange-inline-chat, .work-card-wrap, .project-card')) return;
            setMood('love', 1100);
            sRot.val = 0;
            sRot.impulse(48);
            sBobY.impulse(-4.0);
            showCursorSpeech('; 360 kickflip!!', 1400, ';');
        });

        window.addEventListener('keydown', (e) => {
            const active = document.activeElement;
            const tag = active ? active.tagName.toLowerCase() : '';

            if (e.key === 'Backspace') {
                backspaceCount++;
                setTimeout(() => { backspaceCount = Math.max(0, backspaceCount - 1); }, 1200);
                if (backspaceCount >= 6 && !isThinkingLocked) {
                    backspaceCount = 0;
                    setMood('angry', 1600);
                    showCursorSpeech(': aggressive deleting!!', 1500, 'angry');
                    return;
                }
            }

            if (tag === 'input' || tag === 'textarea') {
                if (isThinkingLocked || e.key === 'Enter' || e.key === 'Escape') return;
                const val = (active.value || '').toLowerCase();
                const chatMood = detectMoodFromText(val);
                if (chatMood) {
                    setMood(chatMood.m, 1800);
                } else if (mood !== 'angry' && mood !== 'listening') {
                    setMood('listening', 0);
                }
            } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
                if (e.key.toLowerCase() === 'c') {
                    copySanjuEmail();
                }
            }
        });

        const hoverSelector = 'a, button, .work-card-wrap, .project-card, .cs-image, .cs-deck-wrapper, .nav-tab, .ai-chip, #openComposerBtn, .ai-close-btn, .orange-reset-pill, .footer-game-reset, input, textarea';

        document.addEventListener('mouseover', (e) => {
            if (isTouchOrMobileCursor() || isThinkingLocked || isSpeaking || mood === 'angry' || isInlineChatOpen) return;
            const target = e.target instanceof Element ? e.target : null;
            if (!target) return;

            const entered = target.closest(hoverSelector);
            if (!entered) return;
            if (e.relatedTarget instanceof Element && entered.contains(e.relatedTarget)) return;

            if (entered.matches('.ai-close-btn, .orange-reset-pill, .footer-game-reset')) {
                setMood('sad', 0);
                sRot.target = 4;
            } else if (entered.matches('a[href^="mailto:"], .footer-link')) {
                setMood('wink', 0);
                sScaleY.impulse(0.12);
            } else if (entered.matches('.work-card-wrap, .project-card, .cs-image, .cs-deck-wrapper')) {
                const rect = entered.getBoundingClientRect();
                setMood('excited', 0);
                Orange.impulseRig?.({
                    lookX: Math.max(-3.0, Math.min(3.0, (rect.left + rect.width / 2 - cursorX) / 60)),
                    lookY: Math.max(-3.2, Math.min(3.2, (rect.top + rect.height / 2 - cursorY) / 60))
                });
                sRot.target = -3.5;
            } else if (entered.matches('a, button, .nav-tab, .ai-chip, #openComposerBtn')) {
                setMood('happy', 0);
                sScaleY.impulse(0.12);
                sScaleX.impulse(-0.08);
            } else if (entered.matches('input, textarea')) {
                setMood('listening', 0);
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (isTouchOrMobileCursor() || isThinkingLocked || isSpeaking || mood === 'angry' || isInlineChatOpen) return;
            const target = e.target instanceof Element ? e.target : null;
            const leftEl = target ? target.closest(hoverSelector) : null;
            if (!leftEl) return;
            if (e.relatedTarget instanceof Element && leftEl.contains(e.relatedTarget)) return;

            setMood('neutral');
            sRot.target = 0;
        });

        function refreshCachedNodes() {
            cachedRig = mountRig();
            cachedFace = document.querySelector('.custom-cursor .cursor-face');
            cachedEyeL = document.getElementById('orangeEyeL');
            cachedEyeR = document.getElementById('orangeEyeR');
            cachedCursor = document.querySelector('.custom-cursor');
            lastCursorTransform = '';
            lastFaceTransform = '';
            lastEyeLTransform = '';
            lastEyeRTransform = '';
            applyPreset(mood, true);
            wakeLoop();
        }
        Orange.refreshCursor = refreshCachedNodes;
        refreshCachedNodes();
        window.addEventListener('popstate', () => setTimeout(refreshCachedNodes, 60));

        // SINGLE unified rAF loop — runs only while animating and sleeps at 0% CPU when idle
        function stepFrame() {
            rafId = null;
            if (document.hidden || isTouchOrMobileCursor()) return;

            t += 0.065;
            if (!cachedRig || !cachedRig.isConnected) refreshCachedNodes();

            let posMoving = false;

            if (cursor) {
                if (orangeMode === 'roaming' || orangeMode === 'grabbed') {
                    if (typeof Orange.stepRoam === 'function') Orange.stepRoam();
                    posMoving = true;
                } else {
                    const pinTarget = typeof Orange.getPinTarget === 'function' ? Orange.getPinTarget() : null;
                    let targetX = isInlineChatOpen && pinTarget ? pinTarget.x : mouseX;
                    let targetY = isInlineChatOpen && pinTarget ? pinTarget.y : mouseY;

                    if (isInlineChatOpen) {
                        magnetTarget = null;
                    } else if (!hasStartedMoving || !isMouseActive) {
                        const homePos = Orange.roam?.getHomePosition?.() || { x: 0, y: 0 };
                        targetX = homePos.x;
                        targetY = homePos.y;
                        cursor.classList.remove('cursor-text', 'cursor-link', 'cursor-chat', 'mood-happy', 'mood-curious');
                    } else if (magnetTarget && magnetTarget.isConnected) {
                        const rect = magnetTarget.getBoundingClientRect();
                        const centerX = rect.left + rect.width / 2;
                        const centerY = rect.top + rect.height / 2;
                        targetX += (centerX - mouseX) * 0.16;
                        targetY += (centerY - mouseY) * 0.16;
                    }

                    const stiffness = 0.78;
                    const damping = 0.40;
                    velX = (velX + (targetX - cursorX) * stiffness) * damping;
                    velY = (velY + (targetY - cursorY) * stiffness) * damping;
                    cursorX += velX;
                    cursorY += velY;

                    if (Math.abs(targetX - cursorX) > 0.12 || Math.abs(targetY - cursorY) > 0.12
                        || Math.abs(velX) > 0.08 || Math.abs(velY) > 0.08) {
                        posMoving = true;
                    } else {
                        cursorX = targetX;
                        cursorY = targetY;
                        velX = 0;
                        velY = 0;
                    }
                }

                const cursorT = `translate3d(${cursorX.toFixed(2)}px, ${cursorY.toFixed(2)}px, 0)`;
                if (cursorT !== lastCursorTransform) {
                    cursor.style.transform = cursorT;
                    lastCursorTransform = cursorT;
                }
            }

            const isDocked = !isInlineChatOpen && orangeMode === 'cursor' && (!hasStartedMoving || !isMouseActive);
            const preset = FIGMA_REACTIONS[mood] || FIGMA_REACTIONS.neutral;

            if (cachedCursor && isDocked !== wasDocked) {
                wasDocked = isDocked;
                cachedCursor.classList.toggle('is-docked', isDocked);
            }

            const isExpressive = !isDocked && mood !== 'neutral';
            let needsContinuousFrames = posMoving || isThinkingLocked || isExpressive;

            if (isDocked) {
                sScaleX.target = 1; sScaleY.target = 1;
                sRot.target = 0; sBobY.target = 0;
                sLookX.target = 0; sLookY.target = 0;
                sLookXR.target = 0; sLookYR.target = 0;
                sEyeSX.target = 1; sEyeSY.target = 1;
                allSprings.forEach((s) => s.snap());
            } else {
                const isClick = cachedCursor && cachedCursor.classList.contains('cursor-click');
                let stretchX = 0;
                let stretchY = 0;

                if (isClick) {
                    sScaleX.target = targetScaleX;
                    sScaleY.target = targetScaleY;
                } else {
                    stretchX = Math.min(0.20, Math.abs(velX) * 0.009) - Math.min(0.10, Math.abs(velY) * 0.0045);
                    stretchY = Math.min(0.20, Math.abs(velY) * 0.009) - Math.min(0.10, Math.abs(velX) * 0.0045);
                    if (mouseX < 8 || mouseX > window.innerWidth - 8) {
                        stretchX = -0.18;
                        stretchY = 0.18;
                    } else if (mouseY < 8 || mouseY > window.innerHeight - 8) {
                        stretchY = -0.18;
                        stretchX = 0.18;
                    }
                    sScaleX.target = 1 + stretchX;
                    sScaleY.target = 1 + stretchY;
                }

                if (mood === 'neutral') {
                    const roamTilt = orangeMode === 'roaming' ? roamLean : 0;
                    sRot.target = Math.max(-12, Math.min(12, velX * 0.36 + roamTilt));
                    sBobY.target = 0;
                } else if (mood === 'thinking') {
                    thinkingClock += 0.045;
                    const ponderX = Math.sin(thinkingClock * 1.45) * 1.8;
                    const qBob = Math.sin(thinkingClock * 2.6) * -2.0;
                    sLookX.target = ponderX;
                    sLookY.target = -1.0;
                    sLookXR.target = ponderX * 0.65;
                    sLookYR.target = -1.0 + qBob;
                    sRot.target = Math.sin(thinkingClock * 1.45) * 4.0;
                    sBobY.target = Math.sin(t * 2.2) * -1.2;
                    const breath = Math.sin(t * 2.2) * 0.03;
                    sScaleX.target = 1 + breath;
                    sScaleY.target = 1 - breath;
                } else if (mood === 'listening') {
                    sLookX.target = 1.4;
                    sLookXR.target = 1.4;
                    sLookY.target = 0.6;
                    sLookYR.target = 0.6;
                    sRot.target = -3.0 + Math.sin(t * 0.9) * 1.2;
                    sBobY.target = Math.sin(t * 1.2) * -0.6;
                } else if (mood === 'love') {
                    // Smooth gentle heartbeat on the heart eyes + soft float & sway
                    const beat = Math.pow(Math.max(0, Math.sin(t * 1.85)), 4) * 0.09;
                    sEyeSX.target = 1 + beat;
                    sEyeSY.target = 1 + beat;
                    sRot.target = Math.sin(t * 1.15) * 3.2;
                    sBobY.target = Math.sin(t * 1.4) * -0.9;
                    if (!isClick) {
                        const breath = Math.sin(t * 1.4) * 0.02;
                        sScaleX.target = 1 + stretchX + breath;
                        sScaleY.target = 1 + stretchY - breath;
                    }
                } else if (mood === 'excited') {
                    // Silky smooth upbeat float & gentle tilt sway (no harsh bounce)
                    sRot.target = -2.2 + Math.sin(t * 1.55) * 2.8;
                    sBobY.target = Math.sin(t * 2.0) * -1.1;
                    if (!isClick) {
                        const breath = Math.sin(t * 2.0) * 0.022;
                        sScaleX.target = 1 + stretchX + breath;
                        sScaleY.target = 1 + stretchY - breath;
                    }
                } else if (mood === 'happy' || mood === 'wink') {
                    sRot.target = Math.sin(t * 1.2) * 2.4;
                    sBobY.target = Math.sin(t * 1.5) * -0.75;
                } else if (mood === 'angry') {
                    // Slow simmering breath & subtle tilt (zero shaking)
                    const simmer = Math.sin(t * 1.8) * 0.032;
                    if (!isClick) {
                        sScaleX.target = 1.04 + simmer;
                        sScaleY.target = 0.96 - simmer;
                    }
                    sRot.target = -2.8 + Math.sin(t * 1.2) * 1.1;
                    sBobY.target = Math.sin(t * 1.8) * -0.45;
                } else if (mood === 'confused') {
                    sRot.target = -4.5 + Math.sin(t * 1.1) * 2.6;
                    sBobY.target = Math.sin(t * 1.3) * -0.6;
                } else if (mood === 'sad') {
                    sLookY.target = 1.8;
                    sLookYR.target = 1.8;
                    sBobY.target = Math.sin(t * 0.85) * 0.55 + 0.5;
                    sRot.target = 2.4 + Math.sin(t * 0.75) * 1.4;
                } else if (mood === 'skeptical') {
                    sLookX.target = 2.0;
                    sLookXR.target = 2.0;
                    sRot.target = -3.8 + Math.sin(t * 0.9) * 1.4;
                    sBobY.target = Math.sin(t * 1.1) * -0.5;
                } else if (mood === 'surprised') {
                    sRot.target = Math.sin(t * 1.4) * 1.8;
                    sBobY.target = Math.sin(t * 1.8) * -0.8;
                } else {
                    sBobY.target = 0;
                }

                // Reset eye scale smoothly when leaving love (without interrupting blinks)
                if (mood !== 'love' && sEyeSY.target > 0.5) {
                    sEyeSX.target = 1;
                    sEyeSY.target = 1;
                }

                // Gently return gaze to center once mouse stops moving
                if (mood !== 'thinking' && mood !== 'listening' && mood !== 'skeptical' && mood !== 'sad') {
                    sLookX.target *= 0.85;
                    sLookY.target *= 0.85;
                    sLookXR.target *= 0.85;
                    sLookYR.target *= 0.85;
                    if (Math.abs(sLookX.target) < 0.04) sLookX.target = 0;
                    if (Math.abs(sLookY.target) < 0.04) sLookY.target = 0;
                    if (Math.abs(sLookXR.target) < 0.04) sLookXR.target = 0;
                    if (Math.abs(sLookYR.target) < 0.04) sLookYR.target = 0;
                }
            }

            const sx = sScaleX.step();
            const sy = sScaleY.step();
            const rt = sRot.step();
            const by = sBobY.step();

            const lx = Math.max(-preset.gx, Math.min(preset.gx, sLookX.step()));
            const ly = Math.max(-preset.gy, Math.min(preset.gy, sLookY.step()));
            const rx = Math.max(-preset.gx, Math.min(preset.gx, sLookXR.step()));
            const ry = Math.max(-preset.gy, Math.min(preset.gy, sLookYR.step()));

            const esx = Math.max(0.4, Math.min(1.25, sEyeSX.step()));
            const esy = Math.max(0.12, Math.min(1.25, sEyeSY.step()));

            scaleX = sx;
            scaleY = sy;

            if (cachedFace) {
                const faceTransform = `translateY(-50%) translate3d(0, ${by.toFixed(2)}px, 0) rotate(${rt.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
                if (faceTransform !== lastFaceTransform) {
                    cachedFace.style.transform = faceTransform;
                    lastFaceTransform = faceTransform;
                }
            }

            if (cachedEyeL && cachedEyeR) {
                const lTx = (lx + 32 * (1 - esx)).toFixed(2);
                const lTy = (ly + 38 * (1 - esy)).toFixed(2);
                const rTx = (rx + 68 * (1 - esx)).toFixed(2);
                const rTy = (ry + 38 * (1 - esy)).toFixed(2);
                const eyeLT = `translate(${lTx} ${lTy}) scale(${esx.toFixed(3)} ${esy.toFixed(3)})`;
                const eyeRT = `translate(${rTx} ${rTy}) scale(${esx.toFixed(3)} ${esy.toFixed(3)})`;

                if (eyeLT !== lastEyeLTransform) {
                    cachedEyeL.setAttribute('transform', eyeLT);
                    lastEyeLTransform = eyeLT;
                }
                if (eyeRT !== lastEyeRTransform) {
                    cachedEyeR.setAttribute('transform', eyeRT);
                    lastEyeRTransform = eyeRT;
                }
            }

            const springsActive = allSprings.some((s) => !s.isSettled());
            if (needsContinuousFrames || springsActive) {
                rafId = requestAnimationFrame(stepFrame);
            } else {
                allSprings.forEach((s) => s.snap());
            }
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) wakeLoop();
        });
        window.addEventListener('resize', () => {
            if (!isTouchOrMobileCursor()) wakeLoop();
        });
        wakeLoop();
    }

    const visits = parseInt(localStorage.getItem('orange_visit_count') || '0', 10) + 1;
    localStorage.setItem('orange_visit_count', String(visits));

    function getSavedVisitorName() {
        try {
            const notes = JSON.parse(localStorage.getItem('sanju_visitor_notes') || '[]');
            const named = notes.find(n => n && n.author && n.author.toLowerCase() !== 'anonymous');
            return named ? named.author.split(' ')[0] : null;
        } catch (e) {
            return null;
        }
    }

    function getVisitorCity() {
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            if (!tz.includes('/')) return null;
            const city = tz.split('/').pop().replace(/_/g, ' ');
            if (city === 'Calcutta' || city === 'Kolkata') return 'India';
            return city;
        } catch (e) {
            return null;
        }
    }

    function getReferrerSource() {
        const ref = (document.referrer || '').toLowerCase();
        const params = new URLSearchParams(window.location.search);
        const utm = (params.get('ref') || params.get('utm_source') || '').toLowerCase();
        const source = `${ref} ${utm}`;
        if (source.includes('linkedin')) return 'LinkedIn';
        if (source.includes('t.co') || source.includes('twitter') || source.includes('x.com')) return 'X';
        if (source.includes('github')) return 'GitHub';
        if (source.includes('instagram')) return 'Instagram';
        return null;
    }

    function getTimeFlavor() {
        const hr = new Date().getHours();
        const day = new Date().getDay();
        if (hr >= 23 || hr < 4) return "; burning the midnight oil? i'm Orange!";
        if (hr >= 5 && hr < 11) return "; good morning! grab a coffee & explore";
        if (day === 0 || day === 6) return "; weekend portfolio hunting? welcome!";
        return null;
    }

    function getHardwareFlavor() {
        const ua = navigator.userAgent.toLowerCase();
        if (window.screen.width >= 2560) return "; press [R] to let Orange roam";
        if (ua.includes('mac')) return "; fellow Mac user! press [C] to copy email";
        if (ua.includes('linux')) return ": Linux user spotted! press / to chat";
        return "; press / to chat, [R] to roam, or [C] to copy email";
    }

    let batteryAlert = null;
    if (navigator.getBattery) {
        navigator.getBattery().then(bat => {
            if (!bat.charging && bat.level <= 0.20) {
                batteryAlert = `: heads up—your battery is at ${Math.round(bat.level * 100)}%!`;
            }
        }).catch(() => {});
    }

    function buildPersonalGreeting() {
        if (document.documentElement.dataset.season === 'winter') {
            const winterGreetings = [
                "; hot cocoa & clean grids",
                "; 100% organic pine pixels",
                "; happy holidays! press / to ask me anything"
            ];
            return winterGreetings[Math.floor(Math.random() * winterGreetings.length)];
        }

        const savedName = getSavedVisitorName();
        const refSource = getReferrerSource();
        const city = getVisitorCity();
        const timeMsg = getTimeFlavor();

        if (savedName && visits > 1) return `; welcome back, ${savedName}! missed you ♥`;
        if (refSource) return `; hey ${refSource} traveler! i'm Orange`;
        if (batteryAlert) return batteryAlert;
        if (visits > 2) return `; back for visit #${visits}! glad you're here ♥`;
        if (city && city !== 'India') return `; visiting from ${city}? hi, i'm Orange!`;
        if (timeMsg) return timeMsg;
        if (city === 'India') return "; same timezone as Sanju! hi, i'm Orange";
        return "; hi! i'm Orange, Sanju's AI companion";
    }

    function updatePageClickReactions() {
        if (!Array.isArray(clickReactions)) return;
        const path = window.location.pathname.toLowerCase();
        const hwLine = getHardwareFlavor();
        let pool = [];

        if (path.includes('velo') || path.includes('dormi') || path.includes('workmate') || path.includes('esummit')) {
            pool = [
                ": click any screen to inspect full-res!",
                ": press / to ask me about this case study",
                "; press [R] to let Orange roam around this case study",
                "; press [C] to copy Sanju's email",
                hwLine
            ];
        } else if (path.includes('notes')) {
            pool = [
                "; draw a doodle on the wall!",
                "; leave your name & i'll remember you next time",
                ": 100% live Firebase cloud wall",
                hwLine
            ];
        } else if (path.includes('sidequest')) {
            pool = [
                "; WebGL shaders & 3D experiments live here!",
                ": built with Three.js & custom GLSL",
                hwLine
            ];
        } else if (path.includes('about')) {
            pool = [
                "; press [C] to copy Sanju's email!",
                ": CSE '28 undergrad & product designer",
                "; powered by coffee & One Piece",
                hwLine
            ];
        } else {
            pool = [
                "; press / to ask me anything!",
                "; press [C] to copy Sanju's email",
                ": press [R] to let Orange roam",
                hwLine
            ];
        }

        if (document.documentElement.dataset.season === 'winter') {
            pool.unshift(
                "; hot cocoa & clean grids",
                "; 100% organic pine pixels",
                "; happy holidays! press / to ask me anything"
            );
        }

        if (batteryAlert) pool.unshift(batteryAlert);
        clickReactions.length = 0;
        clickReactions.push(...pool);
    }

    const origShowSpeech = window.showCursorSpeech;
    if (typeof origShowSpeech === 'function') {
        window.showCursorSpeech = function (msg, duration = 0, mood = 'happy') {
            if (typeof msg === 'string' && msg.includes('zzz... press / to wake me up')) {
                return;
            }
            if (typeof msg === 'string' && msg.includes("hi! i'm Sanju's AI companion")) {
                const personalMsg = buildPersonalGreeting();
                const isLove = personalMsg.includes('♥');
                if (isLove && typeof window.setOrangeExpression === 'function') {
                    window.setOrangeExpression('love', 2000);
                }
                return origShowSpeech(personalMsg, 2800, isLove ? ';' : mood);
            }
            return origShowSpeech(msg, duration, mood);
        };
    }

    function copySanjuEmail() {
        const email = 'isanjukatariya@gmail.com';
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(email).then(() => {
            if (typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression('love', 1600);
            }
            if (typeof window.showCursorSpeech === 'function') {
                window.showCursorSpeech('; copied isanjukatariya@gmail.com!', 2200, ';');
            }
            const headerStatus = document.querySelector('.top-ist-status');
            if (headerStatus) {
                headerStatus.dataset.copied = 'true';
                const isMobile = window.innerWidth <= 640;
                headerStatus.innerHTML = `<span class="top-ist-dot"></span><span>${isMobile ? 'Copied email ✓' : 'Copied: isanjukatariya@gmail.com ✓'}</span>`;
                headerStatus.style.color = 'var(--accent)';
                setTimeout(() => {
                    headerStatus.dataset.copied = 'false';
                    headerStatus.style.color = '';
                }, 2200);
            }
        }).catch(() => {});
    }

    document.addEventListener('click', (e) => {
        if (e.target instanceof Element && e.target.closest('.resume-link')) {
            sessionStorage.setItem('orange_viewing_resume', 'true');
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && sessionStorage.getItem('orange_viewing_resume') === 'true') {
            sessionStorage.removeItem('orange_viewing_resume');
            setTimeout(() => {
                if (typeof window.setOrangeExpression === 'function') {
                    window.setOrangeExpression('wink', 1600);
                }
                if (typeof window.showCursorSpeech === 'function') {
                    window.showCursorSpeech('; liked the resume? press [C] to copy email!', 2600, ';');
                }
            }, 300);
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            bootUnifiedOrangeSystem();
            updatePageClickReactions();
        });
    } else {
        bootUnifiedOrangeSystem();
        updatePageClickReactions();
    }

    Orange.updatePageClickReactions = updatePageClickReactions;
    window.addEventListener('popstate', () => setTimeout(updatePageClickReactions, 100));
})();


(function () {
    let activeTourTimers = [];
    function clearTour() {
        activeTourTimers.forEach(t => clearTimeout(t));
        activeTourTimers = [];
        document.querySelectorAll('.agent-highlight-pulse').forEach(el => el.classList.remove('agent-highlight-pulse'));
    }

    function pulseAndScrollTo(el, speechText, mood = ';') {
        if (!el) return;
        document.querySelectorAll('.agent-highlight-pulse').forEach(n => n.classList.remove('agent-highlight-pulse'));
        el.classList.add('agent-highlight-pulse');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof window.setOrangeExpression === 'function') {
            window.setOrangeExpression(mood === ';' ? 'happy' : 'skeptical', 2200);
        }
        if (speechText && typeof window.showCursorSpeech === 'function') {
            window.showCursorSpeech(speechText, 2400, mood);
        }
        setTimeout(() => el.classList.remove('agent-highlight-pulse'), 2400);
    }

    function runAgenticTour() {
        clearTour();
        const wrapper = document.querySelector('.orange-ai-wrapper.open');
        if (wrapper) {
            const closeBtn = wrapper.querySelector('.ai-close-btn');
            if (closeBtn) closeBtn.click();
        }

        const path = window.location.pathname.toLowerCase();
        const isCaseStudy = path.includes('velo') || path.includes('dormi') || path.includes('workmate') || path.includes('esummit');

        if (isCaseStudy) {
            const steps = [
                { sel: '.cs-stats-row, .case-study h1', msg: ': step 1 // core impact & headline metrics', mood: ':' },
                { sel: '.cs-feature-grid, .cs-split-grid, .cs-image', msg: '; step 2 // system architecture & flows', mood: ';' },
                { sel: '.cs-deck-wrapper, .next-case-architectural', msg: ': step 3 // full pitch deck & next project!', mood: ':' }
            ];
            let delay = 100;
            steps.forEach((st) => {
                const target = document.querySelector(st.sel);
                if (target) {
                    activeTourTimers.push(setTimeout(() => pulseAndScrollTo(target, st.msg, st.mood), delay));
                    delay += 2800;
                }
            });
        } else {
            const cards = document.querySelectorAll('.work-card-wrap, .project-card');
            const steps = [
                { el: cards[0], msg: '; 01 // Velo: <15s QR EV unlock & 3D branding', mood: ';' },
                { el: cards[1], msg: ': 02 // Dormi: verified student housing near campus', mood: ':' },
                { el: cards[2], msg: '; 03 // WorkMate: cut supervisor calls by 80%', mood: ';' },
                { el: cards[3], msg: ': 04 // E-Summit 26: 10+ tracks & <30s reg', mood: ':' }
            ];
            let delay = 100;
            steps.forEach((st) => {
                if (st.el) {
                    activeTourTimers.push(setTimeout(() => pulseAndScrollTo(st.el, st.msg, st.mood), delay));
                    delay += 2700;
                }
            });
        }
    }

    function executeSmartChipAction(cmd) {
        if (cmd === '__TOUR__') {
            runAgenticTour();
            return true;
        }
        if (cmd === '__METRICS__') {
            const stats = document.querySelector('.cs-stats-row, .work-card-wrap, .project-card');
            if (stats) {
                pulseAndScrollTo(stats, ': key measurable outcomes right here!', ':');
                return true;
            }
        }
        if (cmd === '__COPY_EMAIL__') {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c' }));
            return true;
        }
        return false;
    }

    function upgradeAiChipsAndContext() {
        const chipContainer = document.querySelector('.orange-ai-wrapper .ai-chips');
        const outputEl = document.querySelector('.orange-ai-wrapper .ai-output');
        if (!chipContainer) return;

        const path = window.location.pathname.toLowerCase();
        if (chipContainer.dataset.upgradedPath === path) return;
        chipContainer.dataset.upgradedPath = path;

        let chipsConfig = [];
        if (path.includes('velo') || path.includes('dormi') || path.includes('workmate') || path.includes('esummit')) {
            chipsConfig = [
                { label: '⚡ Highlight Impact Metrics', action: '__METRICS__' },
                { label: '🧭 10s Case Study Tour', action: '__TOUR__' },
                { label: '📋 Copy Sanju Email [C]', action: '__COPY_EMAIL__' }
            ];
        } else {
            chipsConfig = [
                { label: '🧭 20s Guided Portfolio Tour', action: '__TOUR__' },
                { label: '🧠 Why Hire Sanju?', q: 'Why should we hire Sanju? What makes his design & frontend work stand out?' },
                { label: '📋 Copy Email [C]', action: '__COPY_EMAIL__' }
            ];
        }

        chipContainer.innerHTML = chipsConfig.map(c =>
            `<button type="button" class="ai-chip" data-action="${c.action || ''}" data-q="${c.q || ''}">${c.label}</button>`
        ).join('');

        chipContainer.querySelectorAll('.ai-chip').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const act = btn.getAttribute('data-action');
                const q = btn.getAttribute('data-q');
                if (act && executeSmartChipAction(act)) return;
                if (q) {
                    const inputEl = document.querySelector('.orange-ai-wrapper .ai-input');
                    if (inputEl) {
                        inputEl.value = q;
                        inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
                    } else if (outputEl && typeof typeAIMessage === 'function') {
                        typeAIMessage(": Sanju bridges product thinking with real frontend engineering—shipping <15s EV flows (Velo), 80% fewer support calls (WorkMate), and custom 60fps WebGL/JS systems.", outputEl);
                    }
                }
            });
        });
    }

    const sessionId = 'peer_' + Math.random().toString(36).slice(2, 9);
    const visitorCity = (() => {
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            return tz.includes('/') ? tz.split('/').pop().replace(/_/g, ' ') : 'Visitor';
        } catch (e) { return 'Visitor'; }
    })();

    let normX = 0.5, normY = 0.3;
    window.addEventListener('mousemove', (e) => {
        normX = Number((e.clientX / Math.max(1, window.innerWidth)).toFixed(3));
        normY = Number((e.clientY / Math.max(1, window.innerHeight)).toFixed(3));
    }, { passive: true });

    const ghostNodes = new Map();

    async function syncMultiplayerPresence() {
        if (document.hidden || !FIREBASE_DB_URL) return;
        const base = FIREBASE_DB_URL.replace(/\/$/, '');
        const now = Date.now();

        try {
            await fetch(`${base}/presence/${sessionId}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    x: normX,
                    y: normY,
                    city: visitorCity,
                    page: window.location.pathname.replace(/\//g, '') || 'index.html',
                    ts: now
                })
            });

            const res = await fetch(`${base}/presence.json`);
            if (!res.ok) return;
            const all = await res.json();
            if (!all || typeof all !== 'object') return;

            let activeCount = 0;
            const activeIds = new Set();

            Object.entries(all).forEach(([id, data]) => {
                if (!data || typeof data !== 'object') return;
                const age = now - (data.ts || 0);
                if (age < 25000) {
                    activeCount++;
                    if (id !== sessionId && window.innerWidth > 768) {
                        activeIds.add(id);
                        let ghost = ghostNodes.get(id);
                        if (!ghost) {
                            ghost = document.createElement('div');
                            ghost.className = 'ghost-peer-cursor';
                            ghost.innerHTML = `<span class="ghost-peer-label"></span>`;
                            document.body.appendChild(ghost);
                            ghostNodes.set(id, ghost);
                        }
                        const gx = Math.round((data.x || 0.5) * window.innerWidth);
                        const gy = Math.round((data.y || 0.3) * window.innerHeight);
                        ghost.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
                        const label = ghost.querySelector('.ghost-peer-label');
                        if (label) label.textContent = `: ${data.city || 'peer'}`;
                    }
                } else if (age > 60000) {
                    fetch(`${base}/presence/${id}.json`, { method: 'DELETE' }).catch(() => {});
                }
            });
            window.SITE_LIVE_VISITORS = Math.max(1, activeCount);

            ghostNodes.forEach((node, id) => {
                if (!activeIds.has(id)) {
                    node.remove();
                    ghostNodes.delete(id);
                }
            });

            const headerStatus = document.querySelector('.top-ist-status');
            if (headerStatus && headerStatus.dataset.copied !== 'true') {
                let peerBadge = headerStatus.querySelector('.live-peer-pill');
                if (activeCount > 1) {
                    if (!peerBadge) {
                        peerBadge = document.createElement('span');
                        peerBadge.className = 'live-peer-pill';
                        headerStatus.appendChild(peerBadge);
                    }
                    peerBadge.textContent = `• ${activeCount} LIVE`;
                } else if (peerBadge) {
                    peerBadge.remove();
                }
            }
        } catch (e) {}
    }

    window.addEventListener('beforeunload', () => {
        if (FIREBASE_DB_URL && typeof fetch === 'function') {
            const base = FIREBASE_DB_URL.replace(/\/$/, '');
            fetch(`${base}/presence/${sessionId}.json`, {
                method: 'DELETE',
                keepalive: true
            }).catch(() => {});
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', upgradeAiChipsAndContext);
    } else {
        upgradeAiChipsAndContext();
    }

    Orange.upgradeAiChips = upgradeAiChipsAndContext;
    Orange.syncMultiplayerPresence = syncMultiplayerPresence;
    setTimeout(syncMultiplayerPresence, 1500);
    setInterval(syncMultiplayerPresence, 12000);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) syncMultiplayerPresence();
    });
    window.addEventListener('popstate', () => setTimeout(upgradeAiChipsAndContext, 120));
})();


(function initAddressBarStage() {
    let isInUrlBar = false;
    let urlScrollTimer = null;
    let lastUrlUpdate = 0;
    let baseTitle = document.title;

    function isProjectPage() {
        const p = window.location.pathname.toLowerCase();
        return p.includes('velo') || p.includes('dormi') || p.includes('workmate') || p.includes('esummit');
    }

    function getCleanUrl() {
        return window.location.pathname + window.location.search;
    }

    function getScrollProgress() {
        const docH = Math.max(
            document.body.scrollHeight,
            document.documentElement.scrollHeight
        ) - window.innerHeight;
        if (docH <= 0) return 0;
        return Math.min(100, Math.max(0, Math.round((window.scrollY / docH) * 100)));
    }

    function buildUrlBarStage(pct) {
        const totalSlots = 8;
        const filled = Math.round((pct / 100) * totalSlots);
        const bar = '━'.repeat(filled) + '─'.repeat(totalSlots - filled);

        let face = '[▪▪]';
        let status = 'READING';

        if (pct >= 98) {
            face = '[ˆˆ]✦';
            status = 'COMPLETE';
        } else if (pct > 65) {
            face = '[▪▪]✦';
            status = 'DEEP_DIVE';
        } else if (pct < 12) {
            face = '[°°]';
            status = 'INTRO';
        }

        return `#${face}─${bar}─${pct}%─${status}`;
    }

    function enterAddressBar() {
        if (!isProjectPage()) return;

        const pct = getScrollProgress();
        const now = performance.now();
        if (now - lastUrlUpdate < 80) return;
        lastUrlUpdate = now;

        if (!isInUrlBar) {
            isInUrlBar = true;
            baseTitle = document.title.replace(/^\[.*?\]\s*/, '');
        }

        const stageHash = buildUrlBarStage(pct);
        try {
            window.history.replaceState(window.history.state, '', getCleanUrl() + stageHash);
            document.title = `[▪▪] ${pct}% // ${baseTitle}`;
        } catch (e) {}
    }

    function exitAddressBar() {
        if (!isInUrlBar) return;
        isInUrlBar = false;

        try {
            window.history.replaceState(window.history.state, '', getCleanUrl());
            document.title = baseTitle;
        } catch (e) {}
    }

    window.addEventListener('scroll', () => {
        if (!isProjectPage()) {
            if (isInUrlBar) exitAddressBar();
            return;
        }
        if (window.scrollY > 100) {
            enterAddressBar();
            clearTimeout(urlScrollTimer);
            urlScrollTimer = setTimeout(() => {
                if (isInUrlBar && window.scrollY <= 100) exitAddressBar();
            }, 1200);
        } else if (isInUrlBar) {
            exitAddressBar();
        }
    }, { passive: true });

    window.addEventListener('popstate', () => {
        if (isInUrlBar) exitAddressBar();
        baseTitle = document.title.replace(/^\[.*?\]\s*/, '');
    });

    Orange.exitAddressBar = exitAddressBar;
})();


(function initOrangeTactileAudio() {
    let ctx = null;
    let noiseBuffer = null;
    let isMuted = localStorage.getItem('orange_audio_muted') === 'true';

    function getAudioCtx() {
        if (isMuted) return null;
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                ctx = new AudioCtx({ latencyHint: 'interactive' });
                const bufSize = Math.floor(ctx.sampleRate * 0.14);
                noiseBuffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
                const data = noiseBuffer.getChannelData(0);
                for (let i = 0; i < bufSize; i++) {
                    data[i] = (Math.random() * 2 - 1) * 0.9;
                }
            }
        }
        if (ctx && ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return (ctx && ctx.state === 'running') ? ctx : null;
    }

    ['pointerdown', 'keydown'].forEach(evt => {
        window.addEventListener(evt, () => getAudioCtx(), { once: true, passive: true });
    });

    function playClickPop(isDown = true) {
        const c = getAudioCtx();
        if (!c) return;
        const now = c.currentTime;

        const osc = c.createOscillator();
        const gain = c.createGain();

        osc.type = 'triangle';
        if (isDown) {
            osc.frequency.setValueAtTime(280, now);
            osc.frequency.exponentialRampToValueAtTime(540, now + 0.032);
            gain.gain.setValueAtTime(0.055, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + 0.038);
        } else {
            osc.frequency.setValueAtTime(560, now);
            osc.frequency.exponentialRampToValueAtTime(680, now + 0.02);
            gain.gain.setValueAtTime(0.022, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + 0.024);
        }
    }

    function playTinyRustle() {
        const c = getAudioCtx();
        if (!c || !noiseBuffer) return;
        const now = c.currentTime;

        const src = c.createBufferSource();
        src.buffer = noiseBuffer;

        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1700 + (Math.random() * 350), now);
        filter.Q.setValueAtTime(3.2, now);

        const gain = c.createGain();
        gain.gain.setValueAtTime(0.018, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        src.start(now);
        src.stop(now + 0.02);
    }

    Orange.playTinyRustle = playTinyRustle;

    window.addEventListener('pointerdown', () => playClickPop(true), { passive: true });
    window.addEventListener('pointerup', () => playClickPop(false), { passive: true });

    window.toggleOrangeMute = function () {
        isMuted = !isMuted;
        localStorage.setItem('orange_audio_muted', String(isMuted));
        if (!isMuted) playClickPop(true);
        if (typeof window.showCursorSpeech === 'function') {
            window.showCursorSpeech(isMuted ? ': sound effects [M] MUTED' : '; sound effects [M] ON ♪', 1800, isMuted ? ':' : ';');
        }
        return isMuted;
    };

    document.addEventListener('keydown', (e) => {
        const active = document.activeElement;
        const isInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');

        if (isInput) {
            if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') {
                playTinyRustle();
            }
            return;
        }

        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key.toLowerCase() === 'm') {
            window.toggleOrangeMute();
        }
    });
})();

Orange.beforeNavigate = () => {
    Orange.exitAddressBar?.();
    if (Orange.chat && typeof Orange.chat.close === 'function') Orange.chat.close();
    else if (typeof closeInlineChat === 'function') closeInlineChat();
    if (Orange.roam && typeof Orange.roam.resetOnNavigate === 'function') Orange.roam.resetOnNavigate();
    standingEl = null;
    grabState = null;
};

Orange.afterNavigate = () => {
    ensureCursorFace();
    cursor = document.querySelector('.custom-cursor');
    Orange.mountRig?.();
    Orange.refreshCursor?.();
    Orange.updatePageClickReactions?.();
    Orange.upgradeAiChips?.();
    if (typeof ensureResetPill === 'function') ensureResetPill();
    if (Orange.chat && typeof Orange.chat.init === 'function') Orange.chat.init();
};
