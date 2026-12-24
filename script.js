const pageCache = new Map();
let navigationTransitionQueue = Promise.resolve();
let countdownTimer = null;
let redirectPaused = false;

async function prefetchPage(url) {
    try {
        const cleanUrl = new URL(url, window.location.origin).href;
        if (pageCache.has(cleanUrl) || cleanUrl === window.location.href) return;
        const res = await fetch(cleanUrl);
        if (res.ok) {
            const text = await res.text();
            pageCache.set(cleanUrl, text);
        }
    } catch (e) {}
}

async function navigateToPage(destination, pushToHistory = true) {
    clearInterval(countdownTimer);
    const targetUrl = new URL(destination, window.location.origin).href;

    try {
        let htmlText = pageCache.get(targetUrl);
        if (!htmlText) {
            const response = await fetch(targetUrl);
            if (!response.ok) throw new Error('Fetch failed');
            htmlText = await response.text();
            pageCache.set(targetUrl, htmlText);
        }

        const parser = new DOMParser();
        const newDoc = parser.parseFromString(htmlText, 'text/html');

        const updateDOM = () => {
            window.Orange?.beforeNavigate?.();
            document.title = newDoc.title;
            document.body.innerHTML = newDoc.body.innerHTML;
            if (pushToHistory) {
                window.history.pushState({}, '', destination);
            }
            window.Orange?.afterNavigate?.();
            window.initSlingshotGame?.();
            window.scrollTo(0, 0);

            initNotesWall();
            init404Timer();
            initChoreographedReveals();
            initInteractivePolish();
        };

        const transitionWork = navigationTransitionQueue.then(async () => {
            if (!document.startViewTransition) {
                updateDOM();
                return;
            }
            const transition = document.startViewTransition(updateDOM);
            transition.ready.catch(() => {});
            transition.updateCallbackDone.catch(() => {});
            await transition.finished.catch(() => {});
        });
        navigationTransitionQueue = transitionWork.catch(() => {});
        await transitionWork.catch((error) => {
            console.warn('SPA view transition failed; applying the page update directly.', error);
            updateDOM();
        });
    } catch (err) {
        window.location.href = destination;
    }
}
window.navigateToPage = navigateToPage;

window.addEventListener('popstate', () => {
    navigateToPage(window.location.href, false);
});

function pauseRedirect() {
    redirectPaused = true;
    const statusEl = document.getElementById('redirectStatus');
    if (statusEl) statusEl.textContent = "Auto-teleport paused while you explore.";
}
window.pauseRedirect = pauseRedirect;

function init404Timer() {
    clearInterval(countdownTimer);
    const countEl = document.getElementById('countdownNum');
    if (!countEl) return;
    let countdownSeconds = 8;
    redirectPaused = false;
    countdownTimer = setInterval(() => {
        const currentCountEl = document.getElementById('countdownNum');
        if (!currentCountEl || redirectPaused) return;
        countdownSeconds--;
        if (countdownSeconds <= 0) {
            clearInterval(countdownTimer);
            navigateToPage('index.html');
        } else {
            currentCountEl.textContent = countdownSeconds;
        }
    }, 1000);
}

