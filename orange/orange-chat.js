window.Orange.chat = window.Orange.chat || {};

let thinkLabelTimer = null;
let typeStartTimer = null;
let localReplyTimer = null;
let inlineChatFocusTimer = null;
let mobileChatFocusTimer = null;
let activeQueryId = 0;

function cancelPendingChatTimers() {
    clearTimeout(thinkLabelTimer);
    clearTimeout(typeStartTimer);
    clearTimeout(localReplyTimer);
    clearInterval(aiTypeInterval);
    thinkLabelTimer = null;
    typeStartTimer = null;
    localReplyTimer = null;
    aiTypeInterval = null;
}

function ensureInlineChat() {
    ensureCursorFace();
    if (!cursor) return null;
    const shape = cursor.querySelector('.cursor-shape');
    if (!shape) return null;

    let chat = shape.querySelector('.orange-inline-chat');
    if (!chat) {
        chat = document.createElement('div');
        chat.className = 'orange-inline-chat';
        chat.innerHTML = `
            <div class="orange-scan-bar" aria-hidden="true"></div>
            <div class="inline-chat-reply" aria-live="polite"></div>
            <input type="text" class="inline-chat-input" placeholder="ask me about Sanju or this place..." autocomplete="off" spellcheck="false" />
        `;
        shape.appendChild(chat);
        document.dispatchEvent(new Event('orange-chat-mounted'));
    }

    return {
        chat,
        input: chat.querySelector('.inline-chat-input'),
        reply: chat.querySelector('.inline-chat-reply')
    };
}

const isDesktopInlineChat = () => window.innerWidth > 768 && window.matchMedia('(hover: hover)').matches;

function openInlineChat() {
    const inlineChat = ensureInlineChat();
    if (!inlineChat || !cursor) return;
    if (isInlineChatOpen) {
        inlineChat.input.focus();
        return;
    }

    if (orangeMode !== 'cursor') recallOrange(null);
    standingEl = null;
    clearTimeout(reactionTimeout);
    hideCursorSpeech();
    activeMsgTarget = null;
    magnetTarget = null;
    cursor.classList.remove('cursor-text', 'cursor-link', 'cursor-chat');

    const startX = Number.isFinite(cursorX) ? cursorX : mouseX;
    const startY = Number.isFinite(cursorY) ? cursorY : mouseY;
    pinX = Math.max(20, Math.min(startX, window.innerWidth - 345));
    pinY = Math.max(28, Math.min(startY, window.innerHeight - 200));
    isInlineChatOpen = true;
    isMoveDismissArmed = false;
    cursor.classList.add('cursor-inline-chat');
    cursor.classList.remove('is-docked');
    document.body.classList.add('orange-inline-chat-open');
    const brandTrigger = document.querySelector('.frame-31');
    if (brandTrigger) brandTrigger.classList.add('chat-open');

    impulseCursorScale(1.16, 0.86);
    Orange.setChatListening?.(true);
    Orange.wakeLoop?.();

    clearTimeout(inlineChatArmTimer);
    inlineChatArmTimer = setTimeout(() => {
        if (!isInlineChatOpen) return;
        dismissOriginX = mouseX;
        dismissOriginY = mouseY;
        isMoveDismissArmed = true;
    }, 320);
    clearTimeout(inlineChatFocusTimer);
    inlineChatFocusTimer = setTimeout(() => {
        inlineChatFocusTimer = null;
        if (isInlineChatOpen) inlineChat.input.focus();
    }, 40);
}

function closeInlineChat() {
    if (!isInlineChatOpen) return;
    isInlineChatOpen = false;
    isMoveDismissArmed = false;
    activeQueryId++;
    clearTimeout(inlineChatArmTimer);
    clearTimeout(inlineChatFocusTimer);
    inlineChatFocusTimer = null;
    cancelPendingChatTimers();

    if (Orange.state.isThinking) Orange.setThinking?.(false);
    Orange.setChatListening?.(false);

    const inlineChat = ensureInlineChat();
    if (inlineChat) {
        inlineChat.input.blur();
        inlineChat.chat.classList.remove('is-thinking', 'is-sending', 'is-streaming', 'reply-settled');
        inlineChat.reply.classList.remove('is-typing');
    }
    if (cursor) cursor.classList.remove('cursor-inline-chat');
    magnetTarget = null;
    document.body.classList.remove('orange-inline-chat-open');
    const brandTrigger = document.querySelector('.frame-31');
    if (brandTrigger) brandTrigger.classList.remove('chat-open');
    impulseCursorScale(0.90, 1.12);
    Orange.wakeLoop?.();
}

function getChatBoxContainer(outputEl) {
    return outputEl ? outputEl.closest('.orange-inline-chat, .orange-ai-box') : null;
}

