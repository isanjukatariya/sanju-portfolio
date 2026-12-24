let cachedRoamPlatforms = [];
let roamPlatformsDirty = true;
let roamSpeed = 0.85;
let lastShakeTime = 0;

function markRoamPlatformsDirty() {
    roamPlatformsDirty = true;
}

function isMobileOrTouch() {
    if (typeof isTouchOrMobileCursor === 'function') return isTouchOrMobileCursor();
    return window.innerWidth <= 768 || window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

window.addEventListener('scroll', markRoamPlatformsDirty, { passive: true });
window.addEventListener('resize', markRoamPlatformsDirty, { passive: true });

function getHomePosition() {
    const homeSquare = document.querySelector('.orange-square');
    if (homeSquare) {
        const rect = homeSquare.getBoundingClientRect();
        return { x: rect.left + (rect.width / 2), y: rect.top + (rect.height / 2) };
    }
    return { x: 0, y: 0 };
}

function updateNameColor(isDetached) {
    const nameText = document.querySelector('.name');
    if (nameText) {
        if (isDetached) nameText.classList.add('brand-active');
        else nameText.classList.remove('brand-active');
    }
}

function lockCursorToHome() {
    if (hasStartedMoving || isMobileOrTouch()) return;
    const homePos = getHomePosition();
    cursorX = homePos.x;
    cursorY = homePos.y;
    if (cursor) cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    updateNameColor(false);
}

if (!hasStartedMoving) {
    lockCursorToHome();
    setTimeout(lockCursorToHome, 100);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(lockCursorToHome).catch(() => {});
    }
}

function canOrangeRoam() {
    const active = document.activeElement;
    const activeTag = active ? active.tagName.toLowerCase() : '';
    const touchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    return window.innerWidth > 768
        && !touchDevice
        && !document.body.classList.contains('cursor-in-slingshot')
        && activeTag !== 'input'
        && activeTag !== 'textarea'
        && !isInlineChatOpen
        && !document.querySelector('.orange-ai-wrapper.open');
}

function clearRoamClasses() {
    document.body.classList.remove('orange-roaming', 'orange-hovering-roam', 'orange-grabbing');
    if (cursor) cursor.classList.remove('is-docked');
}

function enterOrangeRoaming(showCue = false) {
    if (!canOrangeRoam() || !cursor) return false;
    orangeMode = 'roaming';
    standingEl = null;
    grabState = null;
    velX = 0;
    velY = 0;
    roamActionTimer = 0;
    roamWalkFrames = 0;
    roamLean = 0;
    markRoamPlatformsDirty();
    document.body.classList.add('orange-roaming');
    document.body.classList.remove('orange-hovering-roam', 'orange-grabbing');
    cursor.classList.remove('is-docked');
    Orange.wakeLoop?.();
    if (showCue) {
        showCursorSpeech('; roaming free! drag me or press [R]', 2100, 'skeptical');
    }
    return true;
}

function recallOrange(mood = 'happy', showCue = false) {
    if (orangeMode === 'cursor') {
        clearRoamClasses();
        return;
    }
    orangeMode = 'cursor';
    standingEl = null;
    grabState = null;
    roamWalkFrames = 0;
    roamActionTimer = 0;
    roamLean = 0;
    velX = 0;
    velY = 0;
    clearRoamClasses();
    if (cursor) cursor.classList.remove('cursor-click');
    if (mood && typeof window.setOrangeExpression === 'function') {
        window.setOrangeExpression(mood, 900);
    } else if (mood) {
        setCursorMood(mood, 900);
    }
    if (showCue) showCursorSpeech('; back on duty!', 1500, 'happy');
    Orange.wakeLoop?.();
}

function getVisibleRoamPlatforms() {
    if (!roamPlatformsDirty) return cachedRoamPlatforms;
    roamPlatformsDirty = false;
    cachedRoamPlatforms = Array.from(document.querySelectorAll(roamPlatforms)).map((element) => {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        return { element, rect, style };
    }).filter(({ rect, style }) =>
        rect.width > 48
        && rect.height > 0
        && rect.bottom > 0
        && rect.top < window.innerHeight
        && style.display !== 'none'
        && style.visibility !== 'hidden'
        && Number(style.opacity) > 0
    );
    return cachedRoamPlatforms;
}