function decorateInteractiveTargets() {
    const navBar = document.querySelector('.nav-bar');
    if (navBar && !navBar.querySelector('a[href="notes.html"]')) {
        const notesLink = document.createElement('a');
        notesLink.href = 'notes.html';
        notesLink.className = 'nav-tab';
        notesLink.textContent = 'Notes';
        const aboutLink = navBar.querySelector('a[href="about.html"]');
        if (aboutLink) navBar.insertBefore(notesLink, aboutLink);
        else navBar.appendChild(notesLink);
    }
    const currentPath = window.location.pathname.toLowerCase();
    const isCaseStudyPage = Boolean(document.querySelector('.case-study'));
    document.querySelectorAll('.nav-bar .nav-tab').forEach(tab => {
        const href = (tab.getAttribute('href') || '').toLowerCase();
        const pageName = href.replace('.html', '');
        tab.classList.remove('active');
        const isIndexPath = /(?:^|\/)index(?:_?2)?(?:\.html)?$/.test(currentPath);
        if (pageName === 'index' && (currentPath === '/' || isIndexPath || isCaseStudyPage)) {
            tab.classList.add('active');
        } else if (pageName !== 'index' && pageName && currentPath.includes(pageName)) {
            tab.classList.add('active');
        }
    });

    const footer = document.querySelector('.footer');
    if (footer && !footer.querySelector('.resume-link')) {
        const resumeLink = document.createElement('a');
        resumeLink.href = 'https://drive.google.com/file/d/1BJoCYxxwaykLaQPHFt-SVwH2qJW_7W2Y/view?usp=drive_link';
        resumeLink.target = '_blank';
        resumeLink.rel = 'noopener';
        resumeLink.className = 'footer-link resume-link';
        resumeLink.textContent = 'Resume';
        resumeLink.setAttribute('data-message', '; grab my CV / resume!');
        footer.insertBefore(resumeLink, footer.children[1] || null);
    }

    const veloImg = document.querySelector('.velo-image');
    if (veloImg && !veloImg.hasAttribute('data-message')) veloImg.setAttribute('data-message', ': Campus EV rides & 3D branding');
    const navWork = document.querySelector('a[href="index.html"].nav-tab');
    if (navWork && !navWork.hasAttribute('data-message')) navWork.setAttribute('data-message', ': Selected case studies');
    const navSide = document.querySelector('a[href="sidequest.html"].nav-tab');
    if (navSide && !navSide.hasAttribute('data-message')) navSide.setAttribute('data-message', '; WebGL & 3D experiments');
    const navNotes = document.querySelector('a[href="notes.html"].nav-tab');
    if (navNotes && !navNotes.hasAttribute('data-message')) navNotes.setAttribute('data-message', '; Public visitor wall');
    const navAbout = document.querySelector('a[href="about.html"].nav-tab');
    if (navAbout && !navAbout.hasAttribute('data-message')) navAbout.setAttribute('data-message', ': Meet the human behind me');
}
window.decorateInteractiveTargets = decorateInteractiveTargets;


let doodleStrokes = [];
let doodleActiveColor = '#1A1918';
let doodleActiveSize = 2;
let currentDoodleStroke = null;
let notesResizeBound = false;
let memoryNotesCache = null;
let notesFetchPromise = null;
let lastRenderedNotes = null;
let lastNotesColCount = null;

function escapeHTML(str) {
    return (str || '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
}

function fetchCloudNotesSilent() {
    if (!window.Orange?.firebaseUrl) return Promise.resolve(null);
    if (notesFetchPromise) return notesFetchPromise;

    notesFetchPromise = fetch(`${window.Orange.firebaseUrl.replace(/\/$/, '')}/notes.json`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
            notesFetchPromise = null;
            if (data && typeof data === 'object' && !data.error) {
                const cloudNotes = Object.values(data)
                    .filter(item => item && typeof item === 'object')
                    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
                const merged = [...cloudNotes, ...(window.Orange.starterNotes || [])];
                memoryNotesCache = merged;
                try {
                    localStorage.setItem('sanju_cloud_notes_v1', JSON.stringify(merged));
                } catch (e) {}
                return merged;
            }
            return null;
        })
        .catch(() => {
            notesFetchPromise = null;
            return null;
        });

    return notesFetchPromise;
}

function drawSmoothStroke(context, stroke, width, height, scaleFactor = 1) {
    const points = stroke.points;
    if (!points.length) return;
    context.strokeStyle = stroke.color;
    context.lineWidth = stroke.size * scaleFactor;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    if (points.length === 1) {
        const x = points[0].x * width;
        const y = points[0].y * height;
        context.moveTo(x, y);
        context.lineTo(x + 0.01, y + 0.01);
    } else {
        context.moveTo(points[0].x * width, points[0].y * height);
        for (let i = 1; i < points.length - 1; i++) {
            const middleX = ((points[i].x + points[i + 1].x) / 2) * width;
            const middleY = ((points[i].y + points[i + 1].y) / 2) * height;
            context.quadraticCurveTo(points[i].x * width, points[i].y * height, middleX, middleY);
        }
        const lastPoint = points[points.length - 1];
        context.lineTo(lastPoint.x * width, lastPoint.y * height);
    }
    context.stroke();
}

