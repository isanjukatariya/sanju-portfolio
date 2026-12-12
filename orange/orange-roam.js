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
    if (hasStartedMoving) return;
    const homePos = getHomePosition();
    cursorX = homePos.x;
    cursorY = homePos.y;
    if (cursor) cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    updateNameColor(false);
}

if (!hasStartedMoving) {
    lockCursorToHome();
    setTimeout(lockCursorToHome, 100);
}

function resetIdleTimer() {
    clearTimeout(idleTimeout);
    if (cursor && cursor.classList.contains('mood-sleep')) {
        cursor.classList.remove('mood-sleep');
        impulseCursorScale(1.2, 0.85);
    }
    idleTimeout = setTimeout(() => {
        if (isMouseActive && !activeMsgTarget && !isInlineChatOpen) {
            if (cursor) cursor.classList.add('mood-sleep');
        }
    }, 8500);
}

document.addEventListener('mousemove', (e) => {
    ensureCursorFace();
    const firstMove = !hasStartedMoving;
    hasStartedMoving = true;
    isMouseActive = true;

    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    const speed = Math.hypot(dx, dy);

    const dirX = Math.sign(dx);
    if (dirX !== 0 && dirX !== lastMoveDirX && Math.abs(dx) > 26) {
        shakeScore++;
        lastMoveDirX = dirX;
    } else {
        shakeScore = Math.max(0, shakeScore - 0.15);
    }

    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    mouseX = e.clientX;
    mouseY = e.clientY;
    updateNameColor(true);

    if (firstMove && !hasGreeted) {
        hasGreeted = true;
        sessionStorage.setItem('cursorGreeted', 'true');
        setTimeout(() => {
            if (!activeMsgTarget) {
                const is404 = Boolean(document.getElementById('countdownNum'));
                showCursorSpeech(is404 ? "; oops, we wandered off the grid!" : "hi! i'm Sanju's AI companion", 2400, is404 ? 'dizzy' : 'happy');
            }
        }, 150);
    } else if (!isInlineChatOpen && shakeScore > 6 && !activeMsgTarget) {
        shakeScore = 0;
        showCursorSpeech("woah okay i'm dizzy!!", 1800, 'dizzy');
    } else if (!isInlineChatOpen && speed > 155 && !activeMsgTarget) {
        setCursorMood('squint', 350);
    }

    resetIdleTimer();
    if (isInlineChatOpen && isMoveDismissArmed
        && Math.hypot(e.clientX - dismissOriginX, e.clientY - dismissOriginY) > 40) {
        closeInlineChat();
    }
});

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
        updateNameColor(false);
    }
});

document.addEventListener('mouseenter', () => {
    isMouseActive = true;
    updateNameColor(true);
});

window.addEventListener('resize', () => {
    if (isInlineChatOpen && !isDesktopInlineChat()) {
        closeInlineChat();
        return;
    }
    if (isInlineChatOpen) {
        pinX = Math.max(20, Math.min(pinX, window.innerWidth - 345));
        pinY = Math.max(28, Math.min(pinY, window.innerHeight - 200));
    }
});

document.addEventListener('mousedown', (e) => {
    if (!cursor) return;
    cursor.classList.add('cursor-click');
    targetScaleX = 1.32;
    targetScaleY = 0.68;
    setCursorMood('squint');

    const isInteractive = e.target.closest('a, button, input, textarea, select, canvas, .frame-31, .orange-ai-wrapper, .project-card, .note-composer-box, .lost-card');
    if (!isInteractive && isMouseActive) {
        const msg = clickReactions[clickCount % clickReactions.length];
        clickCount++;
        showCursorSpeech(msg, 1500, 'happy');
    }
});

document.addEventListener('mouseup', () => {
    if (!cursor) return;
    cursor.classList.remove('cursor-click');
    targetScaleX = 1;
    targetScaleY = 1;
    impulseCursorScale(0.82, 1.24);
    if (!activeMsgTarget) setCursorMood(null);
});

document.addEventListener('mouseover', (e) => {
    const link = e.target.closest('a');
    if (link && link.hostname === window.location.hostname && !link.href.includes('#') && link.target !== '_blank') {
        prefetchPage(link.href);
        if (link.href.includes('notes')) fetchCloudNotesSilent();
    }

    if (!cursor || !isMouseActive) return;
    const target = e.target;
    magnetTarget = target.closest('.ai-chip, .ai-badge, .ai-close-btn, .composer-close');
    if (isInlineChatOpen) return;

    const msgTarget = target.closest('[data-message]');
    if (msgTarget) {
        if (msgTarget !== activeMsgTarget) {
            activeMsgTarget = msgTarget;
            const msg = msgTarget.getAttribute('data-message');
            const mood = msg.trim().startsWith(';') ? 'happy' : 'curious';
            showCursorSpeech(msg, 0, mood);
        }
        return;
    }

    const isHappyTarget = target.closest('#openComposerBtn, #submitNoteBtn, .ai-chip, .footer-link');
    const isLink = target.closest('a, button, .frame-31, .project-card');
    const isText = target.matches('h1, h2, p, input, textarea, .date, .cs-title');

    if (!cursor.classList.contains('cursor-chat')) {
        cursor.classList.remove('cursor-text', 'cursor-link', 'mood-happy', 'mood-curious');
        if (isHappyTarget) {
            cursor.classList.add('mood-happy');
            impulseCursorScale(1.15, 0.88);
        } else if (isLink) {
            cursor.classList.add('cursor-link');
            impulseCursorScale(1.12, 0.9);
        } else if (isText) {
            //stat square
        }
    }
});

document.addEventListener('mouseout', (e) => {
    if (magnetTarget && (!e.relatedTarget || !magnetTarget.contains(e.relatedTarget))) {
        magnetTarget = null;
    }
    if (activeMsgTarget) {
        if (!e.relatedTarget || !activeMsgTarget.contains(e.relatedTarget)) {
            activeMsgTarget = null;
            hideCursorSpeech();
        }
    }
});

window.Orange.roam = {
    getHomePosition,
    isActive: () => false,
    resetOnNavigate: () => {}
};
