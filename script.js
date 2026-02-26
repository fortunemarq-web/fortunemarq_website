document.addEventListener("DOMContentLoaded", () => {
    // 0. PRELOADER
    initPreloader();

    // 1. SMOOTH SCROLL SETUP (LENIS) - Desktop & Mobile
    const lenis = new Lenis({ 
        lerp: 0.1, 
        smoothWheel: true,
        smoothTouch: true, // Enable smooth scrolling on mobile/touch devices
        touchMultiplier: 2, // Increase touch sensitivity for better mobile experience
        duration: 1.2, // Animation duration
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) // Smooth easing
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    gsap.registerPlugin(ScrollTrigger);

    // 2. MOBILE MENU TOGGLE
    const toggle = document.querySelector('.header-toggle');
    const menu = document.querySelector('.mobile-menu');
    const menuLinks = document.querySelectorAll('.m-link');
    
    if(toggle && menu) {
        // Initial state
        gsap.set(menuLinks, { x: -30, opacity: 0 });
        
        toggle.addEventListener('click', () => {
            document.body.classList.toggle('menu-open');
            menu.classList.toggle('is-active');
            
            if(menu.classList.contains('is-active')) {
                document.body.style.overflow = 'hidden';
                
                // Fast stagger animation
                gsap.to(menuLinks, {
                    x: 0, 
                    opacity: 1, 
                    duration: 0.3, 
                    stagger: 0.04, 
                    ease: "power2.out"
                });
            } else {
                document.body.style.overflow = '';
                
                // Quick exit
                gsap.to(menuLinks, { 
                    x: -20, 
                    opacity: 0, 
                    duration: 0.15, 
                    ease: "power2.in"
                });
            }
        });
        
        // Close when linking
        menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                document.body.classList.remove('menu-open');
                menu.classList.remove('is-active');
                document.body.style.overflow = '';
                gsap.set(menuLinks, { x: -30, opacity: 0 });
            });
        });
    }

    // 3. PAGE SPECIFIC LOGIC
    
    // A. INDEX PAGE (Home)
    if(document.getElementById('fmq-home-vision')) {
        initHeroAnimations();
        initHeroInteractions();
        initMission();
        initAbout(); // The standard about section on home
        if (document.querySelector('.sp-horiz-section')) {
            initServicesPage();
        }
        initResultsEngine(); 
        initFeaturedProjects(); 
        setupTextReveals();
    }
    
    // CREATIVE JOURNAL SECTION
    if (document.querySelector('.cj-section')) {
        initCreativeJournal();
    } 
    
    // B. SERVICES PAGE
    if(document.querySelector('.c-svc-section') || document.querySelector('.sp-hero')) {
        if (document.querySelector('.c-svc-section')) {
            initCinematicServices();
        }
        if(document.querySelector('.sp-hero')) {
            initServicesPage();
        }
        setupTextReveals();
    }

    // C. ABOUT PAGE (Cinematic - Old)
    if (document.getElementById('fmq-premium-about')) {
        initCinematicAbout();
    }

    // D. NEW ABOUT PAGE
    if (document.querySelector('.abt-hero')) {
        initNewAboutPage();
    }

    // E. CONTACT PAGE
    if (document.querySelector('.ct-hero')) {
        initContactPage();
    }

    // Refresh ScrollTrigger after DOM settles
    setTimeout(() => ScrollTrigger.refresh(), 500);
    
    // Initialize Footer Animations
    initFooterAnimations();
    
    // Initialize Scroll Indicator
    initScrollIndicator(lenis);
});

/* =========================================
   HOME PAGE FUNCTIONS
   ========================================= */

function initHeroAnimations() {
    const root = document.getElementById('fmq-home-vision');
    if(!root) return;

    document.fonts.ready.then(() => {
        const titleEl = document.querySelector('.vh-title');
        
        gsap.set('.vh-badge', { y: 20, opacity: 0 });
        gsap.set('.vh-body', { y: 20, opacity: 0 });
        gsap.set('.vh-actions', { y: 20, opacity: 0 });
        gsap.set('.vh-trust', { y: 20, opacity: 0 });
        gsap.set('.sphere-scene', { scale: 0.8, opacity: 0 });

        const tl = gsap.timeline({ delay: 0.2 });

        tl.to('.vh-badge', { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" });
        tl.to('.vh-body', { y: 0, opacity: 1, duration: 0.8 }, "-=0.6")
          .to('.vh-line', { height: '100%', fromHeight: '0%', duration: 0.8 }, "-=0.8")
          .to('.vh-actions', { y: 0, opacity: 1, duration: 0.8 }, "-=0.6")
          .to('.vh-trust', { y: 0, opacity: 1, duration: 0.8 }, "-=0.6")
          .to('.sphere-scene', { opacity: 1, scale: window.innerWidth > 768 ? 0.85 : 0.6, duration: 1.5, ease: "back.out(0.8)" }, "-=1.0")
          .to('.visual-cap', { opacity: 1, duration: 0.5 }, "-=0.5")
          .to('.vh-scroll', { opacity: 1, duration: 0.5 }, "-=0.5");
    });
}


function initHeroInteractions() {
    if (window.matchMedia("(hover: hover)").matches) {
        const root = document.getElementById('fmq-home-vision');
        const scene = document.getElementById('sphere-scene');
        if (!root || !scene) return;
        
        root.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5);
            const y = (e.clientY / window.innerHeight - 0.5);
            gsap.to(scene, { rotationY: x * 15, rotationX: -y * 15, duration: 1, ease: "power2.out" });
            
            if(window.innerWidth > 991) {
                gsap.to('.vh-aurora-1', { x: x * 40, y: y * 40, duration: 2 });
                gsap.to('.vh-aurora-2', { x: -x * 40, y: -y * 40, duration: 2 });
            }
        });
    }
    
    // Initialize trust marquee with pause on hover/focus
    initTrustMarquee();
}

