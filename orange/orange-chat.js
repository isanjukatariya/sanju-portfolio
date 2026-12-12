window.Orange.chat = window.Orange.chat || {};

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
            <div class="inline-chat-reply" aria-live="polite"></div>
            <input type="text" class="inline-chat-input" placeholder="ask orange anything... " autocomplete="off" spellcheck="false" />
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

    clearTimeout(inlineChatArmTimer);
    inlineChatArmTimer = setTimeout(() => {
        if (!isInlineChatOpen) return;
        dismissOriginX = mouseX;
        dismissOriginY = mouseY;
        isMoveDismissArmed = true;
    }, 250);
    inlineChat.input.focus();
}

function closeInlineChat() {
    if (!isInlineChatOpen) return;
    isInlineChatOpen = false;
    isMoveDismissArmed = false;
    clearTimeout(inlineChatArmTimer);
    clearInterval(aiTypeInterval);
    aiTypeInterval = null;
    const inlineChat = ensureInlineChat();
    if (inlineChat) inlineChat.input.blur();
    if (cursor) cursor.classList.remove('cursor-inline-chat');
    magnetTarget = null;
    document.body.classList.remove('orange-inline-chat-open');
    const brandTrigger = document.querySelector('.frame-31');
    if (brandTrigger) brandTrigger.classList.remove('chat-open');
}

document.addEventListener('click', (e) => {
    if (!isInlineChatOpen) return;
    const target = e.target instanceof Element ? e.target : null;
    if (target && !target.closest('.orange-inline-chat, .frame-31')) closeInlineChat();
});

function typeAIMessage(text, outputEl) {
    clearInterval(aiTypeInterval);
    outputEl.textContent = '';
    let i = 0;
    setCursorMood('thinking');
    aiTypeInterval = setInterval(() => {
        if (i < text.length) {
            outputEl.textContent += text.charAt(i);
            if (outputEl.classList.contains('inline-chat-reply')) {
                outputEl.scrollTop = outputEl.scrollHeight;
            }
            if (i % 3 === 0) eyeVelX += (Math.random() - 0.5) * 2.2;
            i++;
        } else {
            clearInterval(aiTypeInterval);
            setCursorMood('happy', 900);
        }
    }, 18);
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
    projects: () => document.querySelector('.body-content'),
    slingshot: () => document.querySelector('.footer-game'),
    footer: () => document.querySelector('.footer'),
    notes: () => document.querySelector('.notes-section, #noteComposer'),
    about_photo: () => document.querySelector('.about-photo-main'),
    hero_title: () => document.querySelector('.hero-title'),
    my_name: () => document.querySelector('.my-name'),
    slingshot_hint: () => document.querySelector('.footer-game-hint')
};