function resizeAndRedrawDoodle() {
    const canvas = document.getElementById('doodleCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * pixelRatio);
    canvas.height = Math.round(rect.height * pixelRatio);
    const context = canvas.getContext('2d');
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    doodleStrokes.forEach(stroke => drawSmoothStroke(context, stroke, rect.width, rect.height, 1));
}

function syncNoteSubmitState() {
    const message = document.getElementById('noteMessage');
    const submitButton = document.getElementById('submitNoteBtn');
    if (!message || !submitButton) return;
    submitButton.classList.toggle('is-muted', !message.value.trim() && doodleStrokes.length === 0);
}

function setNoteComposerOpen(isOpen) {
    const composer = document.getElementById('noteComposer');
    if (!composer) return;
    composer.classList.toggle('open', isOpen);
    composer.classList.toggle('is-open', isOpen);
    composer.setAttribute('aria-hidden', String(!isOpen));
    if (!isOpen) return;
    if (document.getElementById('pane-draw') && !document.getElementById('pane-draw').classList.contains('is-hidden')) {
        requestAnimationFrame(resizeAndRedrawDoodle);
    } else {
        const message = document.getElementById('noteMessage');
        if (message) {
            setTimeout(() => {
                if (composer.classList.contains('is-open')) message.focus();
            }, 140);
        }
    }
}

function setNoteComposerTab(tab) {
    const writeSelected = tab === 'write';
    const tabWrite = document.getElementById('tab-write');
    const tabDraw = document.getElementById('tab-draw');
    const paneWrite = document.getElementById('pane-write');
    const paneDraw = document.getElementById('pane-draw');
    if (!tabWrite || !tabDraw || !paneWrite || !paneDraw) return;
    tabWrite.classList.toggle('is-active', writeSelected);
    tabDraw.classList.toggle('is-active', !writeSelected);
    tabWrite.setAttribute('aria-selected', String(writeSelected));
    tabDraw.setAttribute('aria-selected', String(!writeSelected));
    paneWrite.classList.toggle('is-hidden', !writeSelected);
    paneDraw.classList.toggle('is-hidden', writeSelected);
    paneWrite.setAttribute('aria-hidden', String(!writeSelected));
    paneDraw.setAttribute('aria-hidden', String(writeSelected));
    if (!writeSelected) {
        requestAnimationFrame(resizeAndRedrawDoodle);
    } else {
        document.getElementById('noteMessage')?.focus();
    }
}

function getNotesColumnCount() {
    if (window.innerWidth <= 620) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
}

function renderNotesColumns(notesArray, enterTimestamp = null) {
    const col1 = document.getElementById('notesCol1');
    const col2 = document.getElementById('notesCol2');
    const col3 = document.getElementById('notesCol3');
    if (!col1 || !col2 || !col3) return;

    const trigger = document.getElementById('openComposerBtn');
    const cols = [col1, col2, col3];
    const activeCount = getNotesColumnCount();
    lastRenderedNotes = notesArray;
    lastNotesColCount = activeCount;

    cols.forEach(col => {
        col.innerHTML = '';
    });
    if (trigger) col1.appendChild(trigger);

    const hoverTilts = ['-0.45deg', '0.45deg'];
    const colCardCounts = [0, 0, 0];

    notesArray.forEach((note, index) => {
        const colIdx = index % activeCount;
        const tilt = hoverTilts[colCardCounts[colIdx] % hoverTilts.length];
        colCardCounts[colIdx] += 1;

        const isNew = enterTimestamp !== null && note.timestamp === enterTimestamp;
        const article = document.createElement('article');
        article.className = `note-card${isNew ? ' note-card--enter' : ''}`;
        article.style.setProperty('--hover-tilt', tilt);

        const authorName = escapeHTML(note.author || 'Anonymous');
        const doodle = note.doodle
            ? `<div class="note-sketch"><img src="${escapeHTML(note.doodle)}" alt="Sketch by ${authorName}" class="note-card-doodle" decoding="async" /></div>`
            : '';
        const text = note.text
            ? `<p class="note-card-text">${escapeHTML(note.text)}</p>`
            : '';

        article.innerHTML = `
            <svg class="paper-grain" aria-hidden="true"><rect width="100%" height="100%" filter="url(#memo-paper-grain)" /></svg>
            ${doodle}${text}
            <footer class="note-footer">
                <span class="note-card-author">${authorName}</span>
            </footer>
        `;
        cols[colIdx].appendChild(article);
    });
}

async function loadAllNotes(enterTimestamp = null) {
    const col1 = document.getElementById('notesCol1');
    const col2 = document.getElementById('notesCol2');
    const col3 = document.getElementById('notesCol3');
    if (!col1 || !col2 || !col3) return;

    const starterNotes = window.Orange?.starterNotes || [];
    const persistedCloud = JSON.parse(localStorage.getItem('sanju_cloud_notes_v1') || 'null');
    const localSaved = JSON.parse(localStorage.getItem('sanju_visitor_notes') || '[]');
    const instantNotes = memoryNotesCache || persistedCloud || (localSaved.length ? [...localSaved, ...starterNotes] : null);

    if (instantNotes && instantNotes.length > 0) {
        renderNotesColumns(instantNotes, enterTimestamp);
    } else {
        const trigger = document.getElementById('openComposerBtn');
        const cols = [col1, col2, col3];
        const activeCount = getNotesColumnCount();
        cols.forEach(col => {
            col.innerHTML = '';
        });
        if (trigger) col1.appendChild(trigger);
        cols.slice(0, activeCount).forEach(col => {
            const skel = document.createElement('article');
            skel.className = 'note-card note-skeleton';
            col.appendChild(skel);
        });
    }

    const freshNotes = await fetchCloudNotesSilent();
    if (freshNotes) {
        renderNotesColumns(freshNotes, enterTimestamp);
    }
}

function initNotesWall() {
    const canvas = document.getElementById('doodleCanvas');
    if (!canvas) return;
    loadAllNotes();

    if (canvas.dataset.bound !== 'true') {
        canvas.dataset.bound = 'true';
        canvas.addEventListener('pointerdown', (event) => {
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            event.preventDefault();
            canvas.setPointerCapture(event.pointerId);
            currentDoodleStroke = {
                color: doodleActiveColor,
                size: doodleActiveSize,
                points: [{
                    x: (event.clientX - rect.left) / rect.width,
                    y: (event.clientY - rect.top) / rect.height
                }]
            };
            doodleStrokes.push(currentDoodleStroke);
            syncNoteSubmitState();
            resizeAndRedrawDoodle();
        });

        canvas.addEventListener('pointermove', (event) => {
            if (!currentDoodleStroke) return;
            event.preventDefault();
            const rect = canvas.getBoundingClientRect();
            currentDoodleStroke.points.push({
                x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
                y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
            });
            resizeAndRedrawDoodle();
        });

        const finishStroke = () => {
            currentDoodleStroke = null;
        };
        canvas.addEventListener('pointerup', finishStroke);
        canvas.addEventListener('pointercancel', finishStroke);
        canvas.addEventListener('lostpointercapture', finishStroke);
    }

    if (!notesResizeBound) {
        window.addEventListener('resize', () => {
            const composer = document.getElementById('noteComposer');
            const drawPane = document.getElementById('pane-draw');
            if (composer && composer.classList.contains('is-open') && drawPane && !drawPane.classList.contains('is-hidden')) {
                resizeAndRedrawDoodle();
            }
            if (lastRenderedNotes && getNotesColumnCount() !== lastNotesColCount && document.getElementById('notesGrid')) {
                renderNotesColumns(lastRenderedNotes);
            }
        });
        notesResizeBound = true;
    }
}

document.addEventListener('click', async (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    if (target.closest('#openComposerBtn')) {
        setNoteComposerOpen(true);
        showCursorSpeech('; write something cool!', 1600, ';');
        return;
    }

    if (target.closest('#closeComposer')) {
        setNoteComposerOpen(false);
        return;
    }
    const composer = document.getElementById('noteComposer');
    if (composer && target === composer) {
        setNoteComposerOpen(false);
        return;
    }

    if (target.closest('#tab-write')) {
        setNoteComposerTab('write');
        return;
    }

    if (target.closest('#tab-draw')) {
        setNoteComposerTab('draw');
        return;
    }

    const swatch = target.closest('.ink-swatch');
    if (swatch) {
        doodleActiveColor = swatch.dataset.color;
        document.querySelectorAll('.ink-swatch').forEach(button => {
            button.classList.toggle('is-active', button === swatch);
        });
        return;
    }

    const sizeButton = target.closest('[data-size]');
    if (sizeButton) {
        doodleActiveSize = parseFloat(sizeButton.dataset.size);
        document.querySelectorAll('[data-size]').forEach(button => {
            button.classList.toggle('is-active', button === sizeButton);
        });
        return;
    }

    if (target.closest('#clearDoodle')) {
        doodleStrokes = [];
        currentDoodleStroke = null;
        resizeAndRedrawDoodle();
        syncNoteSubmitState();
        return;
    }

    if (target.closest('#undoDoodle')) {
        doodleStrokes.pop();
        currentDoodleStroke = null;
        resizeAndRedrawDoodle();
        syncNoteSubmitState();
        return;
    }

    const link = target.closest('a');
    if (!link || link.classList.contains('frame-31') || link.hostname !== window.location.hostname || link.target === '_blank' || link.href.includes('#') || link.href.startsWith('mailto:')) return;
    e.preventDefault();
    navigateToPage(link.href);
});

document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'noteMessage') syncNoteSubmitState();
});