/* =========================================
   TRUST MARQUEE (Hero Section Only)
   ========================================= */
function initTrustMarquee() {
    const trustSection = document.querySelector('.vh-trust');
    const wrapper = trustSection?.querySelector('.trust-ticker-wrapper');
    const track = trustSection?.querySelector('.trust-ticker-track');
    const mask = trustSection?.querySelector('.trust-ticker-mask');
    
    if (!trustSection || !wrapper || !track || !mask) return;
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
        // Show static list if reduced motion is preferred - animation already disabled in CSS
        return;
    }
    
    // Wait for fonts to load and DOM to settle
    document.fonts.ready.then(() => {
        // Small delay to ensure layout is complete
        setTimeout(() => {
            // Calculate track width - content is duplicated so we need half for seamless loop
            const trackWidth = track.scrollWidth;
            const halfWidth = trackWidth / 2; // Since content is duplicated, move half for seamless loop
            
            // Set animation duration based on content width
            // Speed: approximately 40px per second for smooth, readable scroll
            const speed = 40; // pixels per second
            const duration = halfWidth / speed;
            
            // Apply animation duration via CSS custom property
            wrapper.style.setProperty('--marquee-duration', `${duration}s`);
            
            // Pause on hover (scoped to trust section only)
            trustSection.addEventListener('mouseenter', () => {
                wrapper.classList.add('is-paused');
            });
            
            trustSection.addEventListener('mouseleave', () => {
                wrapper.classList.remove('is-paused');
            });
            
            // Pause on keyboard focus for accessibility
            const allSpans = track.querySelectorAll('span');
            allSpans.forEach((el) => {
                // Make spans focusable for keyboard navigation
                el.setAttribute('tabindex', '0');
                el.setAttribute('role', 'text');
                
                el.addEventListener('focus', () => {
                    wrapper.classList.add('is-paused');
                });
                
                el.addEventListener('blur', () => {
                    wrapper.classList.remove('is-paused');
                });
            });
        }, 100);
    });
}

