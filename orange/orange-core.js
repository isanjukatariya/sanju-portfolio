window.Orange = window.Orange || {};
const Orange = window.Orange;
Orange.state = Object.create(null);

function getActiveAccentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#DC5C2C';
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
let eyeX = 0, eyeY = 0, eyeVelX = 0, eyeVelY = 0;
let scaleX = 1, scaleY = 1, scaleVelX = 0, scaleVelY = 0;
let targetScaleX = 1, targetScaleY = 1;
let magnetTarget = null;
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
let idleTimeout = null;
let moodTimeout = null;
let clickCount = 0;
let shakeScore = 0;
let lastMoveDirX = 0;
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
    eyeX: { enumerable: true, get: () => eyeX },
    eyeY: { enumerable: true, get: () => eyeY },
    eyeVelocityX: { enumerable: true, get: () => eyeVelX, set: value => { eyeVelX = value; } },
    eyeVelocityY: { enumerable: true, get: () => eyeVelY, set: value => { eyeVelY = value; } },
    scaleX: { enumerable: true, get: () => scaleX },
    scaleY: { enumerable: true, get: () => scaleY },
    scaleVelocityX: { enumerable: true, get: () => scaleVelX, set: value => { scaleVelX = value; } },
    scaleVelocityY: { enumerable: true, get: () => scaleVelY, set: value => { scaleVelY = value; } },
    targetScaleX: { enumerable: true, get: () => targetScaleX, set: value => { targetScaleX = value; } },
    targetScaleY: { enumerable: true, get: () => targetScaleY, set: value => { targetScaleY = value; } },
    roaming: { enumerable: true, get: () => false },
    grabbed: { enumerable: true, get: () => false },
    inlineChat: { enumerable: true, get: () => isInlineChatOpen },
    helium: { enumerable: true, get: () => window.isHeliumMode },
    mood: { enumerable: true, writable: true, value: 'normal' }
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
    "click Sanju's name to chat!"
];

const starterNotes = Orange.starterNotes;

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
    cursor.classList.remove('mood-curious', 'mood-happy', 'mood-squint', 'mood-dizzy', 'mood-sleep', 'mood-thinking');
    if (mood) cursor.classList.add(`mood-${mood}`);
    if (duration > 0) {
        moodTimeout = setTimeout(() => {
            if (cursor) cursor.classList.remove(`mood-${mood}`);
        }, duration);
    }
}

function impulseCursorScale(sx, sy) {
    scaleVelX += (sx - scaleX) * 0.65;
    scaleVelY += (sy - scaleY) * 0.65;
}

function showCursorSpeech(msg, duration = 0, mood = 'happy') {
    if (isInlineChatOpen) return;
    ensureCursorFace();
    if (!cursor || !isMouseActive) return;
    const textSpan = cursor.querySelector('.cursor-text-content');
    const shape = cursor.querySelector('.cursor-shape');
    if (!textSpan || !shape) return;

    clearTimeout(reactionTimeout);
    if (mood === ';') setCursorMood('happy');
    else if (mood === ':') setCursorMood('curious');
    else if (mood) setCursorMood(mood);

    const prefix = (mood === 'happy' || mood === ';') ? ';' : ':';
    const formattedMsg = (msg.startsWith(':') || msg.startsWith(';')) ? msg : `${prefix} ${msg}`;
    textSpan.textContent = formattedMsg;

    cursor.classList.remove('cursor-text', 'cursor-link');
    cursor.classList.add('cursor-chat');
    impulseCursorScale(1.2, 0.84);

    const targetWidth = textSpan.offsetWidth + 50;
    shape.style.width = `${targetWidth}px`;
    shape.style.height = '34px';
    textSpan.style.opacity = '1';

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


window.isHeliumMode = false;
window.heliumX = 0;
window.heliumY = 0;

function animate() {
    animationFrameId = null;
    if (document.hidden) return;
    if (cursor) {
        if (window.isHeliumMode) {
            window.heliumY += (36 - window.heliumY) * 0.04;
            window.heliumX += Math.sin(performance.now() * 0.005) * 0.9;
        }
        const pinTarget = typeof Orange.getPinTarget === 'function' ? Orange.getPinTarget() : null;
        let targetX = isInlineChatOpen && pinTarget ? pinTarget.x : (window.isHeliumMode ? window.heliumX : mouseX);
        let targetY = isInlineChatOpen && pinTarget ? pinTarget.y : (window.isHeliumMode ? window.heliumY : mouseY);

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
            targetX += (centerX - mouseX) * 0.18;
            targetY += (centerY - mouseY) * 0.18;
        }

        const stiffness = 0.78;
        const damping = 0.40;
        velX = (velX + (targetX - cursorX) * stiffness) * damping;
        velY = (velY + (targetY - cursorY) * stiffness) * damping;
        cursorX += velX;
        cursorY += velY;

        const targetEyeX = Math.max(-4.2, Math.min(4.2, velX * 0.34));
        const targetEyeY = Math.max(-3.5, Math.min(3.5, velY * 0.34));
        eyeVelX = (eyeVelX + (targetEyeX - eyeX) * 0.22) * 0.72;
        eyeVelY = (eyeVelY + (targetEyeY - eyeY) * 0.22) * 0.72;
        eyeX += eyeVelX;
        eyeY += eyeVelY;

        cursor.style.setProperty('--face-x', `${eyeX.toFixed(2)}px`);
        cursor.style.setProperty('--face-y', `${eyeY.toFixed(2)}px`);

        let velocityStretchX = 0;
        let velocityStretchY = 0;
        let tilt = 0;

        if (!cursor.classList.contains('cursor-click') && !cursor.classList.contains('cursor-text')) {
            velocityStretchX = Math.min(0.24, Math.abs(velX) * 0.012) - Math.min(0.12, Math.abs(velY) * 0.006);
            velocityStretchY = Math.min(0.24, Math.abs(velY) * 0.012) - Math.min(0.12, Math.abs(velX) * 0.006);
            tilt = Math.max(-15, Math.min(15, velX * 0.52));

            if (mouseX < 8 || mouseX > window.innerWidth - 8) {
                velocityStretchX = -0.25;
                velocityStretchY = 0.25;
            }
            if (mouseY < 8 || mouseY > window.innerHeight - 8) {
                velocityStretchY = -0.25;
                velocityStretchX = 0.25;
            }
        }

        scaleVelX = (scaleVelX + ((targetScaleX + velocityStretchX) - scaleX) * 0.28) * 0.65;
        scaleVelY = (scaleVelY + ((targetScaleY + velocityStretchY) - scaleY) * 0.28) * 0.65;
        scaleX += scaleVelX;
        scaleY += scaleVelY;

        cursor.style.setProperty('--scale-x', scaleX.toFixed(3));
        cursor.style.setProperty('--scale-y', scaleY.toFixed(3));
        cursor.style.setProperty('--rotate', `${tilt.toFixed(1)}deg`);

        cursor.style.transform = `translate3d(${cursorX.toFixed(2)}px, ${cursorY.toFixed(2)}px, 0)`;
    }
    animationFrameId = requestAnimationFrame(animate);
}
let animationFrameId = null;
function startAnimateLoop() {
    if (!document.hidden && animationFrameId === null) animationFrameId = requestAnimationFrame(animate);
}
startAnimateLoop();