function startRoamBehavior() {
    roamActionTimer = 108 + Math.random() * 132;
    if (Math.random() < 0.22) {
        roamWalkFrames = 0;
        roamLean = roamDirection * 7;
        if (typeof window.setOrangeExpression === 'function') {
            window.setOrangeExpression('skeptical', 850);
        }
        return;
    }
    if (Math.random() < 0.14) {
        standingEl = null;
        velY = -4.5;
        roamWalkFrames = 0;
        markRoamPlatformsDirty();
        return;
    }
    roamDirection = Math.random() < 0.5 ? -1 : 1;
    roamSpeed = 0.75 + Math.random() * 0.4;
    roamWalkFrames = 55 + Math.random() * 100;
}

function noteProjectLanding(platform) {
    const project = platform.closest('.work-card-wrap, .project-card');
    if (!project || visitedRoamProjects.has(project)) return;
    visitedRoamProjects.add(project);
    if (Math.random() > 0.65 || activeMsgTarget || (cursor && cursor.classList.contains('cursor-chat'))) return;
    const title = project.querySelector('.work-title, h3');
    const name = title ? title.textContent.trim() : '';
    if (name) showCursorSpeech(`; checking out ${name}`, 1800, 'skeptical');
}

function stepOrangeRoaming() {
    if (!canOrangeRoam()) {
        recallOrange(null);
        return;
    }

    if (orangeMode === 'grabbed') {
        if (!grabState) {
            recallOrange(null);
            return;
        }
        cursorX = grabState.x;
        cursorY = grabState.y;
        velX = grabState.vx;
        velY = grabState.vy;
        return;
    }

    roamLean *= 0.88;
    const previousBottom = cursorY + 8;
    const floorY = window.innerHeight - 10;

    if (standingEl) {
        const rect = standingEl.isConnected ? standingEl.getBoundingClientRect() : null;
        if (!rect || rect.width <= 48 || rect.height <= 0 || rect.top < 24 || rect.top > window.innerHeight - 16) {
            standingEl = null;
            velY = -5;
            roamWalkFrames = 0;
            markRoamPlatformsDirty();
        } else {
            cursorY = rect.top - 8;
            velY = 0;
            if (roamActionTimer <= 0) startRoamBehavior();
            else roamActionTimer--;

            if (roamWalkFrames > 0) {
                const minX = rect.left + 24;
                const maxX = rect.right - 24;
                velX = roamDirection * roamSpeed;
                cursorX += velX;
                if (cursorX <= minX || cursorX >= maxX) {
                    cursorX = Math.max(minX, Math.min(maxX, cursorX));
                    roamDirection *= -1;
                    roamWalkFrames = 0;
                    if (Math.random() < 0.45) {
                        roamLean = -roamDirection * 7;
                        roamActionTimer = 18 + Math.random() * 18;
                        if (typeof window.setOrangeExpression === 'function') {
                            window.setOrangeExpression('skeptical', 850);
                        }
                    }
                } else {
                    roamWalkFrames--;
                }
            } else {
                velX = 0;
            }
            return;
        }
    }

    const platforms = getVisibleRoamPlatforms();
    velY += 0.42;
    velX *= 0.99;
    let nextX = cursorX + velX;
    let nextY = cursorY + velY;

    const minX = 12;
    const maxX = window.innerWidth - 12;
    if (nextX < minX || nextX > maxX) {
        nextX = Math.max(minX, Math.min(maxX, nextX));
        velX *= -0.75;
    }

    if (velY > 0) {
        const nextBottom = nextY + 8;
        let landing = null;
        platforms.forEach(({ element, rect }) => {
            const left = rect.left + 24;
            const right = rect.right - 24;
            if (nextX >= left && nextX <= right && previousBottom <= rect.top && nextBottom >= rect.top
                && (!landing || rect.top < landing.rect.top)) {
                landing = { element, rect };
            }
        });

        if (landing) {
            nextY = landing.rect.top - 8;
            standingEl = landing.element;
            velY = 0;
            impulseCursorScale(1.32, 0.70);
            if (typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression('happy', 260);
            }
            noteProjectLanding(landing.element);
        } else if (nextBottom >= floorY) {
            nextY = floorY - 8;
            velY = 0;
            standingEl = null;
        }
    }

    cursorX = nextX;
    cursorY = nextY;
}