function initMission() {
    const statement = document.querySelector('.mp-statement');
    if (!statement) return;
    document.fonts.ready.then(() => {
        if (typeof SplitType !== 'undefined') {
            const split = new SplitType(statement, { types: 'lines, words' });
            const allWords = split.words;
            const normalWords = Array.from(allWords).filter(w => !w.closest('.txt-accent'));
            const accentWords = Array.from(allWords).filter(w => w.closest('.txt-accent'));

            gsap.set(normalWords, { opacity: 0.2, color: "#666" });
            gsap.set(accentWords, { opacity: 0.5, color: "#666" }); // Start accent words as grey

            const tl = gsap.timeline({
                scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 40%', scrub: 0.5 }
            });
            tl.to(normalWords, { opacity: 1, color: "#ffffff", stagger: 0.1 }, 0);
            tl.to(accentWords, { opacity: 1, color: "#42CA80", stagger: 0.1 }, 0.2); // Animate accent words to green
        }
    });

    // Logo chips entrance animation
    const logoChips = document.querySelectorAll('.logo-chip');
    if (logoChips.length > 0) {
        gsap.set(logoChips, { opacity: 0, y: 40, scale: 0.8 });
        
        gsap.to(logoChips, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: '.mp-logos-grid',
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    }
}

function initAbout() {
    if (!document.querySelector('.about-section')) return;
    const stats = document.querySelectorAll('.stat-num');
    stats.forEach(stat => {
        const target = +stat.getAttribute('data-target');
        gsap.to({ val: 0 }, {
            val: target, duration: 2.5, ease: "power2.out",
            scrollTrigger: { trigger: '.stats-minimal', start: "top 85%" },
            onUpdate: function() { stat.innerText = Math.floor(this.targets()[0].val); }
        });
    });
}

function initResultsEngine() {
    const section = document.querySelector('.res-sticky-viewport'); 
    const track = document.querySelector('.res-track');
    const cards = document.querySelectorAll('.res-card');
    const bar = document.querySelector('.res-bar');

    if (!section || !track) return;

    // Initialize lightbox for clickable images
    initResultsLightbox();

    ScrollTrigger.matchMedia({
        "(min-width: 992px)": function() {
            const totalWidth = track.scrollWidth;
            const viewWidth = window.innerWidth;
            const scrollDist = totalWidth - viewWidth;

            gsap.to(track, {
                x: -scrollDist, 
                ease: "none",
                scrollTrigger: {
                    trigger: section, 
                    pin: true,
                    scrub: 1,
                    start: "center center", 
                    end: () => "+=" + scrollDist
                }
            });

            cards.forEach(card => {
                const img = card.querySelector('img');
                if(img) {
                    gsap.to(img, {
                        xPercent: 10, 
                        ease: "none",
                        scrollTrigger: {
                            trigger: section,
                            start: "center center",
                            end: () => "+=" + scrollDist,
                            scrub: 1
                        }
                    });
                }
            });
        },
        "(max-width: 991px)": function() {
            track.addEventListener('scroll', () => {
                const maxScroll = track.scrollWidth - track.clientWidth;
                const current = track.scrollLeft;
                const progress = current / maxScroll;
                if(bar) bar.style.transform = `scaleX(${progress})`;
            });
        }
    });
}

function initResultsLightbox() {
    const lightbox = document.getElementById('resLightbox');
    const lightboxImage = lightbox?.querySelector('.res-lightbox-image');
    const lightboxTitle = lightbox?.querySelector('.res-lightbox-title');
    const lightboxClose = lightbox?.querySelector('.res-lightbox-close');
    const cards = document.querySelectorAll('.res-card[data-image]');

    if (!lightbox || !lightboxImage || !lightboxTitle) return;

    // Open lightbox on card click
    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();
            const imageSrc = card.getAttribute('data-image');
            const imageTitle = card.getAttribute('data-title');
            
            if (imageSrc) {
                lightboxImage.src = imageSrc;
                lightboxImage.alt = imageTitle || 'Result Image';
                lightboxTitle.textContent = imageTitle || '';
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    // Close lightbox
    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    // Close on overlay click
    const overlay = lightbox.querySelector('.res-lightbox-overlay');
    if (overlay) {
        overlay.addEventListener('click', closeLightbox);
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
}

function initFeaturedProjects() {
    const root = document.getElementById('featured-projects');
    if (!root) return;

    const head = root.querySelector('.fp-head');
    if (head) {
        gsap.from(head.children, {
            y: 40, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12,
            scrollTrigger: { trigger: root, start: "top 80%" }
        });
    }

    const cards = document.querySelectorAll('.fp-card');
    cards.forEach((card) => {
        const meta = card.querySelector('.fp-meta');
        const name = card.querySelector('.fp-name');
        const tag = card.querySelector('.fp-tag');
        const media = card.querySelector('.fp-media');

        const tl = gsap.timeline({
            scrollTrigger: { trigger: card, start: "top 80%" },
            defaults: { ease: "power3.out" }
        });

        tl.from(card, { y: 70, opacity: 0, rotateX: 8, transformOrigin: "top center", duration: 0.9 })
          .from([meta, name, tag], { y: 24, opacity: 0, stagger: 0.06, duration: 0.5 }, "-=0.45")
          .from(media, { y: 20, opacity: 0, duration: 0.6 }, "-=0.35")
          .add(() => card.classList.add('fp-in'), 0.1);
    });

    const vids = root.querySelectorAll('video.fp-video');
    vids.forEach(v => {
        v.muted = true; v.playsInline = true; v.loop = true;
        const p = v.play();
        if (p && typeof p.catch === 'function') { p.catch(e => console.log("Autoplay blocked", e)); }
    });
}

/* =========================================
   SERVICES PAGE FUNCTIONS
   ========================================= */

function initServicesPage() {
    // Call the new animation function if horizontal section exists
    if(document.querySelector('.sp-horiz-section')) {
        initServicesAnimations();
    }
}

function initServicesAnimations() {
    // ScrollTrigger.matchMedia() handles the logic switching automatically
    let mm = gsap.matchMedia();

    // 1. DESKTOP LOGIC (Min Width 992px)
    mm.add("(min-width: 992px)", () => {
        const track = document.querySelector('.sp-horiz-track');
        const section = document.querySelector('.sp-horiz-section');
        
        if(track && section) {
            const getScrollAmount = () => track.scrollWidth - window.innerWidth;
            
            gsap.to(track, {
                x: () => -getScrollAmount(),
                ease: "none",
                scrollTrigger: {
                    trigger: section,
                    pin: true,
                    scrub: 1,
                    start: "top top",
                    end: () => "+=" + getScrollAmount(),
                    invalidateOnRefresh: true,
                    anticipatePin: 1
                }
            });
        }
    });

    // 2. MOBILE LOGIC (Max Width 991px)
    mm.add("(max-width: 991px)", () => {
        // We add a subtle "scale down" effect to cards as they get covered
        const cards = gsap.utils.toArray('.fm-stack-card');
        
        cards.forEach((card, i) => {
            // Do not animate the last card
            if (i === cards.length - 1) return; 
            gsap.to(card, {
                scale: 0.93, 
                ease: "none",
                scrollTrigger: {
                    trigger: card,
                    start: "top top+=100", // Matches the sticky 'top' in CSS
                    end: "bottom top+=100", 
                    scrub: true
                }
            });
        });
    });

    // 2. Process Section Reveal
    const steps = document.querySelectorAll('.sp-step[data-reveal="fade"]');
    if(steps.length) {
        gsap.from(steps, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power2.out",
            scrollTrigger: {
                trigger: '.sp-process-grid',
                start: "top 80%"
            }
        });
    }

    // 3. Pricing Section Reveal
    const prices = document.querySelectorAll('.sp-pricing-card[data-reveal="fade"]');
    if(prices.length) {
        gsap.from(prices, {
            y: 60,
            opacity: 0,
            scale: 0.95,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: '.sp-pricing-grid',
                start: "top 75%"
            }
        });
    }

    // 4. Accordion Logic
    const accItems = document.querySelectorAll('.sp-acc-item');
    accItems.forEach(item => {
        const btn = item.querySelector('.sp-acc-btn');
        const panel = item.querySelector('.sp-acc-panel');
        
        if(btn && panel) {
            btn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close all
                accItems.forEach(i => {
                    i.classList.remove('active');
                    const p = i.querySelector('.sp-acc-panel');
                    if(p) {
                        gsap.to(p, { height: 0, duration: 0.3 });
                    }
                });

                // Open clicked if it wasn't active
                if(!isActive) {
                    item.classList.add('active');
                    gsap.set(panel, { height: "auto" }); 
                    const h = panel.offsetHeight; 
                    gsap.fromTo(panel, { height: 0 }, { height: h, duration: 0.3 });
                }
            });
        }
    });

    // 5. Hero Text Reveal
    if(typeof SplitType !== 'undefined') {
        document.fonts.ready.then(() => {
            const heroTitles = document.querySelectorAll('.sp-title[data-reveal="lines"]');
            if(heroTitles.length) {
                heroTitles.forEach(t => {
                    const split = new SplitType(t, { types: 'lines, words' });
                    gsap.from(split.lines, {
                        y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.2
                    });
                });
            }
        });
    }
}

