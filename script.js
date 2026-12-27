'use strict';

const MOBILE_MAX_WIDTH = 1179;     // same breakpoint as style.css
const TYPING_SPEED = 35;           // ms per character

/* ---------- Avatar: click to flip, 5 quick clicks show a special photo ---------- */
function initAvatar() {
    const SPECIAL_CLICKS = 5;
    const EFFECT_DURATION = 2000;  // ms, same as flipAnimation in style.css
    const CLICK_RESET_DELAY = 2000;

    const profileImage = document.querySelector('.profile-image');
    const flipCard = document.querySelector('.flip-card');
    const specialCard = document.querySelector('.flip-card-special');

    let clickCount = 0;
    let clickResetTimer = null;
    let isShowingSpecial = false;

    // Loaded on the first click so it is ready by the fifth
    function loadSpecialImage() {
        if (specialCard.querySelector('img')) return;

        const img = document.createElement('img');
        img.src = '/images/IMG_B3.webp';
        img.alt = 'Nguyễn Thế Vân';
        specialCard.appendChild(img);
    }

    function flip() {
        flipCard.classList.add('flipping');
        profileImage.classList.add('flipping');

        setTimeout(() => {
            flipCard.classList.remove('flipping');
            profileImage.classList.remove('flipping');
        }, EFFECT_DURATION);
    }

    function showSpecial() {
        isShowingSpecial = true;
        flipCard.classList.remove('flipping');
        specialCard.classList.add('active');
        profileImage.classList.add('flipping');

        setTimeout(() => {
            isShowingSpecial = false;
            specialCard.classList.remove('active');
            profileImage.classList.remove('flipping');
        }, EFFECT_DURATION);
    }

    function handleClick() {
        clickCount++;
        loadSpecialImage();

        clearTimeout(clickResetTimer);
        clickResetTimer = setTimeout(() => { clickCount = 0; }, CLICK_RESET_DELAY);

        if (clickCount >= SPECIAL_CLICKS) {
            clickCount = 0;
            showSpecial();
        } else if (!isShowingSpecial) {
            flip();
        }
    }

    profileImage.addEventListener('click', handleClick);
    profileImage.addEventListener('touchend', (e) => {
        e.preventDefault();        // stops the browser from also firing a click
        handleClick();
    });
}

/* ---------- Navigation: data-page="x" shows the section with id="page-x" ---------- */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');

    function showPage(page) {
        navLinks.forEach((link) => link.classList.toggle('active', link.dataset.page === page));
        sections.forEach((section) => { section.hidden = section.id !== `page-${page}`; });
    }

    document.querySelectorAll('[data-page]').forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            showPage(trigger.dataset.page);
        });
    });
}

/* ---------- Typing effect on the About description ---------- */
function typeWriter(element, text, onDone) {
    let i = 0;

    // Reserve the full height so the layout does not shift while typing
    element.style.minHeight = element.offsetHeight + 'px';
    element.textContent = '';
    element.style.visibility = 'visible';
    element.classList.add('typing-cursor');

    function typeNext() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(typeNext, TYPING_SPEED);
        } else {
            element.classList.remove('typing-cursor');
            element.style.minHeight = '';
            onDone();
        }
    }
    typeNext();
}

// Returns a function that re-measures the reserved height after a resize
function initTyping() {
    const description = document.querySelector('#page-about .description');
    const paragraphs = Array.from(description.querySelectorAll('p'));
    const texts = paragraphs.map((p) => p.textContent);

    // Keep the text for layout, but make it invisible until it is typed
    paragraphs.forEach((p) => { p.style.visibility = 'hidden'; });

    function typeParagraph(index) {
        if (index >= paragraphs.length) return;
        typeWriter(paragraphs[index], texts[index], () => typeParagraph(index + 1));
    }

    if (window.innerWidth <= MOBILE_MAX_WIDTH) {
        // Mobile/tablet: wait until 30% of the description is on screen
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                observer.disconnect();
                typeParagraph(0);
            }
        }, { threshold: 0.3 });

        observer.observe(description);
    } else {
        typeParagraph(0);
    }

    return function updateReservedHeight() {
        paragraphs.forEach((p, index) => {
            if (!p.classList.contains('typing-cursor')) return;

            // Measure the full text in a hidden copy of the paragraph
            const probe = document.createElement('div');
            probe.style.cssText = window.getComputedStyle(p).cssText;
            probe.style.position = 'absolute';
            probe.style.visibility = 'hidden';
            probe.style.minHeight = '0';
            probe.textContent = texts[index];
            document.body.appendChild(probe);
            p.style.minHeight = probe.offsetHeight + 'px';
            probe.remove();
        });
    };
}

/* ---------- Resize / rotation ---------- */
function initViewportChange(updateReservedHeight) {
    const ROTATION_RATIO_CHANGE = 0.3; // a bigger width/height change is treated as a rotation

    let resizeTimer = null;
    let lastRatio = window.innerWidth / window.innerHeight;

    function handleRotation() {
        updateReservedHeight();
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    }

    window.addEventListener('orientationchange', () => setTimeout(handleRotation, 100));

    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            const ratio = window.innerWidth / window.innerHeight;

            if (Math.abs(ratio - lastRatio) > ROTATION_RATIO_CHANGE) {
                handleRotation();
            } else {
                updateReservedHeight();
            }
            lastRatio = ratio;
        }, 200);
    });
}

// Loaded with "defer", so the document is already parsed here
initAvatar();
initNavigation();
initViewportChange(initTyping());