function startThinkingUI(outputEl) {
    cancelPendingChatTimers();

    const box = getChatBoxContainer(outputEl);
    if (box) {
        box.classList.remove('is-streaming', 'reply-settled', 'is-sending');
        void box.offsetWidth;
        box.classList.add('is-sending', 'is-thinking');
        setTimeout(() => box.classList.remove('is-sending'), 280);
    }

    outputEl.classList.remove('is-typing');
    outputEl.innerHTML = `
        <span class="orange-think-row">
            <span class="orange-think-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="orange-think-label">thinking</span>
        </span>
    `;

    Orange.setThinking?.(true);

    thinkLabelTimer = setTimeout(() => {
        const label = outputEl.querySelector('.orange-think-label');
        if (label && Orange.state.isThinking) {
            label.textContent = 'pondering...';
            Orange.impulseRig?.({ rot: 4, bobY: -1.2 });
        }
    }, 1700);
}

function getReactionForActions(actions) {
    if (!Array.isArray(actions) || !actions.length) return null;
    for (const action of actions) {
        if (!action || typeof action !== 'object') continue;
        if (action.type === 'orange_action' && action.command === 'mood' && action.mood) {
            return { m: action.mood, skipOverride: true };
        }
        if (action.type === 'set_theme') {
            if (action.preset === 'dark') return { m: 'wink' };
            if (action.preset === 'winter') return { m: 'excited' };
            return { m: 'happy' };
        }
        if (action.type === 'hide_element') return { m: 'skeptical' };
        if (action.type === 'show_element') return { m: 'happy' };
        if (action.type === 'undo' || action.type === 'reset_page') return { m: 'neutral' };
        if (action.type === 'navigate' || action.type === 'open_external') return { m: 'excited' };
        if (action.type === 'utility' && action.command === 'copy_email') return { m: 'love' };
        if (action.type === 'orange_action' && action.command === 'kickflip') return { m: 'excited' };
    }
    return null;
}

document.addEventListener('click', (e) => {
    if (!isInlineChatOpen) return;
    const target = e.target instanceof Element ? e.target : null;
    const input = document.querySelector('.inline-chat-input');
    const hasDraft = Boolean(input && input.value.trim());
    if (target && !target.closest('.orange-inline-chat, .frame-31') && !hasDraft && !Orange.state.isThinking) {
        closeInlineChat();
    }
});

function typeAIMessage(text, outputEl, options = {}) {
    cancelPendingChatTimers();

    const { actions = [], isError = false } = options;
    const box = getChatBoxContainer(outputEl);

    if (Orange.state.isThinking) {
        Orange.setThinking?.(false);
    }

    if (box) {
        box.classList.remove('is-thinking', 'reply-settled');
        box.classList.add('has-reply', 'is-streaming');
    }

    outputEl.textContent = '';
    outputEl.classList.add('is-typing');

    let i = 0;
    const startStreaming = () => {
        aiTypeInterval = setInterval(() => {
            if (i < text.length) {
                const ch = text.charAt(i);
                outputEl.textContent += ch;
                if (outputEl.classList.contains('inline-chat-reply')) {
                    outputEl.scrollTop = outputEl.scrollHeight;
                }
                Orange.pulseSpeech?.(ch);
                i++;
            } else {
                clearInterval(aiTypeInterval);
                aiTypeInterval = null;
                outputEl.classList.remove('is-typing');

                if (box) {
                    box.classList.remove('is-streaming');
                    box.classList.add('reply-settled');
                    setTimeout(() => box.classList.remove('reply-settled'), 300);
                }

                const actionMood = getReactionForActions(actions);
                if (actionMood?.skipOverride) return;

                const finalMood = isError
                    ? { m: 'sad' }
                    : (actionMood || Orange.detectMood?.(text) || (text.trim().startsWith(':') ? { m: 'skeptical' } : { m: 'happy' }));

                if (typeof window.setOrangeExpression === 'function') {
                    window.setOrangeExpression(finalMood.m, 2600);
                }
                Orange.impulseRig?.({ sy: 0.12, sx: -0.08 });
            }
        }, 17);
    };

    typeStartTimer = setTimeout(() => {
        typeStartTimer = null;
        startStreaming();
    }, 110);
}