function findProjectCard(page) {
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
    const allowedMoods = new Set(['happy', 'love', 'angry', 'dizzy', 'shades', 'sleep', 'starstruck', 'cool', 'wink']);
    actions.forEach((action) => {
        if (!action || typeof action !== 'object') return;
        if (action.type === 'set_theme') {
            if (['dark', 'light', 'winter', 'default', undefined].includes(action.preset)
                && ['accent', 'bg', 'text'].every((key) => action[key] === undefined || /^#[\da-f]{6}$/i.test(action[key]))) {
                setThemeAction(action);
            }
        } else if (action.type === 'navigate' && allowedPages.has(action.target)) {
            setTimeout(() => {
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
            if (action.command === 'helium') {
                const bodyElement = document.body;
                const rootElement = document.documentElement;
                const previousMode = window.isHeliumMode;
                const previousBodyCursor = [bodyElement.style.getPropertyValue('cursor'), bodyElement.style.getPropertyPriority('cursor')];
                const previousRootCursor = [rootElement.style.getPropertyValue('cursor'), rootElement.style.getPropertyPriority('cursor')];
                window.isHeliumMode = true;
                window.heliumX = cursorX || mouseX;
                window.heliumY = cursorY || mouseY;
                bodyElement.style.setProperty('cursor', 'crosshair', 'important');
                rootElement.style.setProperty('cursor', 'crosshair', 'important');
                if (typeof window.setOrangeExpression === 'function') window.setOrangeExpression('surprised', 0, '!');
                showCursorSpeech('; helium mode! click to pop me!', 2200, '!');
                saveUndo(() => {
                    window.isHeliumMode = previousMode;
                    if (previousBodyCursor[0]) bodyElement.style.setProperty('cursor', previousBodyCursor[0], previousBodyCursor[1]);
                    else bodyElement.style.removeProperty('cursor');
                    if (previousRootCursor[0]) rootElement.style.setProperty('cursor', previousRootCursor[0], previousRootCursor[1]);
                    else rootElement.style.removeProperty('cursor');
                    if (typeof window.setOrangeExpression === 'function') window.setOrangeExpression('normal');
                });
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
        return reply("; I'm Orange! I'm Sanju's interactive square AI companion.", []);
    }
    if (/\b(velo|mobility|scooter)\b/.test(q)) {
        return reply(": Velo is Sanju's smart campus EV mobility app with <15s QR unlock, live dock radar, pause-ride mode, and Blender 3D branding.", []);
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
    if (/\b(side quest|sidequest|webgl|shader|akatsuki)\b/.test(q)) {
        return reply("; Taking you to Side Quests—where the WebGL shaders and Three.js experiments live!", [{ type: 'navigate', target: 'sidequest.html' }]);
    }
    if (/\b(sanju|his stack|his skills|hire|internship|freelance|contact sanju)\b/.test(q)) {
        return reply("; Sanju Singh is a UI/UX & Product Designer and CSE undergrad ('28) skilled in Figma, Framer, Blender, React, and Three.js. Reach him at isanjukatariya@gmail.com!", []);
    }
    return null;
}

function initOrangeAI() {
    decorateInteractiveTargets();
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
            <div class="ai-header-row">
                <span>Orange</span>
                <button class="ai-close-btn" type="button">Esc</button>
            </div>
            <div class="ai-output" aria-live="polite"></div>
            <div class="ai-input-row">
                <input type="text" class="ai-input" placeholder="Ask about Sanju's work, stack, or experience..." />
            </div>
        </div>
    `;

    topBar.insertAdjacentElement('afterend', aiWrapper);
    document.dispatchEvent(new Event('orange-chat-mounted'));

    const outputEl = aiWrapper.querySelector('.ai-output');
    const inputEl = aiWrapper.querySelector('.ai-input');
    const closeBtn = aiWrapper.querySelector('.ai-close-btn');

    function toggleAI(forceOpen) {
        pauseRedirect();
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
                typeAIMessage("Hey, ask me anything about Sanju's projects, stack, or background.", outputEl);
            }
            setTimeout(() => inputEl.focus(), 200);
        } else {
            aiWrapper.classList.remove('open');
            brandTrigger.classList.remove('chat-open');
            inputEl.blur();
        }
    }
    window.Orange.chat.open = () => toggleAI(true);
    window.Orange.chat.close = () => toggleAI(false);

    const chatHistory = [];

    function navigateAfterAIReply(nav, delay, targetOutput) {
        setTimeout(() => {
            if (targetOutput.classList.contains('inline-chat-reply')) closeInlineChat();
            navigateToPage(nav);
        }, delay);
    }

    async function handleQuery(queryText, targetOutput = outputEl, sourceInput = inputEl) {
        pauseRedirect();
        const cleanQuery = queryText.trim();
        if (!cleanQuery) return;
        sourceInput.value = '';
        const writeReply = (text) => {
            if (targetOutput.classList.contains('inline-chat-reply') && !isInlineChatOpen) return;
            typeAIMessage(text, targetOutput);
        };
        if (typeof window.setOrangeExpression === 'function') {
            window.setOrangeExpression('thinking');
        }
        targetOutput.textContent = '; thinking...';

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
            if (res.ok) {
                const data = await res.json();
                if (data.text && !data.text.includes('circuits blinked')) {
                    chatHistory.push({ role: 'user', text: cleanQuery });
                    chatHistory.push({ role: 'model', text: data.text });
                    writeReply(data.text);
                    const actions = Array.isArray(data.actions) && data.actions.length
                        ? data.actions
                        : (data.nav ? [{ type: 'navigate', target: data.nav }] : []);
                    executeOrangeActions(actions);
                    return;
                }
            }
        } catch (err) {}

        const localMatch = getAIReply(cleanQuery);
        if (localMatch) {
            writeReply(localMatch.text);
            const actions = Array.isArray(localMatch.actions) && localMatch.actions.length
                ? localMatch.actions
                : (localMatch.nav ? [{ type: 'navigate', target: localMatch.nav }] : []);
            executeOrangeActions(actions);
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
                            content: "Your name is Orange, the witty AI square on UI/UX Designer & Frontend Dev Sanju Singh's portfolio. Answer ANY question the user asks (general knowledge, coding, science, UX, math, anime, or about Sanju) accurately, fast, and concisely in 1-2 sentences (max 320 chars). Start with '; ' or ': '. No markdown bolding (**)."
                        },
                        { role: 'user', content: cleanQuery }
                    ]
                })
            });
            const aiData = await aiRes.json();
            let reply = aiData?.choices?.[0]?.message?.content?.trim();
            if (reply) {
                reply = reply.replace(/\*\*/g, '').replace(/\s+/g, ' ');
                if (!reply.startsWith(':') && !reply.startsWith(';')) reply = `; ${reply}`;
                writeReply(reply);
                return;
            }
        } catch (fallbackErr) {}

        writeReply("; My connection hiccupped—ask me that one more time!");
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
    if (activeTag === 'input' || activeTag === 'textarea') {
        eyeVelX += (Math.random() - 0.5) * 4;
        eyeVelY = 1.8;
        impulseCursorScale(1.12, 0.9);
    }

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
    function getMood(t) {
        t = (t || '').toLowerCase();
        if (/\b(masterpiece|genius|goat|insane|mindblown|10\/10|s-tier)\b/.test(t)) return { m: 'starstruck', e: '★' };
if (/\b(bruh|rip|404|crashed|dead|skull|nah)\b/.test(t)) return { m: 'deadpan', e: '×' };
if (/\b(boss|swag|smooth|clean|clutch|pro|chad)\b/.test(t)) return { m: 'shades', e: '✦' };
if (/\b(sus|suspicious|really\?|cap|doubt|hmm)\b/.test(t)) return { m: 'sideeye', e: '👀' };
if (/\b(haha|lol|lmao|rofl|funny|joke|hehe)\b/.test(t)) return { m: 'giggle', e: '♪' };
if (/\b(please|pls|plz|beg|pretty please|hire me)\b/.test(t)) return { m: 'pleading', e: '🥺' };
if (/\b(easy|ez|obviously|of course|naturally)\b/.test(t)) return { m: 'smug', e: '😏' };
if (/\b(calm|peace|relax|chill|breathe|zen)\b/.test(t)) return { m: 'zen', e: '~' };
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
        if (/\b(shocked|omg|no way|unbelievable|wtf|!)\b/.test(t)) return { m: 'shock', e: '!' };
        if (/\b(confused|huh|idk|what|why|how|\?)\b/.test(t)) return { m: 'confused', e: '?' };
        if (/\b(hi|hello|hey|happy|good|great|nice|coffee)\b/.test(t)) return { m: 'happy', e: '✦' };
        return null;
    }

    // 1. Instantly react as the user types letters into the chat box
    document.addEventListener('input', (e) => {
        if (e.target.matches('.ai-input, .inline-chat-input, #noteMessage')) {
            const match = getMood(e.target.value);
            if (match && typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression(match.m, 2200, match.e);
            }
        }
    });

    // 2. Instantly react to whatever Orange replies with
    const observedChatReplies = new WeakSet();
    const chatObserver = new MutationObserver((records) => {
        records.forEach((record) => {
            const node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
            const out = node && node.closest('.ai-output, .inline-chat-reply');
            if (!out || !out.textContent) return;
            const match = getMood(out.textContent);
            if (match && typeof window.setOrangeExpression === 'function') {
                window.setOrangeExpression(match.m, 2800, match.e);
            }
        });
    });

    function observeChatReplies() {
        document.querySelectorAll('.ai-output, .inline-chat-reply').forEach((out) => {
            if (observedChatReplies.has(out)) return;
            observedChatReplies.add(out);
            chatObserver.observe(out, { childList: true, subtree: true, characterData: true });
        });
    }

    setTimeout(() => {
        observeChatReplies();
    }, 1500);
    document.addEventListener('orange-chat-mounted', observeChatReplies);
})();