document.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    const tag = active ? active.tagName.toLowerCase() : '';
    if (e.key.toLowerCase() !== 'r' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || tag === 'input' || tag === 'textarea') return;
    if (orangeMode === 'cursor') enterOrangeRoaming(true);
    else recallOrange('happy', true);
});

document.addEventListener('pointermove', (e) => {
    if (orangeMode === 'grabbed' && grabState) {
        const elapsed = Math.max(1, e.timeStamp - grabState.lastTime);
        grabState.vx = Math.max(-18, Math.min(18, ((e.clientX - grabState.lastX) / elapsed) * 16.67));
        grabState.vy = Math.max(-18, Math.min(18, ((e.clientY - grabState.lastY) / elapsed) * 16.67));
        grabState.x = e.clientX;
        grabState.y = e.clientY;
        grabState.lastX = e.clientX;
        grabState.lastY = e.clientY;
        grabState.lastTime = e.timeStamp;
        Orange.wakeLoop?.();
        return;
    }
    if (orangeMode !== 'roaming' || e.pointerType !== 'mouse') return;
    document.body.classList.toggle('orange-hovering-roam', Math.hypot(e.clientX - cursorX, e.clientY - cursorY) <= 26);
}, true);

document.addEventListener('pointerdown', (e) => {
    if (orangeMode !== 'roaming' && orangeMode !== 'grabbed') return;
    const target = e.target instanceof Element ? e.target : null;
    if (target && target.closest('.frame-31, .orange-square')) {
        recallOrange('happy');
        return;
    }
    if (orangeMode !== 'roaming' || e.pointerType !== 'mouse'
        || Math.hypot(e.clientX - cursorX, e.clientY - cursorY) > 28) return;

    e.preventDefault();
    e.stopPropagation();
    orangeMode = 'grabbed';
    standingEl = null;
    grabState = {
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastTime: e.timeStamp,
        x: e.clientX,
        y: e.clientY,
        vx: 0,
        vy: 0
    };
    document.body.classList.add('orange-grabbing');
    document.body.classList.remove('orange-hovering-roam');
    if (typeof window.setOrangeExpression === 'function') {
        window.setOrangeExpression('surprised');
    }
    Orange.wakeLoop?.();
}, true);

function releaseGrab(e) {
    if (orangeMode !== 'grabbed' || !grabState) return;
    const dragDistance = Math.hypot(e.clientX - grabState.startX, e.clientY - grabState.startY);
    document.body.classList.remove('orange-grabbing');
    if (e.type === 'pointercancel' || dragDistance < 8) {
        recallOrange('happy');
        return;
    }
    orangeMode = 'roaming';
    markRoamPlatformsDirty();
    velX = Math.max(-18, Math.min(18, grabState.vx));
    velY = Math.max(-18, Math.min(18, grabState.vy));
    cursorX = grabState.x;
    cursorY = grabState.y;
    grabState = null;
    if (Math.hypot(velX, velY) > 9 && typeof window.setOrangeExpression === 'function') {
        window.setOrangeExpression(Math.random() < 0.5 ? 'excited' : 'confused', 1200);
    }
    Orange.wakeLoop?.();
}

document.addEventListener('pointerup', releaseGrab, true);
document.addEventListener('pointercancel', releaseGrab, true);