const actionUndoStack = [];
const orangeHiddenElements = new Map();
const orangeProtectedSelector = '.custom-cursor, .orange-inline-chat, .orange-ai-wrapper, .frame-31, .orange-reset-pill';
const actionTargetNames = new Set([
    'header', 'hero', 'experience', 'nav', 'velo', 'dormi', 'esummit', 'workmate',
    'projects', 'slingshot', 'footer', 'notes', 'about_photo', 'hero_title',
    'my_name', 'slingshot_hint'
]);
const actionHideNames = new Set([
    'header', 'hero', 'experience', 'nav', 'velo', 'dormi', 'esummit',
    'workmate', 'projects', 'slingshot', 'footer', 'notes', 'about_photo'
]);
const actionExternalMap = {
    resume: 'https://drive.google.com/file/d/1BJoCYxxwaykLaQPHFt-SVwH2qJW_7W2Y/view?usp=drive_link',
    linkedin: 'https://www.linkedin.com/in/isanjusingh/',
    x: 'https://x.com/isanjukatariya',
    akatsuki: 'https://akatsukiflag.vercel.app/',
    pixelflow: 'https://pixelflow-tau.vercel.app/',
    anime: 'https://gallery-phi-plum.vercel.app/',
    trainwindow: 'https://trainwindow.vercel.app/',
    departure: 'https://departuretrain.vercel.app/',
    konark: 'https://www.behance.net/gallery/245378075/Konark26-Project'
};
const actionPageMap = {
    index: 'index.html',
    playground: 'sidequest.html',
    sidequest: 'sidequest.html',
    notes: 'notes.html',
    about: 'about.html',
    velo: 'velo.html',
    dormi: 'dormi.html',
    esummit: 'esummit.html',
    workmate: 'workmate.html'
};
const actionElementMap = {
    header: () => document.querySelector('.top-header, .frame-3'),
    hero: () => document.querySelector('.hero-title'),
    experience: () => document.querySelector('.exp-right'),
    nav: () => document.querySelector('.nav-bar'),
    velo: () => findProjectCard('velo.html'),
    dormi: () => findProjectCard('dormi.html'),
    esummit: () => findProjectCard('esummit.html'),
    workmate: () => findProjectCard('workmate.html'),
    projects: () => document.querySelector('.work-section, .body-content'),
    slingshot: () => document.querySelector('.footer-game'),
    footer: () => document.querySelector('.footer'),
    notes: () => document.querySelector('.notes-section, #noteComposer'),
    about_photo: () => document.querySelector('.about-photo-main'),
    hero_title: () => document.querySelector('.hero-title'),
    my_name: () => document.querySelector('.my-name'),
    slingshot_hint: () => document.querySelector('.footer-game-hint')
};

function findProjectCard(page) {
    const directWorkCard = document.querySelector(`.work-card-wrap[href="${page}"]`);
    if (directWorkCard) return directWorkCard;
    return Array.from(document.querySelectorAll('.project-card'))
        .find((card) => card.querySelector(`a[href="${page}"]`)) || null;
}