document.addEventListener('submit', async (e) => {
    if (e.target && e.target.id === 'noteForm') {
        e.preventDefault();
        const form = e.target;
        const textEl = document.getElementById('noteMessage');
        const authorEl = document.getElementById('noteAuthor');
        const textVal = textEl ? textEl.value.trim() : '';
        const authorVal = (authorEl && authorEl.value.trim()) ? authorEl.value.trim() : 'Anonymous';

        let doodleVal = null;
        if (doodleStrokes.length) {
            const exportCanvas = document.createElement('canvas');
            exportCanvas.width = 560;
            exportCanvas.height = 248;
            const ectx = exportCanvas.getContext('2d');
            doodleStrokes.forEach(stroke => drawSmoothStroke(ectx, stroke, 560, 248, 1.25));
            doodleVal = exportCanvas.toDataURL('image/png');
        }

        if (!textVal && !doodleVal) {
            syncNoteSubmitState();
            return;
        }

        const submitBtn = document.getElementById('submitNoteBtn');
        if (submitBtn) {
            submitBtn.textContent = 'Posting...';
            submitBtn.disabled = true;
        }

        const newEntry = {
            text: textVal,
            author: authorVal,
            doodle: doodleVal,
            timestamp: Date.now()
        };

        const localSaved = JSON.parse(localStorage.getItem('sanju_visitor_notes') || '[]');
        localSaved.unshift(newEntry);
        localStorage.setItem('sanju_visitor_notes', JSON.stringify(localSaved));

        try {
            if (window.Orange?.firebaseUrl) {
                const response = await fetch(`${window.Orange.firebaseUrl.replace(/\/$/, '')}/notes.json`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newEntry)
                });
                if (!response.ok) throw new Error(`Firebase post failed with status ${response.status}`);
            }
        } catch (error) {
            const remainingLocalNotes = JSON.parse(localStorage.getItem('sanju_visitor_notes') || '[]')
                .filter(note => note.timestamp !== newEntry.timestamp);
            localStorage.setItem('sanju_visitor_notes', JSON.stringify(remainingLocalNotes));
            memoryNotesCache = null;
            if (submitBtn) {
                submitBtn.textContent = 'Post note';
                submitBtn.disabled = false;
            }
            syncNoteSubmitState();
            showCursorSpeech(': note could not be posted; please try again', 2400, ';');
            console.error('Unable to post visitor note to Firebase.', error);
            return;
        }

        form.reset();
        doodleStrokes = [];
        currentDoodleStroke = null;
        setNoteComposerTab('write');
        setNoteComposerOpen(false);
        resizeAndRedrawDoodle();

        if (submitBtn) {
            submitBtn.textContent = 'Post note';
            submitBtn.disabled = false;
        }

        syncNoteSubmitState();
        const cachedCloudNotes = JSON.parse(localStorage.getItem('sanju_cloud_notes_v1') || 'null');
        const previousNotes = memoryNotesCache || cachedCloudNotes || [...localSaved.slice(1), ...(window.Orange?.starterNotes || [])];
        memoryNotesCache = [
            newEntry,
            ...previousNotes.filter(note => note.timestamp !== newEntry.timestamp)
        ];
        showCursorSpeech(': yay! your note is on the wall!', 2400, ';');
        await loadAllNotes(newEntry.timestamp);
    }
});