document.addEventListener('mousemove', (e) => {
    if (isMobileOrTouch()) return;
    ensureCursorFace();
    const firstMove = !hasStartedMoving;
    hasStartedMoving = true;
    isMouseActive = true;

    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    const speed = Math.hypot(dx, dy);

    const now = performance.now();
    if (now - lastShakeTime > 500) {
        shakeScore = 0;
    }
    const dirX = Math.sign(dx);
    if (dirX !== 0 && dirX !== lastMoveDirX && Math.abs(dx) > 30) {
        shakeScore++;
        lastMoveDirX = dirX;
        lastShakeTime = now;
    } else {
        shakeScore = Math.max(0, shakeScore - 0.25);
    }

    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    mouseX = e.clientX;
    mouseY = e.clientY;
    updateNameColor(true);
    Orange.wakeLoop?.();

    if (firstMove && !hasGreeted) {
        hasGreeted = true;
        sessionStorage.setItem('cursorGreeted', 'true');
        setTimeout(() => {
            if (!activeMsgTarget) {
                const is404 = Boolean(document.getElementById('countdownNum'));
                showCursorSpeech(is404 ? "; oops, we wandered off the grid!" : "; hey, i'm Orange—Sanju's tiny studio buddy", 2400, is404 ? 'confused' : 'happy');
            }
        }, 150);
    } else if (!isInlineChatOpen && shakeScore > 7 && !activeMsgTarget) {
        shakeScore = 0;
        showCursorSpeech("woah okay i'm dizzy!!", 1600, 'confused');
    } else if (!isInlineChatOpen && speed > 165 && !activeMsgTarget) {
        setCursorMood('surprised', 300);
    }

    if (isInlineChatOpen && isMoveDismissArmed && !Orange.state.isThinking) {
        const hoveredEl = e.target instanceof Element ? e.target : null;
        const inlineInput = document.querySelector('.inline-chat-input');
        const hasDraft = Boolean(inlineInput && inlineInput.value.trim().length > 0);
        const insideChat = Boolean(hoveredEl && hoveredEl.closest('.orange-inline-chat, .frame-31'));

        if (!insideChat && !hasDraft && Math.hypot(e.clientX - dismissOriginX, e.clientY - dismissOriginY) > 72) {
            closeInlineChat();
        }
    }
    if (e.clientX >= 0 && e.clientY >= 0 && e.clientX <= window.innerWidth && e.clientY <= window.innerHeight) {
        if (orangeMode === 'roaming') {
            document.body.classList.toggle('orange-hovering-roam', Math.hypot(e.clientX - cursorX, e.clientY - cursorY) <= 26);
        }
    }
}, { passive: true });

function updateOrangeLogoEyesFromTouch(touch) {
    const square = document.querySelector('.frame-31 .orange-square');
    if (!square) return;

    const rect = square.getBoundingClientRect();
    const lookX = Math.max(-1.2, Math.min(1.2, (touch.clientX - rect.left - rect.width / 2) / window.innerWidth * 5));
    const lookY = Math.max(-1.2, Math.min(1.2, (touch.clientY - rect.top - rect.height / 2) / window.innerHeight * 5));
    square.style.setProperty('--touch-eye-x', `${lookX.toFixed(2)}px`);
    square.style.setProperty('--touch-eye-y', `${lookY.toFixed(2)}px`);
}

document.addEventListener('touchstart', (e) => {
    if (e.touches.length) updateOrangeLogoEyesFromTouch(e.touches[0]);
}, { passive: true });

document.addEventListener('touchmove', (e) => {
    if (e.touches.length) updateOrangeLogoEyesFromTouch(e.touches[0]);
}, { passive: true });

document.addEventListener('touchend', (e) => {
    if (e.touches.length) {
        updateOrangeLogoEyesFromTouch(e.touches[0]);
        return;
    }

    const square = document.querySelector('.frame-31 .orange-square');
    if (square) {
        square.style.setProperty('--touch-eye-x', '0px');
        square.style.setProperty('--touch-eye-y', '0px');
    }
}, { passive: true });

document.addEventListener('mouseleave', (e) => {
    if (e.clientY <= 0 || e.clientX <= 0 || (e.clientX >= window.innerWidth || e.clientY >= window.innerHeight)) {
        isMouseActive = false;
        document.body.classList.remove('orange-hovering-roam');
        updateNameColor(false);
        Orange.wakeLoop?.();
    }
});

document.addEventListener('mouseenter', () => {
    if (isMobileOrTouch()) return;
    isMouseActive = true;
    updateNameColor(true);
    Orange.wakeLoop?.();
});

document.addEventListener('focusin', () => {
    if (orangeMode !== 'cursor' && !canOrangeRoam()) recallOrange(null);
});

window.addEventListener('resize', () => {
    if (orangeMode !== 'cursor' && !canOrangeRoam()) recallOrange(null);
    if (isInlineChatOpen && !isDesktopInlineChat()) {
        closeInlineChat();
        return;
    }
    if (isInlineChatOpen) {
        pinX = Math.max(20, Math.min(pinX, window.innerWidth - 345));
        pinY = Math.max(28, Math.min(pinY, window.innerHeight - 200));
    }
});