function hexToRgbString(hex) {
    if (typeof hex !== 'string' || !/^#[\da-f]{6}$/i.test(hex)) return null;
    const value = hex.slice(1);
    return `${parseInt(value.slice(0, 2), 16)}, ${parseInt(value.slice(2, 4), 16)}, ${parseInt(value.slice(4, 6), 16)}`;
}

function resolveActionTargets(target) {
    if (target === 'all') return Array.from(orangeHiddenElements.keys());
    if (!actionTargetNames.has(target)) return [];
    const element = actionElementMap[target]();
    return element ? [element] : [];
}

function getVisibilityCandidates(element, candidates = []) {
    if (!element || element.matches(orangeProtectedSelector)) return candidates;
    const containsProtected = element.querySelector(orangeProtectedSelector);
    if (containsProtected) {
        Array.from(element.children).forEach((child) => getVisibilityCandidates(child, candidates));
    } else {
        candidates.push(element);
    }
    return candidates;
}

function saveUndo(undo) {
    actionUndoStack.push(undo);
    updateResetPill();
}

function updateResetPill() {
    const pill = document.querySelector('.orange-reset-pill');
    if (!pill) return;
    const hasEdits = actionUndoStack.length > 0;
    pill.classList.toggle('active', hasEdits);
    pill.setAttribute('aria-hidden', String(!hasEdits));
}

function ensureResetPill() {
    let pill = document.querySelector('.orange-reset-pill');
    if (!pill && document.body) {
        pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'orange-reset-pill';
        pill.textContent = 'Reset page';
        pill.setAttribute('aria-hidden', 'true');
        pill.addEventListener('click', resetOrangePage);
        document.body.appendChild(pill);
    }
    updateResetPill();
}

function restoreVisibility(element, displayValue) {
    element.style.display = displayValue;
    orangeHiddenElements.delete(element);
}

function setThemeAction(action) {
    const root = document.documentElement;
    const previousAccent = getComputedStyle(root).getPropertyValue('--accent').trim();
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const existingMeta = Boolean(themeMeta);
    const meta = themeMeta || document.createElement('meta');
    if (!existingMeta) {
        meta.name = 'theme-color';
        document.head.appendChild(meta);
    }
    const styleProperties = ['--bg-main', '--text-primary', '--text-secondary', '--accent', '--accent-rgb'];
    const previous = {
        theme: root.getAttribute('data-theme'),
        season: root.getAttribute('data-season'),
        properties: styleProperties.map((name) => [name, root.style.getPropertyValue(name), root.style.getPropertyPriority(name)]),
        meta: existingMeta ? meta.content : null,
        hadMeta: existingMeta
    };
    const preset = action.preset;
    if (preset === 'dark') {
        root.dataset.theme = 'dark';
        root.dataset.season = 'default';
        root.style.setProperty('--bg-main', '#111214');
        root.style.setProperty('--text-primary', '#F2F2F2');
        root.style.setProperty('--text-secondary', 'rgba(242, 242, 242, 0.68)');
    } else if (preset === 'light' || preset === 'default' || preset === 'winter') {
        root.dataset.theme = 'light';
        if (preset !== 'winter') root.dataset.season = 'default';
        root.style.setProperty('--bg-main', '#FFFFFF');
        root.style.setProperty('--text-primary', '#32404F');
        root.style.setProperty('--text-secondary', 'rgba(50, 64, 79, 0.70)');
    }
    if (preset === 'winter') {
        root.dataset.theme = 'light';
        root.dataset.season = 'winter';
    } else if (preset === 'default') {
        root.dataset.season = 'default';
    }
    const accent = action.accent || (preset === 'winter' ? '#1D683D'
        : preset === 'default' ? '#DC5C2C'
            : preset ? previousAccent : null);
    if (accent) {
        root.style.setProperty('--accent', accent);
        root.style.setProperty('--accent-rgb', hexToRgbString(accent));
        meta.content = accent;
    }
    if (action.bg) root.style.setProperty('--bg-main', action.bg);
    if (action.text) root.style.setProperty('--text-primary', action.text);
    document.dispatchEvent(new Event('orange-theme-changed'));
    saveUndo(() => {
        if (previous.theme === null) root.removeAttribute('data-theme');
        else root.setAttribute('data-theme', previous.theme);
        if (previous.season === null) root.removeAttribute('data-season');
        else root.setAttribute('data-season', previous.season);
        previous.properties.forEach(([name, value, priority]) => {
            if (value) root.style.setProperty(name, value, priority);
            else root.style.removeProperty(name);
        });
        if (previous.hadMeta) meta.content = previous.meta;
        else meta.remove();
        document.dispatchEvent(new Event('orange-theme-changed'));
    });
}

function hideActionTarget(target) {
    const changes = resolveActionTargets(target)
        .flatMap((element) => getVisibilityCandidates(element))
        .filter((element, index, list) => list.indexOf(element) === index);
    const changed = [];
    changes.forEach((element) => {
        if (element.style.display === 'none' || orangeHiddenElements.has(element)) return;
        const previousDisplay = element.style.display;
        orangeHiddenElements.set(element, previousDisplay);
        element.style.display = 'none';
        changed.push([element, previousDisplay]);
    });
    if (changed.length) {
        saveUndo(() => changed.forEach(([element, previousDisplay]) => restoreVisibility(element, previousDisplay)));
    }
}

function showActionTarget(target) {
    const targets = resolveActionTargets(target);
    const changed = [];
    Array.from(orangeHiddenElements.entries()).forEach(([element, previousDisplay]) => {
        if (target !== 'all' && !targets.some((container) => container === element || container.contains(element))) return;
        const hiddenDisplay = element.style.display;
        element.style.display = previousDisplay;
        orangeHiddenElements.delete(element);
        changed.push([element, hiddenDisplay, previousDisplay]);
    });
    if (changed.length) {
        saveUndo(() => changed.forEach(([element, hiddenDisplay, previousDisplay]) => {
            element.style.display = hiddenDisplay;
            orangeHiddenElements.set(element, previousDisplay);
        }));
    }
}

function resetOrangePage() {
    clearTimeout(window.__orangeNavigateTimer);
    window.__orangeNavigateTimer = null;
    while (actionUndoStack.length) {
        const undo = actionUndoStack.pop();
        undo();
    }
    orangeHiddenElements.clear();
    ensureResetPill();
}

function undoOrangeAction() {
    const undo = actionUndoStack.pop();
    if (undo) undo();
    updateResetPill();
}

function executeOrangeActions(actions) {
    if (!Array.isArray(actions)) return;
    const allowedPages = new Set(Object.values(actionPageMap));
    const allowedMoods = new Set(['neutral', 'happy', 'excited', 'listening', 'thinking', 'wink', 'surprised', 'confused', 'skeptical', 'angry', 'sad', 'love']);
    actions.forEach((action) => {
        if (!action || typeof action !== 'object') return;
        if (action.type === 'set_theme') {
            if (['dark', 'light', 'winter', 'default', undefined].includes(action.preset)
                && ['accent', 'bg', 'text'].every((key) => action[key] === undefined || /^#[\da-f]{6}$/i.test(action[key]))) {
                setThemeAction(action);
            }
        } else if (action.type === 'navigate' && allowedPages.has(action.target)) {
            clearTimeout(window.__orangeNavigateTimer);
            window.__orangeNavigateTimer = setTimeout(() => {
                window.__orangeNavigateTimer = null;
                closeInlineChat();
                navigateToPage(action.target);
            }, 900);
        } else if (action.type === 'open_external' && Object.prototype.hasOwnProperty.call(actionExternalMap, action.target)) {
            window.open(actionExternalMap[action.target], '_blank', 'noopener');
        } else if (action.type === 'hide_element' && actionHideNames.has(action.target)) {
            hideActionTarget(action.target);
        } else if (action.type === 'show_element' && (action.target === 'all' || actionTargetNames.has(action.target))) {
            showActionTarget(action.target);
        } else if (action.type === 'edit_text' && ['hero_title', 'my_name', 'slingshot_hint'].includes(action.target) && typeof action.text === 'string') {
            const element = actionElementMap[action.target]();
            if (!element) return;
            const previousHTML = element.innerHTML;
            element.textContent = action.text.slice(0, 500);
            saveUndo(() => { element.innerHTML = previousHTML; });
        } else if (action.type === 'scroll_to') {
            const target = action.target === 'top' ? document.documentElement
                : action.target === 'bottom' ? document.body
                    : actionElementMap[action.target] && actionElementMap[action.target]();
            if (target) target.scrollIntoView({ behavior: 'smooth', block: action.target === 'bottom' ? 'end' : 'start' });
        } else if (action.type === 'orange_action') {
            if (action.command === 'roam') {
                const wasRoaming = orangeMode === 'roaming';
                if (!wasRoaming && enterOrangeRoaming(true)) saveUndo(() => recallOrange(null));
            } else if (action.command === 'recall') {
                const wasRoaming = orangeMode === 'roaming';
                recallOrange('happy', true);
                if (wasRoaming) saveUndo(() => enterOrangeRoaming(false));
            } else if (action.command === 'kickflip') {
                document.body.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            } else if (action.command === 'mood' && allowedMoods.has(action.mood) && typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression(action.mood, 1800);
            }
        } else if (action.type === 'utility') {
            if (action.command === 'copy_email' && navigator.clipboard) {
                navigator.clipboard.writeText('isanjukatariya@gmail.com')
                    .then(() => showCursorSpeech('; email copied!', 1600, ';'))
                    .catch((error) => console.warn('Could not copy email to clipboard.', error));
            } else if (action.command === 'toggle_mute' && typeof window.toggleOrangeMute === 'function') {
                window.toggleOrangeMute();
            } else if (action.command === 'open_note_composer') {
                const button = document.getElementById('openComposerBtn');
                if (button) button.click();
                else {
                    closeInlineChat();
                    navigateToPage('notes.html').then(() => {
                        const composerButton = document.getElementById('openComposerBtn');
                        if (composerButton) composerButton.click();
                    });
                }
            } else if (action.command === 'set_font_scale' && Number.isFinite(action.value) && action.value >= 0.85 && action.value <= 1.35) {
                const root = document.documentElement;
                const previousSize = root.style.fontSize;
                root.style.fontSize = `${Math.round(action.value * 100)}%`;
                saveUndo(() => { root.style.fontSize = previousSize; });
            }
        } else if (action.type === 'undo') {
            undoOrangeAction();
        } else if (action.type === 'reset_page') {
            resetOrangePage();
        }
    });
}
window.executeOrangeActions = executeOrangeActions;
ensureResetPill();

function evaluateArithmetic(expression) {
    const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/%^]/g);
    if (!tokens || tokens.join('') !== expression.replace(/\s+/g, '') || tokens.length > 100) return null;
    let position = 0;
    function primary() {
        const token = tokens[position++];
        if (token === '(') {
            const value = addSub();
            if (tokens[position++] !== ')') throw new Error('Unclosed expression');
            return value;
        }
        if (token === '+') return primary();
        if (token === '-') return -primary();
        const value = Number(token);
        if (!Number.isFinite(value)) throw new Error('Invalid number');
        return value;
    }
    function power() {
        const left = primary();
        if (tokens[position] === '^') {
            position++;
            return Math.pow(left, power());
        }
        return left;
    }
    function multiplyDivide() {
        let value = power();
        while (['*', '/', '%'].includes(tokens[position])) {
            const operator = tokens[position++];
            const right = power();
            value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
        }
        return value;
    }
    function addSub() {
        let value = multiplyDivide();
        while (tokens[position] === '+' || tokens[position] === '-') {
            const operator = tokens[position++];
            const right = multiplyDivide();
            value = operator === '+' ? value + right : value - right;
        }
        return value;
    }
    try {
        const value = addSub();
        return position === tokens.length && Number.isFinite(value) ? value : null;
    } catch (error) {
        return null;
    }
}