function setupTextReveals() {
    document.fonts.ready.then(() => {
        if (typeof SplitType !== 'undefined') {
            const lineTargets = document.querySelectorAll('[data-reveal="lines"]');
            lineTargets.forEach(target => {
                const split = new SplitType(target, { types: 'lines, words' });
                gsap.from(split.lines, {
                    y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out",
                    scrollTrigger: { trigger: target, start: "top 85%" }
                });
            });
            const fadeTargets = document.querySelectorAll('.reveal-fade');
            fadeTargets.forEach(target => {
                gsap.from(target, {
                    y: 30, opacity: 0, duration: 1, ease: "power2.out",
                    scrollTrigger: { trigger: target, start: "top 90%" }
                });
            });
        }
    });
}

/* =========================================
   CINEMATIC PRELOADER
   ========================================= */
function initPreloader() {
    const preloader = document.getElementById('preloader');
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');
    const statusText = document.getElementById('status-text');
    
    if (!preloader) return;

    const statusMessages = [
        'LOADING ASSETS',
        'INITIALIZING MODULES',
        'CONFIGURING INTERFACE',
        'PREPARING EXPERIENCE',
        'ALMOST READY',
        'LAUNCHING'
    ];

    let progress = 0;
    let messageIndex = 0;
    
    // Simulate loading progress
    const loadingInterval = setInterval(() => {
        // Increment progress with some randomness
        const increment = Math.random() * 15 + 5;
        progress = Math.min(progress + increment, 100);
        
        // Update UI
        if (progressFill) progressFill.style.width = progress + '%';
        if (progressPercent) progressPercent.textContent = Math.floor(progress) + '%';
        
        // Update status message
        const newMessageIndex = Math.floor((progress / 100) * (statusMessages.length - 1));
        if (newMessageIndex !== messageIndex && statusText) {
            messageIndex = newMessageIndex;
            statusText.style.opacity = '0';
            setTimeout(() => {
                statusText.textContent = statusMessages[messageIndex];
                statusText.style.opacity = '1';
            }, 150);
        }
        
        // Complete
        if (progress >= 100) {
            clearInterval(loadingInterval);
            setTimeout(() => {
                exitPreloader();
            }, 500);
        }
    }, 200);

    function exitPreloader() {
        // Animate out elements
        gsap.to('.preloader-content', {
            opacity: 0,
            y: -30,
            duration: 0.5,
            ease: "power2.in"
        });
        
        gsap.to('.preloader-lines', {
            opacity: 0,
            duration: 0.3
        });
        
        // Main exit
        setTimeout(() => {
            preloader.classList.add('is-done');
            document.body.classList.remove('is-loading');
            
            // Remove from DOM after transition
            setTimeout(() => {
                preloader.remove();
            }, 800);
        }, 400);
    }
}