document.addEventListener('keydown', (e) => {
    const composer = document.getElementById('noteComposer');
    if (!composer || !composer.classList.contains('is-open')) return;
    if (e.key === 'Escape') setNoteComposerOpen(false);
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('noteForm').requestSubmit();
    }
});

window.Orange.chat.init();
initNotesWall();
init404Timer();

let revealObserver = null;

function initChoreographedReveals() {
    if (revealObserver) revealObserver.disconnect();

    const targets = document.querySelectorAll(
        '.heading h1, .heading h2, .nav-bar, .project-card, .case-study > *, .lost-card'
    );

    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -20px 0px'
    });

    targets.forEach((el, index) => {
        el.classList.remove('is-visible');
        el.classList.add('reveal-item');
        const delay = Math.min(index * 15, 90);
        el.style.transitionDelay = `${delay}ms`;
        revealObserver.observe(el);
    });
}

initChoreographedReveals();

function initInteractivePolish() {
    document.querySelectorAll('.cs-image').forEach(img => {
        if (!img.hasAttribute('data-message')) {
            img.setAttribute('data-message', ': click to inspect full screen');
        }
    });

    document.querySelectorAll('a[href^="mailto:"], a[href*="mail.google.com"]').forEach(emailLink => {
        emailLink.setAttribute('data-message', '; click to copy email');
        if (emailLink.dataset.copyBound === 'true') return;
        emailLink.dataset.copyBound = 'true';

        emailLink.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const email = 'isanjukatariya@gmail.com';
            navigator.clipboard.writeText(email).then(() => {
                const originalText = emailLink.textContent;
                emailLink.textContent = 'copied: isanjukatariya@gmail.com ✓';
                emailLink.style.color = 'var(--accent)';
                showCursorSpeech('; email copied to clipboard!', 2400, ';');
                impulseCursorScale(1.3, 0.75);
                setTimeout(() => {
                    emailLink.textContent = originalText;
                    emailLink.style.color = '';
                }, 2400);
            });
        });
    });
}