function getAIReply(rawQuery) {
    const raw = String(rawQuery || '').trim();
    const q = raw.toLowerCase();
    const actions = [];
    const reply = (text, actionList = actions) => ({ text, actions: actionList });

    if (/\b(delete|remove|hide|erase|kill)\b/.test(q) && /\b(you|yourself|orange|yourself orange)\b/.test(q)) {
        return reply("; Nice try—I’m the tiny square holding this place together. I’m staying right here!", []);
    }
    if (/\b(how many|number of|count|visitor count|visitors?|views|traffic)\b/.test(q)) {
        const total = window.SITE_TOTAL_VISITS;
        if (!Number.isFinite(total)) return reply("; I’m still syncing the visitor counter—ask me again in a moment.", []);
        const live = Number(window.SITE_LIVE_VISITORS) || 1;
        const online = live > 1 ? ` ${live} are online right now, including you.` : '';
        return reply(`; ${total.toLocaleString()} total visits so far.${online}`, []);
    }

    const dark = /\b(dark mode|dark theme|go dark|make it dark)\b/.test(q);
    const light = /\b(light mode|light theme|go light|make it light)\b/.test(q);
    const winter = /\b(winter mode|christmas mode|winter theme|festive mode)\b/.test(q);
    const colors = {
        blue: '#3267E8',
        purple: '#805AD5',
        green: '#1D683D',
        red: '#D83A3A',
        orange: '#DC5C2C'
    };
    const colorMatch = q.match(/\b(?:make (?:the )?(?:accent|color|site|it) )?(blue|purple|green|red|orange)\b/);
    const preset = dark ? 'dark' : light ? 'light' : winter ? 'winter' : null;
    if (preset || colorMatch) {
        const themeAction = { type: 'set_theme' };
        if (preset) themeAction.preset = preset;
        if (colorMatch) themeAction.accent = colors[colorMatch[1]];
        actions.push(themeAction);
        const description = preset === 'dark' ? 'dark mode' : preset === 'light' ? 'light mode' : preset === 'winter' ? 'winter mode' : 'the accent color';
        return reply(`; ${description} is on. Crisp pixels, as requested!`);
    }

    const openMatch = q.match(/\b(?:open|show|visit|go to|take me to)\s+(velo|dormi|esummit|e-summit|workmate|playground|sidequest|side quests|notes|about)\b/);
    if (openMatch) {
        const key = openMatch[1].replace('e-summit', 'esummit').replace('side quests', 'playground');
        const destination = actionPageMap[key];
        if (destination) {
            actions.push({ type: 'navigate', target: destination });
            return reply(`; Opening ${key === 'playground' ? 'the Playground' : key}.`);
        }
    }

    const hideMatch = q.match(/\b(?:hide|remove)\s+(?:the\s+)?(slingshot|footer|header|experience|nav|projects|notes|about photo|velo|dormi|esummit|workmate)\b/);
    if (hideMatch) {
        const target = hideMatch[1].replace('about photo', 'about_photo').replace(/\s/g, '');
        actions.push({ type: 'hide_element', target });
        return reply(`; ${hideMatch[1]} tucked away for this visit.`);
    }
    const showMatch = q.match(/\bshow\s+(?:the\s+)?(slingshot|footer|header|experience|nav|projects|notes|about photo|velo|dormi|esummit|workmate|everything|all)\b/);
    if (showMatch) {
        const target = ['everything', 'all'].includes(showMatch[1]) ? 'all' : showMatch[1].replace('about photo', 'about_photo').replace(/\s/g, '');
        actions.push({ type: 'show_element', target });
        return reply("; Back in view!");
    }
    if (/\b(roam|roaming)\b/.test(q)) {
        actions.push({ type: 'orange_action', command: 'roam' });
        return reply("; Free-range Orange, coming right up!");
    }
    if (/\b(kickflip|360)\b/.test(q)) {
        actions.push({ type: 'orange_action', command: 'kickflip' });
        return reply("; Watch this tiny pixel stick the landing.");
    }
    if (/\bundo\b/.test(q)) {
        actions.push({ type: 'undo' });
        return reply("; Last change undone.");
    }
    if (/\b(reset|restore)\b/.test(q)) {
        actions.push({ type: 'reset_page' });
        return reply("; Fresh page, all your Orange edits are reset.");
    }

    const mathClean = q.replace(/what is|what's|whats|calculate|solve|equals|=|\?/g, '').trim();
    if (/^[0-9+\-*/().\s%^]+$/.test(mathClean) && /[0-9]/.test(mathClean) && /[+\-*/%^]/.test(mathClean)) {
        const result = evaluateArithmetic(mathClean);
        if (result !== null) {
            const formatted = Number.isInteger(result) ? result : Number(result.toFixed(4));
            return reply(`; ${mathClean} = ${formatted}. Quick math!`, []);
        }
    }
    if (/\b(your name|who are you|what are you)\b/.test(q) || q === 'orange') {
        return reply("; I'm Orange—Sanju's tiny studio buddy. I live around here, notice things, and can show you what he makes.", []);
    }
    if (/\b(velo|mobility|scooter)\b/.test(q)) {
        return reply(": Velo is Sanju's smart campus EV mobility app with <15s QR unlock, live dock radar, pause-ride mode, and Blender 3D branding.", []);
    }
    if (/\b(dormi|pg|hostel|housing)\b/.test(q)) {
        return reply(": Dormi is Sanju's verified student PG & hostel finder built for transparent amenities, commute radius, and quick room comparisons.", []);
    }
    if (/\b(workmate|multilingual|workforce)\b/.test(q)) {
        return reply(": WorkMate is a multilingual workforce app with 1-tap regional language switching and visual checklists that cut supervisor calls by 80%.", []);
    }
    if (/\b(esummit|e-summit|iconnect)\b/.test(q)) {
        return reply(": E-Summit '26 ('Ideas Beyond Boundaries') is the flagship entrepreneurship platform for iConnect with 10+ tracks and <30s registration.", []);
    }
    if (/\b(notes|note wall|doodle)\b/.test(q)) {
        return reply("; Taking you to the Notes wall where you can leave a message or drawing!", [{ type: 'navigate', target: 'notes.html' }]);
    }
    if (/\b(side quest|sidequest|playground|webgl|shader|akatsuki)\b/.test(q)) {
        return reply("; Taking you to the Playground—where the WebGL shaders and Three.js experiments live!", [{ type: 'navigate', target: 'sidequest.html' }]);
    }
    if (/\b(sanju|his stack|his skills|hire|internship|freelance|contact sanju)\b/.test(q)) {
        return reply("; Sanju Singh is a UI/UX & Product Designer and CSE undergrad ('28) skilled in Figma, Framer, Blender, React, and Three.js. Reach him at isanjukatariya@gmail.com!", []);
    }
    return null;
}

function initOrangeAI() {
    if (typeof decorateInteractiveTargets === 'function') decorateInteractiveTargets();
    const topBar = document.querySelector('.top-header, .frame-3');
    const brandTrigger = document.querySelector('.frame-31');
    if (!topBar || !brandTrigger || document.querySelector('.orange-ai-wrapper')) return;

    const inlineChat = ensureInlineChat();
    brandTrigger.setAttribute('data-message', '; ask me anything!');

    const nameEl = brandTrigger.querySelector('.name');
    if (nameEl) nameEl.textContent = 'Ask Orange';

    const aiWrapper = document.createElement('div');
    aiWrapper.className = 'orange-ai-wrapper';
    aiWrapper.innerHTML = `
        <div class="orange-ai-box">
            <div class="orange-scan-bar" aria-hidden="true"></div>
            <div class="ai-header-row">
                <span>Orange</span>
                <button class="ai-close-btn" type="button">Esc</button>
            </div>
            <div class="ai-output" aria-live="polite"></div>
            <div class="ai-input-row">
                <input type="text" class="ai-input" placeholder="Ask me about Sanju, his work, or the site..." />
            </div>
        </div>
    `;

    topBar.insertAdjacentElement('afterend', aiWrapper);
    document.dispatchEvent(new Event('orange-chat-mounted'));

    const outputEl = aiWrapper.querySelector('.ai-output');
    const inputEl = aiWrapper.querySelector('.ai-input');
    const closeBtn = aiWrapper.querySelector('.ai-close-btn');

    function toggleAI(forceOpen) {
        if (typeof pauseRedirect === 'function') pauseRedirect();
        if (isDesktopInlineChat()) {
            const shouldOpen = forceOpen !== undefined ? forceOpen : !isInlineChatOpen;
            aiWrapper.classList.remove('open');
            brandTrigger.classList.remove('chat-open');
            if (shouldOpen) openInlineChat();
            else closeInlineChat();
            return;
        }
        if (isInlineChatOpen) closeInlineChat();
        const isOpen = forceOpen !== undefined ? forceOpen : !aiWrapper.classList.contains('open');
        if (isOpen) {
            aiWrapper.classList.add('open');
            brandTrigger.classList.add('chat-open');
            if (!outputEl.textContent) {
                typeAIMessage("Hey—I'm Orange. Want the quick tour, a project story, or something oddly specific?", outputEl);
            }
            clearTimeout(mobileChatFocusTimer);
            mobileChatFocusTimer = setTimeout(() => {
                mobileChatFocusTimer = null;
                if (aiWrapper.classList.contains('open')) inputEl.focus();
            }, 200);
        } else {
            activeQueryId++;
            clearTimeout(mobileChatFocusTimer);
            mobileChatFocusTimer = null;
            cancelPendingChatTimers();
            aiWrapper.classList.remove('open');
            brandTrigger.classList.remove('chat-open');
            inputEl.blur();
            if (Orange.state.isThinking) Orange.setThinking?.(false);
            aiWrapper.querySelector('.orange-ai-box')?.classList.remove('is-thinking', 'is-sending', 'is-streaming', 'reply-settled');
            outputEl.classList.remove('is-typing');
        }
    }
    window.Orange.chat.open = () => toggleAI(true);
    window.Orange.chat.close = () => toggleAI(false);

    const chatHistory = [];

    async function handleQuery(queryText, targetOutput = outputEl, sourceInput = inputEl) {
        if (typeof pauseRedirect === 'function') pauseRedirect();
        const cleanQuery = queryText.trim();
        if (!cleanQuery) return;
        sourceInput.value = '';

        const queryId = ++activeQueryId;
        const isInline = targetOutput.classList.contains('inline-chat-reply');
        const isStillOpen = () => isInline ? isInlineChatOpen : aiWrapper.classList.contains('open');
        const writeReply = (text, options = {}) => {
            if (queryId !== activeQueryId || !isStillOpen()) return;
            typeAIMessage(text, targetOutput, options);
        };

        startThinkingUI(targetOutput);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: cleanQuery,
                    currentPage: window.location.pathname,
                    history: chatHistory,
                    siteContext: {
                        totalVisits: window.SITE_TOTAL_VISITS ?? null,
                        liveVisitors: window.SITE_LIVE_VISITORS ?? 1,
                        season: document.documentElement.dataset.season || 'default',
                        theme: document.documentElement.dataset.theme || 'light',
                        currentPage: window.location.pathname
                    }
                })
            });
            if (queryId !== activeQueryId || !isStillOpen()) return;
            if (res.ok) {
                const data = await res.json();
                if (queryId !== activeQueryId || !isStillOpen()) return;
                if (data.text && !data.text.includes('circuits blinked')) {
                    chatHistory.push({ role: 'user', text: cleanQuery });
                    chatHistory.push({ role: 'model', text: data.text });
                    const actions = Array.isArray(data.actions) && data.actions.length
                        ? data.actions
                        : (data.nav ? [{ type: 'navigate', target: data.nav }] : []);
                    writeReply(data.text, { actions });
                    executeOrangeActions(actions);
                    return;
                }
            }
        } catch (err) {}

        if (queryId !== activeQueryId || !isStillOpen()) return;

        const localMatch = getAIReply(cleanQuery);
        if (localMatch) {
            const actions = Array.isArray(localMatch.actions) && localMatch.actions.length
                ? localMatch.actions
                : (localMatch.nav ? [{ type: 'navigate', target: localMatch.nav }] : []);
            localReplyTimer = setTimeout(() => {
                localReplyTimer = null;
                if (queryId !== activeQueryId || !isStillOpen()) return;
                writeReply(localMatch.text, { actions });
                executeOrangeActions(actions);
            }, 340);
            return;
        }

        try {
            const aiRes = await fetch('https://text.pollinations.ai/openai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'openai',
                    messages: [
                        {
                            role: 'system',
                            content: "You are Orange, Sanju Singh's warm, observant studio buddy who lives on his design and frontend portfolio. Speak like a concise witty friend showing a visitor around, never like a customer-support bot. Answer accurately in 1-2 natural sentences (max 320 chars). Start with '; ' or ': '. No markdown bolding (**), emojis, or generic AI-assistant phrasing."
                        },
                        { role: 'user', content: cleanQuery }
                    ]
                })
            });
            if (queryId !== activeQueryId || !isStillOpen()) return;
            const aiData = await aiRes.json();
            if (queryId !== activeQueryId || !isStillOpen()) return;
            let reply = aiData?.choices?.[0]?.message?.content?.trim();
            if (reply) {
                reply = reply.replace(/\*\*/g, '').replace(/\s+/g, ' ');
                if (!reply.startsWith(':') && !reply.startsWith(';')) reply = `; ${reply}`;
                writeReply(reply);
                return;
            }
        } catch (fallbackErr) {}

        writeReply("; My connection hiccupped—ask me that one more time!", { isError: true });
    }

    brandTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAI();
    });
    const askBtn = document.getElementById('askOrange404Btn');
    if (askBtn) askBtn.addEventListener('click', () => toggleAI(true));
    closeBtn.addEventListener('click', () => toggleAI(false));
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleQuery(inputEl.value);
        }
    });
    if (inlineChat) {
        inlineChat.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = inlineChat.input.value;
                inlineChat.input.value = '';
                handleQuery(query, inlineChat.reply, inlineChat.input);
            }
        });
    }
}