let aiTypeInterval;


(function() {
    

    function createSpring(initial, stiffness = 0.19, damping = 0.78) {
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
            }
        };
    }

const MOOD_PRESETS = {
        normal:       { lw: 2.5, lh: 4.2, lrot: 0,   ly: 0,    rw: 2.5, rh: 4.2, rrot: 0,   ry: 0,    blush: false, style: '' },
        blink:        { lw: 3.6, lh: 0.8, lrot: 0,   ly: 0.2,  rw: 3.6, rh: 0.8, rrot: 0,   ry: 0.2,  blush: false, style: '' },
        happy:        { lw: 3.8, lh: 3.8, lrot: 45,  ly: 1.0,  rw: 3.8, rh: 3.8, rrot: 45,  ry: 1.0,  blush: true,  style: 'style-arc' },
        excited:      { lw: 4.8, lh: 4.8, lrot: 0,   ly: -0.2, rw: 4.8, rh: 4.8, rrot: 0,   ry: -0.2, blush: true,  style: 'style-star' },
        proud:        { lw: 3.8, lh: 3.8, lrot: 45,  ly: 0.8,  rw: 3.8, rh: 3.8, rrot: 45,  ry: 0.8,  blush: false, style: 'style-arc' },
        love:         { lw: 4.8, lh: 4.8, lrot: 0,   ly: 0,    rw: 4.8, rh: 4.8, rrot: 0,   ry: 0,    blush: true,  style: 'style-heart' },
        shy:          { lw: 2.4, lh: 3.6, lrot: 0,   ly: 0.8,  rw: 2.4, rh: 3.6, rrot: 0,   ry: 0.8,  blush: true,  style: '' },
        embarrassed:  { lw: 2.4, lh: 3.2, lrot: -6,  ly: 1.0,  rw: 2.4, rh: 3.2, rrot: 6,   ry: 1.0,  blush: true,  style: '' },
        sad:          { lw: 2.6, lh: 3.2, lrot: -14, ly: 1.2,  rw: 2.6, rh: 3.2, rrot: 14,  ry: 1.2,  blush: false, style: '' },
        worried:      { lw: 2.8, lh: 3.4, lrot: -16, ly: 0.8,  rw: 2.8, rh: 3.4, rrot: 16,  ry: 0.8,  blush: false, style: '' },
        disappointed: { lw: 3.2, lh: 1.8, lrot: -10, ly: 1.4,  rw: 3.2, rh: 1.8, rrot: 10,  ry: 1.4,  blush: false, style: '' },
        lonely:       { lw: 2.4, lh: 3.4, lrot: -8,  ly: 1.2,  rw: 2.4, rh: 3.4, rrot: 8,   ry: 1.2,  blush: false, style: '' },
        anxious:      { lw: 2.8, lh: 3.8, lrot: -12, ly: 0.4,  rw: 2.8, rh: 3.8, rrot: 12,  ry: 0.4,  blush: false, style: 'style-hollow' },
        scared:       { lw: 2.2, lh: 4.6, lrot: 0,   ly: -0.4, rw: 2.2, rh: 4.6, rrot: 0,   ry: -0.4, blush: false, style: 'style-hollow' },
        surprised:    { lw: 2.8, lh: 5.4, lrot: 0,   ly: -0.6, rw: 2.8, rh: 5.4, rrot: 0,   ry: -0.6, blush: false, style: '' },
        shock:        { lw: 4.4, lh: 4.6, lrot: 0,   ly: -0.4, rw: 4.4, rh: 4.6, rrot: 0,   ry: -0.4, blush: false, style: 'style-hollow' },
        confused:     { lw: 2.6, lh: 3.0, lrot: -6,  ly: 0.6,  rw: 2.6, rh: 4.8, rrot: 8,   ry: -0.8, blush: false, style: '' },
        curious:      { lw: 4.8, lh: 4.8, lrot: 0,   ly: -0.2, rw: 4.8, rh: 4.8, rrot: 0,   ry: -0.2, blush: false, style: 'style-star' },
        skeptical:    { lw: 3.5, lh: 1.5, lrot: 8,   ly: 0.4,  rw: 3.4, rh: 4.8, rrot: -4,  ry: -0.6, blush: false, style: '' },
        thinking:     { lw: 3.0, lh: 2.2, lrot: 0,   ly: -1.3, rw: 3.0, rh: 2.2, rrot: 0,   ry: -1.3, blush: false, style: '' },
        focus:        { lw: 4.0, lh: 2.0, lrot: 8,   ly: 0.2,  rw: 4.0, rh: 2.0, rrot: -8,  ry: 0.2,  blush: false, style: '' },
        cool:         { lw: 5.2, lh: 2.2, lrot: 0,   ly: -0.2, rw: 5.2, rh: 2.2, rrot: 0,   ry: -0.2, blush: false, style: '' },
        mischievous:  { lw: 4.0, lh: 3.0, lrot: 22,  ly: 0.4,  rw: 4.0, rh: 3.0, rrot: -22, ry: 0.4,  blush: false, style: 'style-angry' },
        angry:        { lw: 4.4, lh: 3.2, lrot: 18,  ly: 0.3,  rw: 4.4, rh: 3.2, rrot: -18, ry: 0.3,  blush: false, style: 'style-angry' },
        annoyed:      { lw: 3.8, lh: 1.4, lrot: 0,   ly: 0.4,  rw: 3.8, rh: 1.4, rrot: 0,   ry: 0.4,  blush: false, style: '' },
        tired:        { lw: 3.6, lh: 1.2, lrot: -6,  ly: 1.0,  rw: 3.6, rh: 1.2, rrot: 6,   ry: 1.0,  blush: false, style: '' },
        bored:        { lw: 3.6, lh: 1.3, lrot: 0,   ly: 0.6,  rw: 3.6, rh: 1.3, rrot: 0,   ry: 0.6,  blush: false, style: '' },
        sick:         { lw: 2.6, lh: 2.4, lrot: -12, ly: 1.0,  rw: 2.6, rh: 2.4, rrot: 12,  ry: 1.0,  blush: true,  style: '' },
        wink:         { lw: 3.8, lh: 1.2, lrot: 8,   ly: 0.3,  rw: 2.8, rh: 4.5, rrot: 0,   ry: -0.3, blush: true,  style: '' },
        squish:       { lw: 3.6, lh: 3.6, lrot: 45,  ly: 0.2,  rw: 3.6, rh: 3.6, rrot: -45, ry: 0.2,  blush: false, style: 'style-squish' },
        dizzy:        { lw: 4.0, lh: 1.4, lrot: 38,  ly: -0.4, rw: 4.0, rh: 1.4, rrot: -38, ry: 0.4,  blush: false, style: '' },
        sleep:        { lw: 3.6, lh: 1.0, lrot: 0,   ly: 0.8,  rw: 3.6, rh: 1.0, rrot: 0,   ry: 0.8,  blush: false, style: '' },
        starstruck: { lw: 4.8, lh: 4.8, lrot: 0,   ly: -0.2, rw: 4.8, rh: 4.8, rrot: 0,   ry: -0.2, blush: true,  style: 'style-star' },
deadpan:    { lw: 4.2, lh: 4.2, lrot: 0,   ly: 0,    rw: 4.2, rh: 4.2, rrot: 0,   ry: 0,    blush: false, style: 'style-dead' },
shades:     { lw: 5.4, lh: 2.6, lrot: 0,   ly: -0.3, rw: 5.4, rh: 2.6, rrot: 0,   ry: -0.3, blush: false, style: 'style-sunglass' },
sideeye:    { lw: 3.4, lh: 1.8, lrot: 0,   ly: 0.2,  rw: 3.4, rh: 1.8, rrot: 0,   ry: 0.2,  blush: false, style: '' },
giggle:     { lw: 3.6, lh: 3.6, lrot: 45,  ly: 0.6,  rw: 3.6, rh: 3.6, rrot: 45,  ry: 0.6,  blush: true,  style: 'style-arc' },
pleading:   { lw: 4.4, lh: 4.8, lrot: -8,  ly: 0.4,  rw: 4.4, rh: 4.8, rrot: 8,   ry: 0.4,  blush: true,  style: 'style-hollow' },
smug:       { lw: 3.8, lh: 1.4, lrot: 10,  ly: 0.4,  rw: 3.6, rh: 3.2, rrot: -6,  ry: -0.2, blush: false, style: '' },
panicked:   { lw: 2.0, lh: 2.0, lrot: 0,   ly: -0.6, rw: 2.0, rh: 2.0, rrot: 0,   ry: -0.6, blush: false, style: 'style-hollow' },
zen:        { lw: 3.8, lh: 3.8, lrot: -135,ly: -0.4, rw: 3.8, rh: 3.8, rrot: -135,ry: -0.4, blush: true,  style: 'style-arc' },
hyped:      { lw: 4.6, lh: 3.8, lrot: 45,  ly: 0.2,  rw: 4.6, rh: 3.8, rrot: -45, ry: 0.2,  blush: true,  style: 'style-squish' },
    };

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
                    <div class="orange-eye-wrap">
                        <div class="orange-eye left" id="orangeEyeL"></div>
                        <div class="orange-eye right" id="orangeEyeR"></div>
                    </div>
                    <div class="orange-cheek left"></div>
                    <div class="orange-cheek right"></div>
                    <div class="orange-emote" id="orangeEmote"></div>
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

        const sScaleX = createSpring(1, 0.20, 0.78);
        const sScaleY = createSpring(1, 0.20, 0.78);
        const sRot    = createSpring(0, 0.16, 0.80);
        const sBobY   = createSpring(0, 0.15, 0.82);

        const sLookX  = createSpring(0, 0.22, 0.78);
        const sLookY  = createSpring(0, 0.22, 0.78);
        const sLookXR = createSpring(0, 0.18, 0.78);
        const sLookYR = createSpring(0, 0.18, 0.78);

        const sLW   = createSpring(2.5, 0.24, 0.76);
        const sLH   = createSpring(4.2, 0.24, 0.76);
        const sLRot = createSpring(0,   0.22, 0.78);
        const sLY   = createSpring(0,   0.22, 0.78);

        const sRW   = createSpring(2.5, 0.24, 0.76);
        const sRH   = createSpring(4.2, 0.24, 0.76);
        const sRRot = createSpring(0,   0.22, 0.78);
        const sRY   = createSpring(0,   0.22, 0.78);

        let mood = 'normal';
        let activeStyle = '';
        let moodTimer = null;
        let idleTimer = null;
        let emoteTimer = null;
        let prevX = window.innerWidth / 2;
        let prevY = window.innerHeight / 2;
        let prevScrollY = window.scrollY;
        let dirChanges = 0;
        let lastDirX = 0;
        let petDecayTimer = null;
        let rapidClicks = 0;
        let clickResetTimer = null;
        let backspaceCount = 0;
        let lastObservedText = '';
        let settleTimer = null;
        let isPeekingEdge = false;
        let t = 0;

        function showEmote() {}

        function applyPreset(name) {
            const rig = document.getElementById('orangeRig');
            const cursorEl = document.querySelector('.custom-cursor');
            const p = MOOD_PRESETS[name] || MOOD_PRESETS.normal;
            sLW.target = p.lw;
            sLH.target = p.lh;
            sLRot.target = p.lrot;
            sLY.target = p.ly;
            sRW.target = p.rw;
            sRH.target = p.rh;
            sRRot.target = p.rrot;
            sRY.target = p.ry;
            activeStyle = p.style || '';
            if (rig) {
                rig.className = `orange-rig ${activeStyle} ${p.blush ? 'show-blush' : ''}`.trim();
            }
            if (cursorEl) {
                cursorEl.classList.toggle('is-angry', name === 'angry');
            }
        }

        function setMood(newMood, duration = 0, emoteChar = '') {
            const mapped = newMood === 'squint' ? 'squish' : (newMood || 'normal');
            mood = mapped;
            Orange.state.mood = mapped;
            applyPreset(mapped);
            if (emoteChar) showEmote(emoteChar, duration || 1100);
            clearTimeout(moodTimer);
            if (duration > 0) {
                moodTimer = setTimeout(() => {
                    if (mood === mapped) setMood('normal');
                }, duration);
            }
        }

        window.setOrangeExpression = setMood;
        const origSetCursorMood = window.setCursorMood;
        window.setCursorMood = function(m, dur = 0) {
            if (typeof origSetCursorMood === 'function') origSetCursorMood(m, dur);
            if (mood === 'angry') return;
            setMood(m || 'normal', dur);
        };
        
        function detectMoodFromChat(text) {
            const t = (text || '').toLowerCase();
            if (/\b(angry|mad|hate|stupid|ugly|dumb|shut up|wtf)\b/.test(t)) return { m: 'angry', e: '💢' };
            if (/\b(love|heart|adore|hire|gorgeous|favorite|marry)\b/.test(t)) return { m: 'love', e: '♥' };
            if (/\b(excited|amazing|awesome|incredible|fire|hype|woah|wow)\b/.test(t)) return { m: 'excited', e: '✦' };
            if (/\b(cool|3d|blender|webgl|shader|sick|dope|vibe)\b/.test(t)) return { m: 'cool', e: '✦' };
            if (/\b(secret|easter egg|hack|sneaky|trick|mischievous)\b/.test(t)) return { m: 'mischievous', e: '✦' };
            if (/\b(shy|blush|cute|thank|thanks|sweet|kind)\b/.test(t)) return { m: 'shy', e: '///' };
            if (/\b(oops|mistake|embarrassed|awkward|my bad)\b/.test(t)) return { m: 'embarrassed', e: '///' };
            if (/\b(sad|cry|sorry|miss|heartbroken|depressed)\b/.test(t)) return { m: 'sad', e: '💧' };
            if (/\b(lonely|alone|nobody|bye|leaving)\b/.test(t)) return { m: 'lonely', e: '💔' };
            if (/\b(anxious|nervous|stressed|panic|deadline|rushing)\b/.test(t)) return { m: 'anxious', e: '💦' };
            if (/\b(scared|fear|ghost|spooky|danger|help)\b/.test(t)) return { m: 'scared', e: '!!' };
            if (/\b(worried|concern|problem|bug|error|broken|fail)\b/.test(t)) return { m: 'worried', e: '..' };
            if (/\b(annoyed|ugh|stuck|lag|slow|clunky)\b/.test(t)) return { m: 'annoyed', e: '🌀' };
            if (/\b(bored|boring|meh|whatever|nothing)\b/.test(t)) return { m: 'bored', e: '...' };
            if (/\b(tired|exhausted|burnout|yawn|long day)\b/.test(t)) return { m: 'tired', e: 'zZ' };
            if (/\b(sleep|sleepy|night|bed|rest|zzz)\b/.test(t)) return { m: 'sleep', e: 'zZz' };
            if (/\b(ill|fever|headache|cold|flu)\b/.test(t)) return { m: 'sick', e: '🌡️' };
            if (/\b(proud|won|built|shipped|accomplished|best)\b/.test(t)) return { m: 'proud', e: '✦' };
            if (/\b(shocked|omg|no way|unbelievable|wtf|!)\b/.test(t)) return { m: 'surprised', e: '!' };
            if (/\b(confused|huh|idk|what|why|how|\?)\b/.test(t)) return { m: 'confused', e: '?' };
            if (/\b(hi|hello|hey|happy|good|great|nice|coffee)\b/.test(t)) return { m: 'happy', e: '✦' };
            return null;
        }

        function triggerBlink(doubleBlink = false) {
            if (mood === 'sleep' || mood === 'thinking' || mood === 'angry') return;
            const savedMood = mood;
            applyPreset('blink');
            setTimeout(() => {
                applyPreset(savedMood);
                if (doubleBlink) {
                    setTimeout(() => {
                        applyPreset('blink');
                        setTimeout(() => applyPreset(savedMood), 90);
                    }, 100);
                }
            }, 90);
        }

        setInterval(() => {
            if (mood !== 'normal' || !hasStartedMoving || !isMouseActive) return;
            const r = Math.random();
            if (r < 0.64) {
                triggerBlink(Math.random() < 0.35);
            } else if (r < 0.82) {
                const dartX = (Math.random() - 0.5) * 4.2;
                const dartY = (Math.random() - 0.5) * 2.8;
                sLookX.target = dartX;
                sLookXR.target = dartX;
                sLookY.target = dartY;
                sLookYR.target = dartY;
                setTimeout(() => {
                    sLookX.target = 0;
                    sLookXR.target = 0;
                    sLookY.target = 0;
                    sLookYR.target = 0;
                }, 520);
            } else if (r < 0.92) {
                setMood('wink', 480, '✦');
                sRot.impulse(4);
            } else {
                setMood('skeptical', 700);
                sRot.target = -5;
                setTimeout(() => { sRot.target = 0; }, 700);
            }
        }, 2800);

        document.addEventListener('mouseleave', () => {
            targetScaleX = 1;
            targetScaleY = 1;
            scaleX = 1;
            scaleY = 1;
            scaleVelX = 0;
            scaleVelY = 0;
            setMood('sleep', 0, 'zZz');
        });

        document.addEventListener('selectionchange', () => {
            const sel = window.getSelection();
            const selectedText = sel ? sel.toString().trim() : '';
            if (selectedText.length > 2 && mood !== 'angry' && mood !== 'thinking') {
                setMood('focus', 1100);
                const sweep = ((selectedText.length % 12) / 12) * 4.4 - 2.2;
                sLookX.target = sweep;
                sLookXR.target = sweep;
            }
        });

        window.addEventListener('mousemove', (e) => {
            const dx = e.clientX - prevX;
            const dy = e.clientY - prevY;
            prevX = e.clientX;
            prevY = e.clientY;
            const speed = Math.hypot(dx, dy);

            if (mood === 'sleep') {
                setMood('happy', 900, '✦');
                sScaleX.impulse(0.20);
                sScaleY.impulse(-0.16);
            }

            const lx = Math.max(-3.0, Math.min(3.0, dx * 0.20));
            const ly = Math.max(-2.6, Math.min(2.6, dy * 0.20));
            sLookX.target = lx;
            sLookY.target = ly;
            sLookXR.target = lx;
            sLookYR.target = ly;

            const pad = 12;
            const nearEdge = e.clientX <= pad || e.clientX >= window.innerWidth - pad || e.clientY <= pad || e.clientY >= window.innerHeight - pad;
            if (nearEdge) {
                if (!isPeekingEdge && mood === 'normal') {
                    isPeekingEdge = true;
                    setMood('curious', 0);
                }
            } else if (isPeekingEdge) {
                isPeekingEdge = false;
                if (mood === 'curious') setMood('normal');
            }

            const curDirX = Math.sign(dx);
        if (curDirX !== 0 && curDirX !== lastDirX && speed > 3 && speed < 42) {
            dirChanges++;
            lastDirX = curDirX;
            clearTimeout(petDecayTimer);
            petDecayTimer = setTimeout(() => { dirChanges = 0; window.pettingScore = 0; }, 900);

            if (dirChanges >= 4 && mood !== 'angry' && !window.isHeliumMode) {
                dirChanges = 0;
                window.pettingScore = (window.pettingScore || 0) + 1;

                if (window.pettingScore === 1) {
                    setMood('love', 1600, '♥');
                    showCursorSpeech('; purr... that feels nice!', 1500, ';');
                    sScaleX.impulse(0.22); sScaleY.impulse(0.22);
                } else if (window.pettingScore === 2) {
                    setMood('happy', 1600, '✦');
                    showCursorSpeech('; hehe, I feel light...', 1500, ';');
                    sScaleX.impulse(0.35); sScaleY.impulse(0.35);
                    sBobY.impulse(-2.5);
                } else if (window.pettingScore >= 3) {
                    window.isHeliumMode = true;
                    window.heliumX = cursorX || mouseX;
                    window.heliumY = cursorY || mouseY;
                    window.pettingScore = 0;
                    document.body.style.setProperty('cursor', 'crosshair', 'important');
                    document.documentElement.style.setProperty('cursor', 'crosshair', 'important');
                    setMood('surprised', 999999, '!');
                    showCursorSpeech('; woaaah! click to pop me!', 4000, '!');
                }
            }
        }

            if (speed > 125 && mood !== 'thinking' && mood !== 'speaking' && mood !== 'angry') {
                setMood('dizzy', 950, '~');
                sRot.impulse(dx > 0 ? 12 : -12);
            }

            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                if (mood === 'normal' && hasStartedMoving && isMouseActive && !isInlineChatOpen) {
                    setMood('sleep', 0, 'zZz');
                }
            }, 7000);
        });

        window.addEventListener('scroll', () => {
            const sy = window.scrollY;
            const sDelta = sy - prevScrollY;
            prevScrollY = sy;
            if (Math.abs(sDelta) > 18 && mood === 'normal' && hasStartedMoving) {
                setMood('squish', 220);
                sScaleY.impulse(Math.min(0.22, Math.abs(sDelta) * 0.0035));
                sScaleX.impulse(-Math.min(0.14, Math.abs(sDelta) * 0.0025));
                sLookY.target = Math.max(-2.6, Math.min(2.6, sDelta * 0.08));
                sLookYR.target = sLookY.target;
            }
        }, { passive: true });

        window.addEventListener('mousedown', (e) => {
            const isInteractive = e.target.closest('a, button, input, textarea, select, canvas, .frame-31, .orange-ai-wrapper, .project-card, .note-composer-box, .lost-card');
            if (!isInteractive) {
                rapidClicks++;
                clearTimeout(clickResetTimer);
                clickResetTimer = setTimeout(() => { rapidClicks = 0; }, 900);

                if (rapidClicks >= 4) {
                    rapidClicks = 0;
                    setMood('angry', 2200, '//');
                    sScaleX.impulse(0.36);
                    sScaleY.impulse(0.36);
                    showCursorSpeech(': HEY! Stop poking me!!', 2000, 'angry');
                    return;
                }
            }

            sScaleX.impulse(0.28);
            sScaleY.impulse(-0.22);
            if (mood !== 'thinking' && mood !== 'speaking' && mood !== 'angry') {
                setMood('squish', 220);
            }
        });

        window.addEventListener('dblclick', (e) => {
            if (mood === 'angry' || e.target.closest('a, button, input, textarea')) return;
            setMood('love', 1100, '✦');
            sRot.val = 0;
            sRot.impulse(52);
            sBobY.impulse(-4.5);
            impulseCursorScale(1.22, 0.80);
            showCursorSpeech('; 360 kickflip!!', 1400, ';');
        });

        window.addEventListener('keydown', (e) => {
            const active = document.activeElement;
            const tag = active ? active.tagName.toLowerCase() : '';

            if (e.key === 'Backspace') {
                backspaceCount++;
                setTimeout(() => { backspaceCount = Math.max(0, backspaceCount - 1); }, 1200);
                if (backspaceCount >= 5) {
                    backspaceCount = 0;
                    setMood('angry', 1800, '//');
                    showCursorSpeech(': aggressive deleting!!', 1600, 'angry');
                    return;
                }
            }

            if (tag === 'input' || tag === 'textarea') {
                const val = (active.value || '').toLowerCase();
                const chatMood = detectMoodFromChat(val);
                if (chatMood) {
                    setMood(chatMood.m, 2200, chatMood.e);
                } else if (mood !== 'angry') {
                    setMood('focus', 850);
                }
                sBobY.impulse(-1.2);
                const sweep = ((active.value?.length || 0) % 18) / 18 * 4.6 - 2.3;
                sLookX.target = sweep;
                sLookXR.target = sweep;
            } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
                const key = e.key.toLowerCase();
                if (key === 'c') {
                    copySanjuEmail();
                }
            }
        });

        document.addEventListener('mouseover', (e) => {
            if (mood === 'thinking' || mood === 'speaking' || mood === 'angry') return;
            if (e.target.closest('.project-card, .cs-image, .cs-deck-wrapper')) {
                setMood('curious', 0, '✦');
                sRot.target = -6;
            } else if (e.target.closest('a, button, .nav-tab, .ai-chip, #openComposerBtn')) {
                setMood('happy');
                sScaleY.impulse(0.16);
                sScaleX.impulse(-0.10);
            } else if (e.target.closest('input, textarea')) {
                setMood('focus');
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (mood === 'thinking' || mood === 'speaking' || mood === 'angry') return;
            if (e.target.closest('a, button, .project-card, .cs-image, .cs-deck-wrapper, .nav-tab, .ai-chip, #openComposerBtn, input, textarea')) {
                setMood('normal');
                sRot.target = 0;
            }
        });

           let cachedRig = mountRig();
        let cachedEyeL = document.getElementById('orangeEyeL');
        let cachedEyeR = document.getElementById('orangeEyeR');
        let cachedCursor = document.querySelector('.custom-cursor');
        let cachedAiOut = document.querySelector('.ai-output');
        let cachedInlineReply = document.querySelector('.inline-chat-reply');
        let wasDocked = null;
        let lastRigTransform = null;
        let lastEyeLTransform = null;
        let lastEyeRTransform = null;
        let tickFrameId = null;

        function refreshCachedNodes() {
            cachedRig = mountRig();
            cachedEyeL = document.getElementById('orangeEyeL');
            cachedEyeR = document.getElementById('orangeEyeR');
            cachedCursor = document.querySelector('.custom-cursor');
            cachedAiOut = document.querySelector('.ai-output');
            cachedInlineReply = document.querySelector('.inline-chat-reply');
            lastRigTransform = null;
            lastEyeLTransform = null;
            lastEyeRTransform = null;
            if (cachedCursor) {
                cachedCursor.style.setProperty('--face-x', '0px');
                cachedCursor.style.setProperty('--face-y', '0px');
                cachedCursor.style.setProperty('--scale-x', '1');
                cachedCursor.style.setProperty('--scale-y', '1');
                cachedCursor.style.setProperty('--rotate', '0deg');
            }
        }
        Orange.refreshCursor = refreshCachedNodes;
        refreshCachedNodes();
        window.addEventListener('popstate', () => setTimeout(refreshCachedNodes, 60));
        document.addEventListener('click', () => setTimeout(refreshCachedNodes, 120));
        document.addEventListener('orange-chat-mounted', refreshCachedNodes);

        function tick() {
            tickFrameId = null;
            if (document.hidden) return;
            t += 0.075;
            const activeAiOutput = isInlineChatOpen ? cachedInlineReply : cachedAiOut;

            const isDocked = !isInlineChatOpen && (!hasStartedMoving || !isMouseActive);
            const isChatting = cachedCursor && cachedCursor.classList.contains('cursor-chat');

            if (cachedCursor && isDocked !== wasDocked) {
                wasDocked = isDocked;
                cachedCursor.classList.toggle('is-docked', isDocked);
            }

            if (activeAiOutput) {
                const txt = activeAiOutput.textContent;
                if (txt !== lastObservedText) {
                    lastObservedText = txt;
                    const trimmed = txt.trim();
                    if (trimmed.includes('thinking...')) {
                        setMood('thinking', 0, '...');
                    } else if (trimmed.length > 0 && mood !== 'angry') {
                        mood = 'speaking';
                        applyPreset('normal');
                        sScaleY.impulse((Math.random() * 0.20) - 0.07);
                        sScaleX.impulse((Math.random() * 0.14) - 0.07);
                        sLH.target = 1.8 + Math.random() * 2.6;
                        sRH.target = 1.8 + Math.random() * 2.6;
                        clearTimeout(settleTimer);
                     settleTimer = setTimeout(() => {
                         const replyReaction = detectMoodFromChat(trimmed);
                         if (replyReaction) {
                             setMood(replyReaction.m, 2800, replyReaction.e);
                         } else {
                             setMood(trimmed.startsWith(':') ? 'focus' : 'happy', 2200, '✦');
                         }
                     }, 140);
                    }
                }
            }

            if (isDocked) {
                sScaleX.target = 1; sScaleY.target = 1;
                sScaleX.val = 1; sScaleY.val = 1;
                sScaleX.vel = 0; sScaleY.vel = 0;
                sRot.target = 0; sRot.val = 0; sRot.vel = 0;
                sBobY.target = 0; sBobY.val = 0; sBobY.vel = 0;
                sLookX.target = 0; sLookY.target = 0;
                sLookXR.target = 0; sLookYR.target = 0;

                if (hasStartedMoving && mood !== 'sleep') {
                    setMood('sleep', 0, 'zZz');
                }
            } else {
                const stretchX = Math.min(0.18, Math.abs(velX) * 0.008) - Math.min(0.10, Math.abs(velY) * 0.004);
                const stretchY = Math.min(0.18, Math.abs(velY) * 0.008) - Math.min(0.10, Math.abs(velX) * 0.004);
                sScaleX.target += ((1 + stretchX) - sScaleX.target) * 0.28;
                sScaleY.target += ((1 + stretchY) - sScaleY.target) * 0.28;

                if (mood === 'normal') {
                    sRot.target = Math.max(-12, Math.min(12, velX * 0.35));
                }
                sLookX.target *= 0.86;
                sLookY.target *= 0.86;
                sLookXR.target *= 0.86;
                sLookYR.target *= 0.86;

                if (mood === 'thinking') {
                    const scan = Math.sin(t * 2.6) * 2.8;
                    sLookX.target = scan; sLookXR.target = scan;
                    sLookY.target = -1.0; sLookYR.target = -1.0;
                    sBobY.target = isChatting ? 0 : Math.sin(t * 3.0) * -1.6;
                } else if (mood === 'angry') {
                    sBobY.target = isChatting ? 0 : Math.sin(t * 14) * 0.9;
                    sRot.target = Math.cos(t * 16) * 4.5;
                    sScaleX.target = 1.08; sScaleY.target = 0.94;
                } else if (mood === 'sleep') {
                    sBobY.target = isChatting ? 0 : Math.sin(t * 0.5) * 0.8;
                    sScaleX.target = 1; sScaleY.target = 1;
                    } else if (mood === 'giggle') {
    sBobY.target = Math.abs(Math.sin(t * 9)) * -2.2;
} else if (mood === 'sideeye') {
    sLookX.target = 2.8; sLookXR.target = 2.8;
                } else {
                    sBobY.target = isChatting ? 0 : Math.sin(t * 1.1) * -0.55;
                }
                
            }

            const sx = sScaleX.step();
            const sy = sScaleY.step();
            const rt = sRot.step();
            const by = sBobY.step();

            const lx = sLookX.step();
            const ly = sLookY.step();
            const rx = sLookXR.step();
            const ry = sLookYR.step();

            const lw = Math.max(1, sLW.step());
            const lh = Math.max(0.8, sLH.step());
            const lrot = sLRot.step();
            const lOffsetY = sLY.step();

            const rw = Math.max(1, sRW.step());
            const rh = Math.max(0.8, sRH.step());
            const rrot = sRRot.step();
            const rOffsetY = sRY.step();

            if (cachedRig) {
                const transform = `translate3d(0, ${by.toFixed(2)}px, 0) rotate(${rt.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
                if (transform !== lastRigTransform) {
                    cachedRig.style.transform = transform;
                    lastRigTransform = transform;
                }
            }

            if (cachedEyeL && cachedEyeR) {
                const lwStr = `${lw.toFixed(1)}px`;
                const lhStr = `${lh.toFixed(1)}px`;
                const rwStr = `${rw.toFixed(1)}px`;
                const rhStr = `${rh.toFixed(1)}px`;

                if (cachedEyeL.style.width !== lwStr) cachedEyeL.style.width = lwStr;
                if (cachedEyeL.style.height !== lhStr) cachedEyeL.style.height = lhStr;
                if (cachedEyeR.style.width !== rwStr) cachedEyeR.style.width = rwStr;
                if (cachedEyeR.style.height !== rhStr) cachedEyeR.style.height = rhStr;

                const eyeLTransform = `translate3d(${lx.toFixed(1)}px, ${(ly + lOffsetY).toFixed(1)}px, 0) rotate(${lrot.toFixed(1)}deg)`;
                const eyeRTransform = `translate3d(${rx.toFixed(1)}px, ${(ry + rOffsetY).toFixed(1)}px, 0) rotate(${rrot.toFixed(1)}deg)`;
                if (eyeLTransform !== lastEyeLTransform) {
                    cachedEyeL.style.transform = eyeLTransform;
                    lastEyeLTransform = eyeLTransform;
                }
                if (eyeRTransform !== lastEyeRTransform) {
                    cachedEyeR.style.transform = eyeRTransform;
                    lastEyeRTransform = eyeRTransform;
                }
            }

            tickFrameId = requestAnimationFrame(tick);
        }

        function startTickLoop() {
            if (!document.hidden && tickFrameId === null) tickFrameId = requestAnimationFrame(tick);
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                startAnimateLoop();
                startTickLoop();
            }
        });
        startTickLoop();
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
        if (ua.includes('mac')) return "; fellow Mac user! press [C] to copy email";
        if (ua.includes('linux')) return ": Linux user spotted! wiggle your mouse to pet Orange";
        return "; press / to chat or [C] to copy email";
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
        if (typeof clickReactions === 'undefined' || !Array.isArray(clickReactions)) return;
        const path = window.location.pathname.toLowerCase();
        const hwLine = getHardwareFlavor();
        let pool = [];

        if (path.includes('velo') || path.includes('workmate') || path.includes('esummit')) {
            pool = [
                ": click any screen to inspect full-res!",
                ": press / to ask me about this case study",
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
                "; wiggle your mouse to pet me!",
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
        window.showCursorSpeech = function(msg, duration = 0, mood = 'happy') {
            if (typeof msg === 'string' && msg.includes('zzz... press / to wake me up')) {
                return;
            }
            if (typeof msg === 'string' && msg.includes("hi! i'm Sanju's AI companion")) {
                const personalMsg = buildPersonalGreeting();
                const isLove = personalMsg.includes('♥');
                if (isLove && typeof window.setOrangeExpression === 'function') {
                    window.setOrangeExpression('love', 2000, '♥');
                }
                return origShowSpeech(personalMsg, 2800, isLove ? ';' : mood);
            }
            return origShowSpeech(msg, duration, mood);
        };
    }

    function copySanjuEmail() {
        const email = 'isanjukatariya@gmail.com';
        navigator.clipboard.writeText(email).then(() => {
            if (typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression('love', 1600, '✦');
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
        });
    }

    document.addEventListener('click', (e) => {
        if (e.target.closest('.resume-link')) {
            sessionStorage.setItem('orange_viewing_resume', 'true');
        }
        setTimeout(() => {
            updatePageClickReactions();
        }, 140);
    });

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && sessionStorage.getItem('orange_viewing_resume') === 'true') {
            sessionStorage.removeItem('orange_viewing_resume');
            setTimeout(() => {
                if (typeof window.setOrangeExpression === 'function') {
                    window.setOrangeExpression('wink', 1600, '✦');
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

    window.addEventListener('popstate', () => {
        setTimeout(() => {
            updatePageClickReactions();
        }, 100);
    });
})();








(function initAddressBarStage() {
    let isInUrlBar = false;
    let urlScrollTimer = null;
    let lastUrlUpdate = 0;
    let baseTitle = document.title;

    function isProjectPage() {
        const p = window.location.pathname.toLowerCase();
        return p.includes('velo') || p.includes('workmate') || p.includes('esummit');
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
        if (now - lastUrlUpdate < 65) return;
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

    document.addEventListener('click', () => {
        setTimeout(() => {
            if (!isProjectPage() && isInUrlBar) exitAddressBar();
        }, 150);
    });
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
                // Force hardware minimum latency buffer
                ctx = new AudioCtx({ latencyHint: 'interactive' });
                const bufSize = Math.floor(ctx.sampleRate * 0.18);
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

    // Unlock & pre-warm audio hardware immediately on first interaction
    ['pointerdown', 'pointermove', 'keydown'].forEach(evt => {
        window.addEventListener(evt, () => getAudioCtx(), { once: true, passive: true });
    });

    // 2. Instant 0ms Tactile Click Pop (pointerdown fires faster than mousedown)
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

    // 3. Instant 0ms Paper Rustle for keystrokes & AI output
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

   

    window.addEventListener('pointerdown', () => playClickPop(true), { passive: true });
    window.addEventListener('pointerup', () => playClickPop(false), { passive: true });

    window.toggleOrangeMute = function() {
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
            playTinyRustle();
            return;
        }

        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key.toLowerCase() === 'm') {
            window.toggleOrangeMute();
        }
    });

    const observedAiOutputs = new WeakSet();
    const aiOutputLengths = new WeakMap();
    const aiSoundObserver = new MutationObserver((records) => {
        records.forEach((record) => {
            const node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
            const out = node && node.closest('.ai-output, .inline-chat-reply');
            if (!out) return;
            const len = (out.textContent || '').length;
            const previousLen = aiOutputLengths.get(out) || 0;
            if (len > previousLen && len % 3 === 0) playTinyRustle();
            aiOutputLengths.set(out, len);
        });
    });

    function observeAiOutputs() {
        document.querySelectorAll('.ai-output, .inline-chat-reply').forEach((out) => {
            if (observedAiOutputs.has(out)) return;
            observedAiOutputs.add(out);
            aiSoundObserver.observe(out, { childList: true, subtree: true, characterData: true });
        });
    }

    setTimeout(() => {
        observeAiOutputs();
    }, 1000);
    document.addEventListener('orange-chat-mounted', observeAiOutputs);
})();

Orange.beforeNavigate = () => {
    if (Orange.chat && typeof Orange.chat.close === 'function') Orange.chat.close();
    else closeInlineChat();
    if (Orange.roam && typeof Orange.roam.resetOnNavigate === 'function') Orange.roam.resetOnNavigate();
};

Orange.afterNavigate = () => {
    ensureCursorFace();
    cursor = document.querySelector('.custom-cursor');
    Orange.mountRig?.();
    Orange.refreshCursor?.();
    if (typeof ensureResetPill === 'function') ensureResetPill();
    if (Orange.chat && typeof Orange.chat.init === 'function') Orange.chat.init();
};



window.addEventListener('pointerdown', (e) => {
    if (!window.isHeliumMode) return;

    const cursorEl = document.querySelector('.custom-cursor');
    let ox = window.heliumX;
    let oy = window.heliumY;

    if (cursorEl) {
        const rect = cursorEl.getBoundingClientRect();
        if (rect.width > 0) {
            ox = rect.left + rect.width / 2;
            oy = rect.top + rect.height / 2;
        }
    }

    const dist = Math.hypot(e.clientX - ox, e.clientY - oy);

    if (dist < 140 || e.clientY < 120) {
        e.stopPropagation();
        window.isHeliumMode = false;
        window.pettingScore = 0;
        document.body.style.removeProperty('cursor');
        document.documentElement.style.removeProperty('cursor');

        if (typeof window.setOrangeExpression === 'function') {
            window.setOrangeExpression('dizzy', 2500, '@');
        }
        if (typeof window.showCursorSpeech === 'function') {
            window.showCursorSpeech('; POP! oof, my head.', 2200, '@');
        }
    }
}, true);

