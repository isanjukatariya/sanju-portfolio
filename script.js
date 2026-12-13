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


let hasDrawnDoodle = false;
let doodleStrokeColor = getActiveAccentColor();
let doodleHistory = [];
let memoryNotesCache = null;
let notesFetchPromise = null;

function escapeHTML(str) {
    return (str || '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
}

function fetchCloudNotesSilent() {
    if (!window.Orange.firebaseUrl) return Promise.resolve(null);
    if (notesFetchPromise) return notesFetchPromise;

    notesFetchPromise = fetch(`${window.Orange.firebaseUrl.replace(/\/$/, '')}/notes.json`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
            notesFetchPromise = null;
            if (data && typeof data === 'object' && !data.error) {
                const cloudNotes = Object.values(data)
                    .filter(item => item && typeof item === 'object')
                    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
                const merged = [...cloudNotes, ...window.Orange.starterNotes];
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

async function loadAllNotes() {
    const notesContainer = document.getElementById('notesListContainer');
    if (!notesContainer) return;

    function renderNotesList(notesArray) {
        notesContainer.innerHTML = notesArray.map(n => `
            <article class="note-card">
                <div class="note-card-body">
                    ${n.text ? `<p class="note-card-text">${escapeHTML(n.text)}</p>` : ''}
                    ${n.doodle ? `<img src="${n.doodle}" alt="Visitor doodle" class="note-card-doodle" decoding="async" />` : ''}
                </div>
                <span class="note-card-author">${escapeHTML(n.author || 'Anonymous')}</span>
            </article>
        `).join('');
    }

    const persistedCloud = JSON.parse(localStorage.getItem('sanju_cloud_notes_v1') || 'null');
    const localSaved = JSON.parse(localStorage.getItem('sanju_visitor_notes') || '[]');
    const instantNotes = memoryNotesCache || persistedCloud || (localSaved.length ? [...localSaved, ...window.Orange.starterNotes] : null);

    if (instantNotes && instantNotes.length > 0) {
        renderNotesList(instantNotes);
    } else {
        notesContainer.innerHTML = `
            <article class="note-card note-skeleton"></article>
            <article class="note-card note-skeleton"></article>
        `;
    }

    const freshNotes = await fetchCloudNotesSilent();
    if (freshNotes) {
        renderNotesList(freshNotes);
    }
}

function initNotesWall() {
    const canvas = document.getElementById('doodleCanvas');
    if (!canvas) return;
    loadAllNotes();

    

    if (canvas.dataset.bound === 'true') return;
    canvas.dataset.bound = 'true';

    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function saveCanvasState() {
        doodleHistory.push(canvas.toDataURL());
        if (doodleHistory.length > 15) doodleHistory.shift();
    }

    function getCanvasPos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    canvas.addEventListener('mousedown', (e) => {
        saveCanvasState();
        isDrawing = true;
        hasDrawnDoodle = true;
        const pos = getCanvasPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        const pos = getCanvasPos(e);
        const brushEl = document.getElementById('brushSize');
        ctx.strokeStyle = doodleStrokeColor;
        ctx.lineWidth = brushEl ? parseFloat(brushEl.value) : 2;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    window.addEventListener('mouseup', () => { isDrawing = false; });

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        saveCanvasState();
        isDrawing = true;
        hasDrawnDoodle = true;
        const pos = getCanvasPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!isDrawing) return;
        const pos = getCanvasPos(e);
        const brushEl = document.getElementById('brushSize');
        ctx.strokeStyle = doodleStrokeColor;
        ctx.lineWidth = brushEl ? parseFloat(brushEl.value) : 2;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    }, { passive: false });

    window.addEventListener('touchend', () => { isDrawing = false; });
}

document.addEventListener('click', async (e) => {
    const openBtn = e.target.closest('#openComposerBtn');
    if (openBtn) {
        const composer = document.getElementById('noteComposer');
        if (composer) {
            const isOpen = composer.classList.toggle('open');
            openBtn.textContent = isOpen ? '- Click to hide' : '+ New note';
            
            if (isOpen) {
                initNotesWall();
                showCursorSpeech('; write something cool!', 1600, ';');
                const msgInput = document.getElementById('noteMessage');
                if (msgInput) setTimeout(() => msgInput.focus(), 200);
            } else {
                showCursorSpeech(': maybe next time!', 1200, ':');
            }
        }
        return;
    }

    if (e.target.closest('#closeComposer')) {
        const composer = document.getElementById('noteComposer');
        const openBtn = document.getElementById('openComposerBtn');
        if (composer) composer.classList.remove('open');
        if (openBtn) openBtn.textContent = '+ New note';
        return;
    }
    if (e.target.closest('#toggleDoodleBtn')) {
        const doodleWrapper = document.getElementById('doodlePadWrapper');
        const doodleArrow = document.getElementById('doodleArrow');
        if (doodleWrapper) {
            const isOpen = doodleWrapper.classList.toggle('open');
            if (doodleArrow) doodleArrow.textContent = isOpen ? '▾' : '▸';
            initNotesWall();
        }
        return;
    }

    const swatch = e.target.closest('.color-swatch');
    if (swatch) {
        document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        doodleStrokeColor = getComputedStyle(swatch).backgroundColor;
        return;
    }

    if (e.target.closest('#clearDoodle')) {
        const canvas = document.getElementById('doodleCanvas');
        if (canvas) {
            canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
            hasDrawnDoodle = false;
            doodleHistory = [];
        }
        return;
    }

    if (e.target.closest('#undoDoodle')) {
        const canvas = document.getElementById('doodleCanvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (doodleHistory.length === 0) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                hasDrawnDoodle = false;
            } else {
                const lastState = doodleHistory.pop();
                const img = new Image();
                img.onload = () => {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);
                };
                img.src = lastState;
            }
        }
        return;
    }

    const link = e.target.closest('a');
    if (!link || link.classList.contains('frame-31') || link.hostname !== window.location.hostname || link.target === '_blank' || link.href.includes('#') || link.href.startsWith('mailto:')) return;
    e.preventDefault();
    navigateToPage(link.href);
});

document.addEventListener('submit', async (e) => {
    if (e.target && e.target.id === 'noteForm') {
        e.preventDefault();
        const textEl = document.getElementById('noteMessage');
        const authorEl = document.getElementById('noteAuthor');
        const canvas = document.getElementById('doodleCanvas');
        const textVal = textEl ? textEl.value.trim() : '';
        const authorVal = (authorEl && authorEl.value.trim()) ? authorEl.value.trim() : 'Anonymous';
        const doodleVal = (hasDrawnDoodle && canvas) ? canvas.toDataURL('image/png') : null;

        if (!textVal && !doodleVal) {
            showCursorSpeech('; write or draw something first!', 1800, ';');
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

        if (window.Orange.firebaseUrl) {
            try {
                await fetch(`${window.Orange.firebaseUrl.replace(/\/$/, '')}/notes.json`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newEntry)
                });
            } catch (err) {}
        }

        e.target.reset();
        if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        hasDrawnDoodle = false;
        doodleHistory = [];

        const doodleWrapper = document.getElementById('doodlePadWrapper');
        const doodleArrow = document.getElementById('doodleArrow');
        const composer = document.getElementById('noteComposer');
        if (doodleWrapper) doodleWrapper.classList.remove('open');
        if (doodleArrow) doodleArrow.textContent = '▸';
        if (composer) composer.classList.remove('open');

        if (submitBtn) {
            submitBtn.textContent = 'Post note ↗';
            submitBtn.disabled = false;
        }

        memoryNotesCache = null;
        showCursorSpeech(': yay! your note is on the wall!', 2400, ';');
        await loadAllNotes();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const composer = document.getElementById('noteComposer');
        if (composer && composer.classList.contains('open')) {
            composer.classList.remove('open');
            const openBtn = document.getElementById('openComposerBtn');
            if (openBtn) openBtn.textContent = '+ New note';
        }
    }
});

window.Orange.chat.init();
initNotesWall();
init404Timer();

let revealObserver = null;

function initChoreographedReveals() {
    if (revealObserver) revealObserver.disconnect();

    const targets = document.querySelectorAll(
        '.heading h1, .heading h2, .nav-bar, .project-card, .case-study > *, .note-card, .lost-card'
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