/* =========================================
   CINEMATIC ABOUT PAGE FUNCTIONS
   ========================================= */

function initCinematicAbout() {
    const section = document.querySelector('.c-about-section');
    const chapters = document.querySelectorAll('.c-chapter');
    const grid = document.querySelector('.c-grid-3d');
    const progressBar = document.querySelector('.c-progress-bar');
    const progressNum = document.querySelector('.c-progress-text');

    if (!section || !chapters.length) return;

    // 1. SETUP: Pin the Section & Handle Background
    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: ".c-about-pin-wrapper",
        scrub: 0.5, // Smooth scrubbing
        onUpdate: (self) => {
            // Dynamic Background: Rotates grid based on scroll velocity
            const vel = self.getVelocity();
            const rotation = 60 + (vel / 1000); // Subtle tilt
            
            gsap.to(grid, { 
                translateY: self.progress * 300, 
                rotationX: rotation, 
                overwrite: 'auto',
                duration: 0.5
            });
            
            // Update Progress Bar Width
            gsap.to(progressBar, { width: (self.progress * 100) + "%", ease: "none", duration: 0.1 });
        }
    });

    // 2. ANIMATION: Timeline for Chapters
    const totalDur = 1; 
    const step = totalDur / chapters.length;

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: 1
        }
    });

    chapters.forEach((chapter, i) => {
        const visual = chapter.querySelector('.c-visual-inner');
        const img = chapter.querySelector('.c-img');
        const label = chapter.querySelector('.c-label');
        const title = chapter.querySelector('.c-title');
        const desc = chapter.querySelector('.c-desc');
        
        // Calculation of start/end points in the timeline
        const start = i * step;
        const end = start + step;
        const fadeOutStart = end - (step * 0.25); // Overlap transition

        // A. ENTER SCENE
        tl.to(chapter, { autoAlpha: 1, duration: 0.05 }, start)
          .to(progressNum, { text: `0${i+1} / 03`, duration: 0.1, snap: "text" }, start);

        // B. SHUTTER EFFECT (Clip Path)
        const clipStart = i === 1 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
        
        tl.fromTo(visual, 
            { clipPath: clipStart }, 
            { clipPath: "inset(0 0 0 0)", duration: step * 0.5, ease: "power4.inOut" }, 
            start
        );

        // C. PARALLAX IMAGE SCALE
        tl.fromTo(img, 
            { scale: 1.3, filter: "grayscale(100%)" }, 
            { scale: 1, filter: "grayscale(0%)", duration: step * 0.8, ease: "none" }, 
            start
        );

        // D. TEXT REVEAL
        tl.fromTo([label, title, desc], 
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.05, duration: step * 0.4, ease: "power2.out" }, 
            start + (step * 0.1)
        );

        // E. EXIT SCENE (Hide current chapter before next one appears)
        if (i < chapters.length - 1) {
            tl.to([label, title, desc], { 
                y: -40, opacity: 0, stagger: 0.02, duration: step * 0.2 
            }, fadeOutStart);
            
            tl.to(visual, { 
                clipPath: i === 1 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)", 
                duration: step * 0.25,
                ease: "power2.in"
            }, fadeOutStart);
            
            tl.to(chapter, { autoAlpha: 0, duration: 0.05 }, end);
        }
    });
}

/* =========================================

   CINEMATIC SERVICES SECTION (FIXED)

   ========================================= */

