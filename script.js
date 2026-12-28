'use strict';

const MOBILE_MAX_WIDTH = 1179;     // same breakpoint as style.css
const TYPING_SPEED = 35;           // ms per character

// English is the text in index.html. A key missing here falls back to English.
// The red letters of the titles, read in menu order, spell a word:
// English "Hero" (HEllo, pRojects, cOntact), Vietnamese "CODE" (c in chào, ồ in hồ, d in dự, ệ in hệ).
// "accent-letter" colors only the letter; its Vietnamese marks keep the title color.
const VIETNAMESE = {
    'nav.about': 'GIỚI THIỆU',
    'nav.resume': 'HỒ SƠ',
    'nav.projects': 'DỰ ÁN',
    'nav.contact': 'LIÊN HỆ',
    'about.title': 'Xin <span class="accent">c</span>hào',
    'about.subtitle': 'Tôi là ai & tôi làm gì',
    'about.intro': 'Tôi là DevOps Engineer có chuyên môn về hạ tầng cloud, tự động hóa, bảo mật và tích hợp/triển khai liên tục (CI/CD). Tôi chuyên xây dựng các hệ thống dễ mở rộng với Docker, Kubernetes và nhiều nền tảng cloud khác nhau.',
    'about.motto': 'Đã thất bại bao nhiêu lần? Hãy để hôm nay tốt hơn hôm qua, và thật sự tạo nên khác biệt.',
    'resume.title': 'H<span class="accent-letter">ồ</span> sơ',
    'projects.title': '<span class="accent">D</span>ự án',
    'denied.subtitle': 'Truy cập bị từ chối',
    'denied.message': 'Bạn không có quyền truy cập tài nguyên này.',
    'contact.title': 'Liên h<span class="accent-letter">ệ</span>',
    'contact.location': 'Bắc Ninh | Hà Nội - Việt Nam',
    'footer.powered': 'Vận hành và bảo mật bởi <a href="#">S3</a>',
    'footer.call': 'Gọi',
    'footer.write': 'Email',
    'footer.follow': 'Theo dõi',
    'label.language': 'Switch to English',
    'label.theme': 'Chế độ tối',
};

/* ---------- Saved choices (localStorage throws when the browser blocks it) ---------- */
function loadSetting(key) {
    try {
        return localStorage.getItem(key);
    } catch (e) {
        return null;
    }
}

// value null forgets the choice
function saveSetting(key, value) {
    try {
        if (value === null) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, value);
        }
    } catch (e) {
        // The choice still applies until the page is closed
    }
}

/* ---------- Theme: follows the browser/system, unless the visitor picked the other one ---------- */
function initTheme() {
    const root = document.documentElement;
    const toggle = document.getElementById('theme-toggle');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function setTheme(theme) {
        root.dataset.theme = theme;
        toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }

    setTheme(root.dataset.theme);  // already chosen by the inline script in index.html

    toggle.addEventListener('click', () => {
        const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        const systemTheme = systemDark.matches ? 'dark' : 'light';
        setTheme(theme);
        // Back on the system theme: forget the choice, so it follows the system again
        saveSetting('theme', theme === systemTheme ? null : theme);
    });

    systemDark.addEventListener('change', (e) => {
        if (!loadSetting('theme')) setTheme(e.matches ? 'dark' : 'light');
    });
}

/* ---------- Language: English, unless the visitor picked Vietnamese ---------- */
function initLanguage() {
    const textElements = document.querySelectorAll('[data-i18n]');
    const labelElements = document.querySelectorAll('[data-i18n-label]');
    const english = {};
    let onChange = () => {};

    textElements.forEach((el) => { english[el.dataset.i18n] = el.innerHTML; });
    labelElements.forEach((el) => { english[el.dataset.i18nLabel] = el.getAttribute('aria-label'); });

    function setLanguage(lang) {
        const texts = lang === 'vi' ? { ...english, ...VIETNAMESE } : english;

        document.documentElement.lang = lang;
        textElements.forEach((el) => { el.innerHTML = texts[el.dataset.i18n]; });
        labelElements.forEach((el) => { el.setAttribute('aria-label', texts[el.dataset.i18nLabel]); });
    }

    if (loadSetting('lang') === 'vi') setLanguage('vi');

    document.getElementById('lang-toggle').addEventListener('click', () => {
        const lang = document.documentElement.lang === 'vi' ? 'en' : 'vi';
        setLanguage(lang);
        saveSetting('lang', lang);
        onChange();
    });

    return { onChange(callback) { onChange = callback; } };
}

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
        img.src = 'images/IMG_B3.webp';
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
    let onChange = () => {};

    function showPage(page) {
        navLinks.forEach((link) => link.classList.toggle('active', link.dataset.page === page));
        sections.forEach((section) => { section.hidden = section.id !== `page-${page}`; });
        onChange();
    }

    document.querySelectorAll('[data-page]').forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            showPage(trigger.dataset.page);
        });
    });

    return { onChange(callback) { onChange = callback; } };
}

/* ---------- Typing effect on the About description ---------- */
function initTyping() {
    const page = document.getElementById('page-about');
    const description = page.querySelector('.description');
    const paragraphs = Array.from(description.querySelectorAll('p'));
    let texts = paragraphs.map((p) => p.textContent);
    let started = false;
    let timer = null;
    let resume = null;  // set while typing is paused because another page is open

    // Keep the text for layout, but make it invisible until it is typed
    paragraphs.forEach((p) => { p.style.visibility = 'hidden'; });

    function typeParagraph(index) {
        if (index >= paragraphs.length) return;

        const p = paragraphs[index];
        const text = texts[index];
        let i = 0;

        // Reserve the full height so the layout does not shift while typing
        p.style.minHeight = p.offsetHeight + 'px';
        p.textContent = '';
        p.style.visibility = 'visible';
        p.classList.add('typing-cursor');

        function typeNext() {
            if (page.hidden) {
                resume = typeNext;
                return;
            }
            if (i < text.length) {
                p.textContent += text.charAt(i);
                i++;
                timer = setTimeout(typeNext, TYPING_SPEED);
            } else {
                finishParagraph(p);
                typeParagraph(index + 1);
            }
        }
        typeNext();
    }

    function finishParagraph(p) {
        p.style.visibility = 'visible';
        p.style.minHeight = '';
        p.classList.remove('typing-cursor');
    }

    function start() {
        started = true;
        typeParagraph(0);
    }

    if (window.innerWidth <= MOBILE_MAX_WIDTH) {
        // Mobile/tablet: wait until 30% of the description is on screen
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                observer.disconnect();
                start();
            }
        }, { threshold: 0.3 });

        observer.observe(description);
    } else {
        start();
    }

    return {
        // The paragraphs now hold the full text in another language
        handleLanguageChange() {
            texts = paragraphs.map((p) => p.textContent);
            if (!started) return;  // not typed yet: the new text will be typed later

            clearTimeout(timer);
            resume = null;
            paragraphs.forEach(finishParagraph);
        },

        // Back on the About page: continue from the same character
        handlePageChange() {
            if (page.hidden || !resume) return;

            const typeNext = resume;
            resume = null;
            typeNext();
        },

        // Re-measure the reserved height after a resize
        updateReservedHeight() {
            if (page.hidden) return;  // a hidden paragraph cannot be measured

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
        },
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
initTheme();
initAvatar();

const language = initLanguage();   // before typing, so the right language is typed
const typing = initTyping();
const navigation = initNavigation();
navigation.onChange(typing.handlePageChange);
language.onChange(typing.handleLanguageChange);
initViewportChange(typing.updateReservedHeight);