window.Orange.chat.init = initOrangeAI;
window.Orange.chat.isOpen = () => isInlineChatOpen || Boolean(document.querySelector('.orange-ai-wrapper.open'));
window.Orange.chat.getPinTarget = () => isInlineChatOpen ? { x: pinX, y: pinY } : null;
window.Orange.chat.executeActions = executeOrangeActions;
window.Orange.chat.resetPage = resetOrangePage;
window.Orange.getPinTarget = () => window.Orange.chat.getPinTarget();
window.executeOrangeActions = executeOrangeActions;

document.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
    if (e.key === '/' && activeTag !== 'input' && activeTag !== 'textarea') {
        e.preventDefault();
        const brandTrigger = document.querySelector('.frame-31');
        if (brandTrigger) brandTrigger.click();
    } else if (e.key === 'Escape') {
        closeInlineChat();
        const wrapper = document.querySelector('.orange-ai-wrapper.open');
        if (wrapper) {
            const closeBtn = wrapper.querySelector('.ai-close-btn');
            if (closeBtn) closeBtn.click();
        }
    }
});

(function forceOrangeEmotions() {
    document.addEventListener('input', (e) => {
        if (Orange.state.isThinking) return;
        if (e.target instanceof Element && e.target.matches('.ai-input, .inline-chat-input, #noteMessage')) {
            const match = Orange.detectMood?.(e.target.value);
            if (match && typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression(match.m, 1800);
            }
        }
    });
})();