function initCinematicServices() {

    const section = document.querySelector('.c-svc-section');

    const slides = document.querySelectorAll('.c-svc-slide');

    const counter = document.querySelector('.c-svc-counter');

    

    if (!section || !slides.length) return;



    // 1. Force Browser to recognize images immediately

    const images = section.querySelectorAll('.c-svc-img');

    images.forEach(img => {

        if (img.src) {

            const preload = new Image();

            preload.src = img.src;

        }

    });



    // 2. Timeline Setup

    // scrub: 0.5 gives a bit of weight but is fast enough to feel responsive

    const tl = gsap.timeline({

        scrollTrigger: {

            trigger: section,

            start: "top top",

            end: "bottom bottom",

            pin: ".c-svc-pin-wrapper",

            scrub: 0.5, 

            invalidateOnRefresh: true

        }

    });



    // 3. The "Card Stacking" Animation

    slides.forEach((slide, i) => {

        if (i === 0) return; // Slide 1 is the base, it doesn't move



        const img = slide.querySelector('.c-svc-img');

        

        // This ensures the slide is hidden at the start (in case CSS fails)

        gsap.set(slide, { clipPath: 'inset(100% 0 0 0)' });



        // Animation: Wipe the slide UP from bottom (100% -> 0%)

        // This covers the previous slide completely (Text + Image together)

        tl.to(slide, {

            clipPath: 'inset(0% 0 0 0)',

            duration: 1,

            ease: "none", // Linear ease for direct scroll control

            onStart: () => {

                // Update counter when slide starts entering

                if(counter) counter.innerText = `0${i + 1}`;

            },

            onReverseComplete: () => {

                // Revert counter when slide leaves

                if(counter) counter.innerText = `0${i}`;

            }

        });



        // Parallax Effect: Image moves slightly slower than the wipe

        // Creates a premium "reveal" feel

        tl.fromTo(img, 

            { scale: 1.1, yPercent: 10 },

            { scale: 1, yPercent: 0, duration: 1, ease: "none" },

            "<" // Run exactly at same time as clipPath

        );

    });

}

// ========================================
// NEW ABOUT PAGE ANIMATIONS
// ========================================
function initNewAboutPage() {
    // Hero Animations
    const heroTl = gsap.timeline({ delay: 0.3 });
    
    heroTl.from('.abt-hero-tag', { 
        y: 30, opacity: 0, duration: 0.8, ease: "power2.out" 
    })
    .from('.abt-hero-title', { 
        y: 50, opacity: 0, duration: 1, ease: "power2.out" 
    }, "-=0.5")
    .from('.abt-hero-sub', { 
        y: 30, opacity: 0, duration: 0.8, ease: "power2.out" 
    }, "-=0.6")
    .from('.abt-scroll-indicator', { 
        y: 20, opacity: 0, duration: 0.6, ease: "power2.out" 
    }, "-=0.4");

    // Story Section
    gsap.from('.abt-story-img-wrap', {
        scale: 1.1,
        opacity: 0,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.abt-story',
            start: "top 70%"
        }
    });

    gsap.from('.abt-story-badge', {
        scale: 0,
        opacity: 0,
        duration: 0.8,
        ease: "back.out(1.7)",
        scrollTrigger: {
            trigger: '.abt-story',
            start: "top 60%"
        }
    });

    gsap.from('.abt-story-content > *', {
        y: 40,
        opacity: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.abt-story-content',
            start: "top 70%"
        }
    });

    // Philosophy Section
    gsap.from('.abt-philosophy-header', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.abt-philosophy',
            start: "top 70%"
        }
    });

    const pillars = document.querySelectorAll('.abt-pillar');
    if (pillars.length) {
        gsap.fromTo(pillars, 
            { y: 60, opacity: 0 },
            { 
                y: 0, 
                opacity: 1, 
                stagger: 0.15, 
                duration: 0.8, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: '.abt-pillars',
                    start: "top 90%",
                    toggleActions: "play none none none"
                }
            }
        );
    }

    // Metrics Section - Counter Animation
    const metricCards = document.querySelectorAll('.abt-metric-card');
    metricCards.forEach(card => {
        const numEl = card.querySelector('.metric-num');
        const targetNum = parseInt(numEl.dataset.count) || 0;
        
        gsap.from(card, {
            y: 40,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
                trigger: card,
                start: "top 85%",
                onEnter: () => {
                    gsap.to(numEl, {
                        innerText: targetNum,
                        duration: 2,
                        ease: "power2.out",
                        snap: { innerText: 1 },
                        onUpdate: function() {
                            numEl.innerText = Math.round(this.targets()[0].innerText);
                        }
                    });
                }
            }
        });
    });

    // Approach Section
    gsap.from('.abt-approach-left > *', {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.abt-approach',
            start: "top 70%"
        }
    });

    gsap.from('.abt-process-step', {
        x: 60,
        opacity: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.abt-approach-right',
            start: "top 70%"
        }
    });

    // CTA Section
    gsap.from('.abt-cta-content > *', {
        y: 40,
        opacity: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.abt-cta',
            start: "top 70%"
        }
    });
}

