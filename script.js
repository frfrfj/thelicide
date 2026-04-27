/* ============================================================
   THELICIDE — Main Script
   ============================================================ */


/* ─── CONSTANTS ─────────────────────────────────────────────── */

const PAGES_WITH_VIDEO = [2, 3, 4, 5, 6, 8, 9];
const INTRO_DELAY_MS = 3000;   // Time on Page 1 before auto-advance
const TEXT_FADEOUT_MS = 8000;   // Time before Page 2 tagline fades


/* ─── AUDIO ELEMENTS ─────────────────────────────────────────── */

const bgMusic = document.getElementById('bg-music');
const clickSound = document.getElementById('click-sound');


/* ─── PAGE NAVIGATION ────────────────────────────────────────── */

/**
 * Hides all pages, then reveals the requested page.
 * Also rewinds + plays any video attached to that page.
 */
function showPage(pageNumber) {
    // Hide every page
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show the target page
    document.getElementById(`page-${pageNumber}`).classList.add('active');

    // HIDE persistent logo on Page 1, show it on others
    const logo = document.querySelector('.persistent-logo');
    if (logo) {
        logo.style.display = (pageNumber === 1) ? 'none' : 'block';
    }

    // Stop background music AFTER Page 9 (i.e., on Page 10) or when restarting (Page 1)
    if (pageNumber > 9 || pageNumber === 1) {
        if (bgMusic) {
            bgMusic.pause();
            bgMusic.currentTime = 0;
        }
    }

    // If this page has a video, restart and play it
    if (PAGES_WITH_VIDEO.includes(pageNumber)) {
        playPageVideo(pageNumber);
    }
}

/**
 * Finds the video inside a given page and plays it from the start.
 */
function playPageVideo(pageNumber) {
    const video = document.querySelector(`#page-${pageNumber} video`);
    if (!video) return;

    video.currentTime = 0;

    // For Page 2, wait 2 seconds before playing
    if (pageNumber === 2) {
        setTimeout(() => {
            video.play().catch(() => { });
        }, 4000);
    } else {
        video.play().catch(() => { });
    }
}


/* ─── AUDIO HELPERS ──────────────────────────────────────────── */

/**
 * Starts the background music on the first user interaction.
 * Removes itself once music begins (so it only fires once).
 */
function startBackgroundMusic() {
    if (!bgMusic) return;

    // If already playing, don't do anything
    if (!bgMusic.paused) return;

    bgMusic.volume = 0.4;

    // Play returns a promise in modern browsers
    const playPromise = bgMusic.play();

    if (playPromise !== undefined) {
        playPromise.then(() => {
            console.log('Background music started successfully.');
        }).catch(error => {
            console.log('Background music playback failed or was blocked:', error);
            // This is common if the user hasn't interacted yet
        });
    }
}

/**
 * Plays the click sound effect from the beginning.
 */
function playClickSound() {
    if (!clickSound) return;

    clickSound.currentTime = 0;
    clickSound.play().catch(() => {
        console.log('Click sound blocked by browser.');
    });
}


/* ─── INITIALISATION ─────────────────────────────────────────── */

window.addEventListener('DOMContentLoaded', () => {

    // 1. Start background music and "kick" videos on first user interaction
    const unlockAudio = () => {
        if (bgMusic) {
            bgMusic.load();
            startBackgroundMusic();
        }

        // Also "kick" any currently active video to ensure they play on mobile
        const activeVideo = document.querySelector('.page.active video');
        if (activeVideo) {
            activeVideo.play().catch(() => { });
        }
    };
    document.addEventListener('click', unlockAudio, { once: true });
    document.addEventListener('touchstart', unlockAudio, { once: true });


    // 2. Play click sound on every button press
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', playClickSound);
    });

    // 3. Page 4 overlay — click anywhere to advance to Page 5
    const page4Overlay = document.getElementById('page-4-click');
    if (page4Overlay) {
        page4Overlay.addEventListener('click', () => {
            playClickSound();
            showPage(5);
        });
    }

    // 4. Auto-advance from Page 1 → Page 2 after the intro delay
    setTimeout(() => showPage(2), INTRO_DELAY_MS);

    // 5. Fade out the tagline text on Page 2 after a few seconds
    setTimeout(() => {
        const textRow = document.querySelector('.text-row');
        if (textRow) textRow.classList.add('fade-out');
    }, TEXT_FADEOUT_MS);

    // 6. Persistent Logo — click to restart (Page 1)
    const persistentLogo = document.querySelector('.persistent-logo');
    if (persistentLogo) {
        persistentLogo.addEventListener('click', () => {
            playClickSound();
            showPage(1);
        });
    }

});