let lightboxEl = null;

function ensureLightbox() {
    if (document.querySelector('.lightbox-overlay')) {
        lightboxEl = document.querySelector('.lightbox-overlay');
        return lightboxEl;
    }
    lightboxEl = document.createElement('div');
    lightboxEl.className = 'lightbox-overlay';
    lightboxEl.setAttribute('data-message', '; click anywhere or press esc to close');
    lightboxEl.innerHTML = `
        <img class="lightbox-img" src="" alt="Full screen preview" />
        <span class="lightbox-hint">: ESC OR CLICK TO CLOSE</span>
    `;
    document.body.appendChild(lightboxEl);

    lightboxEl.addEventListener('click', () => {
        lightboxEl.classList.remove('open');
        hideCursorSpeech();
    });
    return lightboxEl;
}

document.addEventListener('click', (e) => {
    const zoomImg = e.target.closest('.cs-image');
    if (zoomImg) {
        const box = ensureLightbox();
        const preview = box.querySelector('.lightbox-img');
        preview.src = zoomImg.src;
        box.classList.add('open');
        impulseCursorScale(1.25, 0.8);
        showCursorSpeech('; full-res view — click anywhere to close', 2200, ';');
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxEl && lightboxEl.classList.contains('open')) {
        lightboxEl.classList.remove('open');
    }
});

initInteractivePolish();