// ========================================
// CONTACT PAGE ANIMATIONS
// ========================================
function initContactPage() {
    // Hero Animations
    const heroTl = gsap.timeline({ delay: 0.3 });
    
    heroTl.from('.ct-tag', { 
        y: 30, opacity: 0, duration: 0.8, ease: "power2.out" 
    })
    .from('.ct-title', { 
        y: 60, opacity: 0, duration: 1, ease: "power2.out" 
    }, "-=0.5")
    .from('.ct-subtitle', { 
        y: 30, opacity: 0, duration: 0.8, ease: "power2.out" 
    }, "-=0.6")
    .from('.ct-hud-left', { 
        x: -30, opacity: 0, duration: 0.6, ease: "power2.out" 
    }, "-=0.8")
    .from('.ct-hud-right', { 
        x: 30, opacity: 0, duration: 0.6, ease: "power2.out" 
    }, "-=0.6");

    // Info Cards
    const infoCards = document.querySelectorAll('.ct-info-card');
    if (infoCards.length) {
        gsap.fromTo(infoCards, 
            { x: -40, opacity: 0 },
            { 
                x: 0, 
                opacity: 1, 
                stagger: 0.1, 
                duration: 0.7, 
                ease: "power2.out",
                delay: 0.5
            }
        );
    }

    const ctResponse = document.querySelector('.ct-response');
    if (ctResponse) {
        gsap.fromTo(ctResponse, 
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.8 }
        );
    }

    const socialLinks = document.querySelectorAll('.ct-social-link');
    if (socialLinks.length) {
        gsap.fromTo(socialLinks, 
            { x: -30, opacity: 0 },
            { x: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: "power2.out", delay: 1 }
        );
    }

    // Form Section
    gsap.from('.ct-form-wrapper', {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.ct-form-col',
            start: "top 70%"
        }
    });

    // FAQ Items
    gsap.from('.ct-faq-header', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.ct-faq',
            start: "top 75%"
        }
    });

    const faqItems = document.querySelectorAll('.ct-faq-item');
    if (faqItems.length) {
        gsap.fromTo(faqItems, 
            { y: 50, opacity: 0 },
            { 
                y: 0, 
                opacity: 1, 
                stagger: 0.1, 
                duration: 0.7, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: '.ct-faq-grid',
                    start: "top 95%",
                    toggleActions: "play none none none"
                }
            }
        );
    }

    // Form Focus Effects
    const inputs = document.querySelectorAll('.ct-input-group input, .ct-input-group textarea, .ct-input-group select');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            gsap.to(input.parentElement, {
                scale: 1.02,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        input.addEventListener('blur', () => {
            gsap.to(input.parentElement, {
                scale: 1,
                duration: 0.3,
                ease: "power2.out"
            });
        });
    });

    // Form Submit Animation
    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const btn = form.querySelector('.ct-submit');
            const btnText = btn.querySelector('.ct-submit-text');
            const originalText = btnText.innerText;
            
            // Animate button
            gsap.to(btn, { scale: 0.95, duration: 0.1 });
            gsap.to(btn, { scale: 1, duration: 0.3, delay: 0.1 });
            
            btnText.innerText = 'Sending...';
            
            // Get form data
            const formData = new FormData(form);
            const name = formData.get('name');
            const email = formData.get('email');
            const company = formData.get('company') || 'Not provided';
            const budget = formData.get('budget') || 'Not specified';
            const message = formData.get('message');
            
            // Create mailto link with form data
            const subject = encodeURIComponent(`New Contact Form Submission from ${name}`);
            const body = encodeURIComponent(
                `Name: ${name}\n` +
                `Email: ${email}\n` +
                `Company: ${company}\n` +
                `Budget: ${budget}\n\n` +
                `Message:\n${message}`
            );
            const mailtoLink = `mailto:contact@fortunemarq.com?subject=${subject}&body=${body}`;
            
            // Open email client
            window.location.href = mailtoLink;
            
            // Show success message
            setTimeout(() => {
                btnText.innerText = 'Message Sent!';
                gsap.to(btn, {
                    background: 'var(--accent)',
                    duration: 0.3
                });
                
                setTimeout(() => {
                    btnText.innerText = originalText;
                    gsap.to(btn, {
                        background: 'transparent',
                        duration: 0.3
                    });
                    form.reset();
                }, 2000);
            }, 500);
        });
    }
}

/* =========================================
   FOOTER ANIMATIONS
   ========================================= */
function initFooterAnimations() {
    const footer = document.querySelector('.fmq-footer-minimal');
    if (!footer) return;
    
    // Subtle fade-in animation for footer links
    const footerLinks = footer.querySelectorAll('.footer-min-link');
    if (footerLinks.length) {
        gsap.from(footerLinks, {
            y: 10,
            opacity: 0,
            duration: 0.6,
            stagger: 0.05,
            ease: "power2.out",
            scrollTrigger: {
                trigger: footer,
                start: "top 90%",
                toggleActions: "play none none none"
            }
        });
    }
    
    // Animate social links
    const socialLinks = footer.querySelectorAll('.footer-min-social-link');
    if (socialLinks.length) {
        gsap.from(socialLinks, {
            y: 10,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: footer,
                start: "top 85%",
                toggleActions: "play none none none"
            }
        });
    }
    
}
/* =========================================
   SCROLL PROGRESS INDICATOR
   ========================================= */