const roamClickIgnoreSelector = 'a, button, input, textarea, select, canvas, .frame-31, .orange-ai-wrapper, .orange-inline-chat, .work-card-wrap, .work-card, .project-card, .note-card, .modal-sheet, .lost-card';

document.addEventListener('mousedown', (e) => {
    if (!cursor || isMobileOrTouch()) return;
    cursor.classList.add('cursor-click');
    targetScaleX = 1.24;
    targetScaleY = 0.78;
    Orange.wakeLoop?.();
    const isInteractive = e.target instanceof Element && e.target.closest(roamClickIgnoreSelector);
    if (!isInteractive && isMouseActive && !isInlineChatOpen) {
        const msg = clickReactions[clickCount % clickReactions.length];
        clickCount++;
        showCursorSpeech(msg, 1500, 'happy');
    }
});

document.addEventListener('mouseup', () => {
    if (!cursor || isMobileOrTouch()) return;
    cursor.classList.remove('cursor-click');
    targetScaleX = 1;
    targetScaleY = 1;
    impulseCursorScale(0.88, 1.16);
    const protectedMood = ['thinking', 'angry', 'listening'].includes(Orange.state.mood);
    if (!activeMsgTarget && !isInlineChatOpen && !Orange.state.isThinking && !protectedMood) {
        setCursorMood(null);
    }
});

document.addEventListener('mouseover', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const link = target.closest('a');
    if (link && link.hostname === window.location.hostname && !link.href.includes('#') && link.target !== '_blank') {
        if (typeof prefetchPage === 'function') prefetchPage(link.href);
        if (link.href.includes('notes') && typeof fetchCloudNotesSilent === 'function') fetchCloudNotesSilent();
    }

    if (!cursor || !isMouseActive || isMobileOrTouch()) return;
    magnetTarget = target.closest('.ai-chip, .ai-badge, .ai-close-btn, .composer-close');
    if (isInlineChatOpen || Orange.state.isThinking || ['angry', 'listening'].includes(Orange.state.mood)) return;

    const msgTarget = target.closest('[data-message]');
    if (msgTarget) {
        const msg = msgTarget.getAttribute('data-message');
        if (!msg) return;
        if (msgTarget !== activeMsgTarget) {
            activeMsgTarget = msgTarget;
            const mood = msg.trim().startsWith(';') ? 'happy' : 'skeptical';
            showCursorSpeech(msg, 0, mood);
        }
        return;
    }

    const isHappyTarget = target.closest('#openComposerBtn, #submitNoteBtn, .ai-chip, .footer-link');
    const isLink = target.closest('a, button, .frame-31, .work-card-wrap, .project-card');

    if (!cursor.classList.contains('cursor-chat')) {
        cursor.classList.remove('cursor-text', 'cursor-link', 'mood-happy', 'mood-excited');
        if (isHappyTarget) {
            cursor.classList.add('mood-happy');
            impulseCursorScale(1.12, 0.90);
        } else if (isLink) {
            cursor.classList.add('cursor-link');
            impulseCursorScale(1.10, 0.92);
        }
    }
});

document.addEventListener('mouseout', (e) => {
    const related = e.relatedTarget instanceof Node ? e.relatedTarget : null;
    if (magnetTarget && (!related || !magnetTarget.contains(related))) {
        magnetTarget = null;
    }
    if (activeMsgTarget && (!related || !activeMsgTarget.contains(related))) {
        activeMsgTarget = null;
        hideCursorSpeech();
    }
});

window.Orange.roam = {
    start: () => enterOrangeRoaming(true),
    recall: (mood = 'happy', showCue = false) => recallOrange(mood, showCue),
    getHomePosition,
    step: stepOrangeRoaming,
    isActive: () => orangeMode === 'roaming' || orangeMode === 'grabbed',
    resetOnNavigate: () => {
        recallOrange(null);
        standingEl = null;
        grabState = null;
        orangeMode = 'cursor';
        markRoamPlatformsDirty();
        clearRoamClasses();
    }
};
window.Orange.stepRoam = () => window.Orange.roam.step();