function initScrollIndicator(lenis) {
    const indicator = document.getElementById('scrollIndicator');
    const btn = indicator?.querySelector('.scroll-indicator-btn');
    const circle = indicator?.querySelector('.scroll-indicator-circle');
    const progress = indicator?.querySelector('.scroll-indicator-progress');
    const percentText = indicator?.querySelector('.scroll-indicator-percent');
    
    if (!indicator || !btn || !circle || !progress || !percentText) return;
    
    // Calculate scroll progress
    const updateScrollProgress = () => {
        const scrollHeight = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight,
            document.documentElement.clientHeight
        ) - window.innerHeight;
        
        // Use Lenis scroll position if available, otherwise fallback to window scroll
        let scrollTop = 0;
        if (lenis) {
            scrollTop = lenis.scroll || window.scrollY || document.documentElement.scrollTop || 0;
        } else {
            scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
        }
        
        const progressValue = scrollHeight > 0 ? Math.min(Math.max(scrollTop / scrollHeight, 0), 1) : 0;
        const percentage = Math.round(progressValue * 100);
        
        // Update percentage text
        percentText.textContent = percentage;
        
        // Update circle progress (stroke-dashoffset)
        // Circle circumference = 2 * PI * radius (45) = ~283
        const circumference = 2 * Math.PI * 45;
        const offset = circumference - (progressValue * circumference);
        progress.style.strokeDashoffset = offset;
        
        // Rotate the entire circle based on scroll progress
        // Full rotation (360deg) when at bottom
        const rotation = progressValue * 360;
        gsap.to(circle, {
            rotation: rotation,
            duration: 0.3,
            ease: "power1.out"
        });
        
        // Show/hide indicator
        if (scrollTop > 100) {
            indicator.classList.add('is-visible');
        } else {
            indicator.classList.remove('is-visible');
        }
    };
    
    // Hook into Lenis scroll events if available
    if (lenis) {
        lenis.on('scroll', () => {
            updateScrollProgress();
        });
    } else {
        // Fallback to window scroll
        window.addEventListener('scroll', updateScrollProgress, { passive: true });
    }
    
    // Initial update
    updateScrollProgress();
    
    // Click to scroll to top
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        if (lenis) {
            lenis.scrollTo(0, {
                duration: 1.5,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });
        } else {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    });
    
    // Hide on mobile menu open
    const menu = document.querySelector('.mobile-menu');
    if (menu) {
        const observer = new MutationObserver(() => {
            if (document.body.classList.contains('menu-open')) {
                indicator.classList.remove('is-visible');
            } else {
                updateScrollProgress();
            }
        });
        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
    }
}

/* =========================================
   10. CREATIVE JOURNAL (AUTO-LOOP ANIMATION)
   ========================================= */
function initCreativeJournal() {
    const section = document.querySelector('.cj-section');
    const images = document.querySelectorAll('.cj-image-wrap');
    
    if (!section || !images.length) return;

    // CONFIGURATION
    const duration = 1.0; // Time for one image to complete its full flight (seconds) - faster
    const totalImages = images.length;
    const totalCycleTime = duration * totalImages; // Total time for all images to cycle once

    // 1. Header text reveal animation (one-time on load)
    gsap.from('.cj-header', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out"
    });

    // 2. Define directions for stagger reveal (up, down, left, right)
    const directions = [
        { x: 0, y: -100 },  // Up
        { x: 0, y: 100 },   // Down
        { x: -100, y: 0 },  // Left
        { x: 100, y: 0 },   // Right
        { x: 0, y: -100 }   // Up (for 5th image)
    ];

    // 3. Set initial state for all images
    images.forEach((img, i) => {
        const dir = directions[i % directions.length];
        gsap.set(img, { 
            x: dir.x + '%', 
            y: dir.y + '%', 
            opacity: 0, 
            scale: 1, // No zoom, keep scale at 1
            zIndex: i 
        });
    });

    // 4. Create master timeline that repeats infinitely
    const masterTl = gsap.timeline({
        repeat: -1,
        defaults: { ease: "power2.out" }
    });

    // 5. Add each image animation sequentially to master timeline
    images.forEach((img, i) => {
        const startTime = i * duration; // Each image starts after previous completes
        const dir = directions[i % directions.length];
        
        // Slide in from direction and fade in
        masterTl.to(img, {
            x: '0%',        // Return to center
            y: '0%',        // Return to center
            opacity: 1,     // Fade in
            duration: duration * 0.5, // 50% of duration to slide in
            ease: "power2.out" // Smooth acceleration
        }, startTime)
        // Hold briefly at center
        .to(img, {
            x: '0%',
            y: '0%',
            opacity: 1,
            duration: duration * 0.2, // Hold for 20% of duration
            ease: "none"
        }, startTime + (duration * 0.5))
        // Slide out in opposite direction and fade out
        .to(img, {
            x: (-dir.x) + '%',     // Opposite direction
            y: (-dir.y) + '%',     // Opposite direction
            opacity: 0,             // Fade out completely
            duration: duration * 0.3, // Remaining 30% of duration
            ease: "power2.in"
        }, startTime + (duration * 0.7));
    });
}
