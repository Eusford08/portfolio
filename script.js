
class GalaxyPortfolio {
    constructor() {
        this.carouselTrack = null;
        this.prevBtn = null;
        this.nextBtn = null;
        this.isAnimating = false;
        this.currentIndex = 0;
        this.cardWidth = 324; // 🎯 FIXED: 340px + 24px gap = 364px
        this.numCards = 0;
        this.allSlides = [];
        this.originalCards = [];
        this.containerCenterOffset = 0;
        this.loopStart = 0;
        this.loopEnd = 0;
        this.trailContainer = null;
        this.trailParticles = [];
        this.maxTrails = 12;
        this.isHoveringInteractive = false;
        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.createStars();
        setTimeout(() => this.initCarousel(), 100);
    }

    cacheElements() {
        this.carouselTrack = document.getElementById('carouselTrack');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.carouselContainer = document.querySelector('.carousel-container');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.indicators = document.querySelectorAll('.indicator');
        this.projectCards = document.querySelectorAll('.project-card');
        this.hamburger = document.querySelector('.hamburger');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.footerLinks = document.querySelectorAll('.footer-link');
        this.anchors = document.querySelectorAll('a[href^="#"]');
        this.certTrack = document.getElementById('certTrack');
        this.trailContainer = document.getElementById('trailContainer') || this.createTrailContainer();
    }

    createTrailContainer() {
        const container = document.createElement('div');
        container.id = 'trailContainer';
        container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
        document.body.appendChild(container);
        return container;
    }

    bindEvents() {
        if (this.hamburger && this.navMenu) {
            this.hamburger.addEventListener('click', () => {
                this.hamburger.classList.toggle('active');
                this.navMenu.classList.toggle('active');
            });
        }

        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.hamburger?.classList.remove('active');
                this.navMenu?.classList.remove('active');
            });
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.filterProjects(btn.dataset.filter));
        });

        this.anchors.forEach(anchor => {
            anchor.addEventListener('click', e => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                target?.scrollIntoView({ behavior: 'smooth' });
            });
        });

        this.footerLinks.forEach(link => {
            link.addEventListener('click', async e => {
                e.preventDefault();
                const text = link.textContent.trim();
                try {
                    await navigator.clipboard.writeText(text);
                    const original = link.innerHTML;
                    link.innerHTML = '✨ Copied!';
                    link.style.color = '#60a5fa';
                    setTimeout(() => {
                        link.innerHTML = original;
                        link.style.color = '';
                    }, 1500);
                } catch (err) {}
            });
        });

        document.addEventListener('keydown', e => {
            if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
            if (e.key === 'ArrowRight') this.next();
            if (e.key === 'ArrowLeft') this.prev();
        });
    // 🎯 PURE TRAIL CURSOR (NO DOT)
        let tick = 0;
        let lastX = 0, lastY = 0;

        document.addEventListener('mousemove', (e) => {
            // 🎯 CREATE TRAIL EVERY FRAME FOR SMOOTHNESS
            if (tick++ % 2 === 0) { // Every 2nd frame
                this.createTrail(e.clientX, e.clientY);
            }
        });

        // 🎯 HOVER DETECTION FOR SPECIAL TRAILS
        const interactiveElements = document.querySelectorAll(
            '.btn, .filter-btn, .nav-link, .social-btn, .skill-tag, .nav-btn, ' +
            '.project-card.focus-center, .hamburger, .carousel-container'
        );
        
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('hover-trail');
                this.isHoveringInteractive = true;
            });

            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('hover-trail');
                this.isHoveringInteractive = false;
            });
        });
    }

    createTrail(x, y) {
        if (this.trailParticles.length >= this.maxTrails) {
            const oldest = this.trailParticles.shift();
            if (oldest && oldest.parentNode) {
                oldest.parentNode.removeChild(oldest);
            }
        }

        // 🎯 SPECIAL TRAIL ON INTERACTIVE ELEMENTS
        const types = this.isHoveringInteractive 
            ? ['trail-special', 'trail-primary', 'trail-secondary'] 
            : ['trail-primary', 'trail-secondary', 'trail-accent'];

        const type = types[Math.floor(Math.random() * types.length)];

        const particle = document.createElement('div');
        particle.className = `cursor-trail ${type}`;
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        
        this.trailContainer.appendChild(particle);
        this.trailParticles.push(particle);

        // 🎯 SELF CLEANUP
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
            const index = this.trailParticles.indexOf(particle);
            if (index > -1) {
                this.trailParticles.splice(index, 1);
            }
        }, 800);
    }

    filterProjects(filter) {
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        this.indicators.forEach(ind => ind.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        document.querySelector(`.indicator[data-filter="${filter}"]`).classList.add('active');

        this.originalCards.forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });

        setTimeout(() => this.rebuildCarousel(), 300);
    }

    initCarousel() {
        this.originalCards = Array.from(this.projectCards);
        this.rebuildCarousel();
    }

    initCertMarquee() {
        // Seamless infinite certificate marquee
        if (!this.certTrack) return;

        console.log('Initializing seamless cert marquee...');
        
        // Get original cert cards (3 unique)
        const originalCerts = Array.from(this.certTrack.children);
        if (originalCerts.length !== 12) {
            console.warn('Expected 3 cert cards, found:', originalCerts.length);
            return;
        }

        // Duplicate 5x for seamless loop (15 total cards)
        this.certTrack.innerHTML = '';
        for (let i = 0; i < 5; i++) {
            originalCerts.forEach(cert => {
                const clone = cert.cloneNode(true);
                this.certTrack.appendChild(clone);
            });
        }

        // Store references
        this.certCards = Array.from(this.certTrack.children);
        this.certNumCards = originalCerts.length; // 3
        this.certLoopStart = this.certNumCards * 2; // 6
        this.certLoopEnd = this.certNumCards * 4; // 12
        this.certPosition = 0; // pixel position
        this.certSpeed = 0.8; // pixels per frame
        this.certIsPaused = false;
        this.certRafId = null;

        // Error handling for all images
        this.certCards.forEach((card, index) => {
            const img = card.querySelector('img');
            if (img) {
                img.addEventListener('error', () => {
                    img.style.display = 'none';
                    img.parentElement.innerHTML = '<span style="font-size: 2rem;">📜</span>';
                });
            }
        });

        // Pause/resume on hover
        const marqueeContainer = this.certTrack.parentElement;
        marqueeContainer.addEventListener('mouseenter', () => {
            this.certIsPaused = true;
            if (this.certRafId) {
                cancelAnimationFrame(this.certRafId);
                this.certRafId = null;
            }
        });
        marqueeContainer.addEventListener('mouseleave', () => {
            if (this.certIsPaused) {
                this.certIsPaused = false;
                this.certAnimate();
            }
        });

        // Start animation
        requestAnimationFrame(() => this.certAnimate());
    }

    certAnimate() {
        if (this.certIsPaused || !this.certCards || this.certCards.length === 0) return;

        // Always increment position
        this.certPosition += this.certSpeed;
        
        // PERFECT single set width: all 11 cards cycle = full track / 5 sets
        const totalTrackWidth = this.certCards.reduce((total, card) => total + (card.offsetWidth || 420) + 24, -24);
        const singleSetWidth = totalTrackWidth / 5;
        
        // Seamless reset when full cycle complete
        if (this.certPosition >= singleSetWidth) {
            // Instant reset - no transition  
            this.certTrack.style.transition = 'none';
            this.certPosition = 0; // Full reset to start
            this.certTrack.style.transform = `translateX(${-this.certPosition}px)`;
            
            // Restore smooth transition next frame
            requestAnimationFrame(() => {
                this.certTrack.style.transition = 'transform 0.016s linear';
            });
        } else {
            this.certTrack.style.transform = `translateX(${-this.certPosition}px)`;
        }

        this.certRafId = requestAnimationFrame(() => this.certAnimate());
    }

    rebuildCarousel() {
        const visibleCards = this.originalCards.filter(card => !card.classList.contains('hidden'));
        
        if (visibleCards.length === 0) return;

        this.carouselTrack.innerHTML = '';
        
        // 🎯 ULTRA-SEAMLESS: 5 SETS FOR PERFECT LOOPING
        for (let i = 0; i < 5; i++) {
            visibleCards.forEach(card => {
                const clone = card.cloneNode(true);
                this.carouselTrack.appendChild(clone);
            });
        }

        this.allSlides = Array.from(this.carouselTrack.children);
        this.numCards = visibleCards.length;
        this.loopStart = this.numCards * 2;  // Start in middle set
        this.loopEnd = this.numCards * 4;    // End at 4th set
        
        this.calculateCenterOffset();
        
        // 🎯 START AT EXACT LOOP CENTER
        this.currentIndex = this.loopStart;
        this.updateCarousel();
        
        requestAnimationFrame(() => {
            this.applyPerfectFocus();
        });

        // 🎯 MANUAL BUTTON BINDING (no auto-scroll)
        this.prevBtn.onclick = e => { 
            e.preventDefault(); 
            this.prev(); 
        };
        this.nextBtn.onclick = e => { 
            e.preventDefault(); 
            this.next(); 
        };
    }

    calculateCenterOffset() {
        if (this.carouselContainer && this.allSlides[0]) {
            const containerRect = this.carouselContainer.getBoundingClientRect();
            const firstCardRect = this.allSlides[0].getBoundingClientRect();
            // 🎯 PERFECT RIGHT-SHIFT CENTERING
            this.containerCenterOffset = (containerRect.width / 2) - (firstCardRect.width / 2) - 80;
        }
    }

    updateCarousel() {
        if (!this.carouselTrack) return;
        const offset = -(this.currentIndex * this.cardWidth) + this.containerCenterOffset + 'px';
        this.carouselTrack.style.transform = `translateX(${offset})`;
    }

    applyPerfectFocus() {
        // 🎯 CLEAR ALL STATES FIRST
        this.allSlides.forEach(slide => {
            slide.classList.remove('focus-center', 'focus-side');
        });

        const centerIndex = this.currentIndex;
        
        // 🎯 APPLY CENTER FOCUS
        if (this.allSlides[centerIndex]) {
            this.allSlides[centerIndex].classList.add('focus-center');
        }
        
        // 🎯 APPLY SIDE FOCUS
        if (this.allSlides[centerIndex - 1]) {
            this.allSlides[centerIndex - 1].classList.add('focus-side');
        }
        if (this.allSlides[centerIndex + 1]) {
            this.allSlides[centerIndex + 1].classList.add('focus-side');
        }
    }

    // 🎯 ULTRA-SEAMLESS NEXT (NO JUMPS)
    next() {
        if (this.isAnimating || this.numCards <= 1) return;
        
        this.isAnimating = true;
        
        // 🎯 INSTANT UPDATE
        this.currentIndex++;
        this.updateCarousel();
        requestAnimationFrame(() => this.applyPerfectFocus());
        
        // 🎯 SEAMLESS LOOP RESET AFTER ANIMATION
        setTimeout(() => {
            if (this.currentIndex >= this.loopEnd) {
                // 🎯 INSTANT RESET (NO VISIBLE JUMP)
                this.carouselTrack.style.transition = 'none';
                this.currentIndex = this.loopStart;
                this.updateCarousel();
                
                // 🎯 RESTORE SMOOTH TRANSITION
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        this.carouselTrack.style.transition = 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                    });
                });
            }
            
            this.applyPerfectFocus();
            this.isAnimating = false;
        }, 700);
    }

    // 🎯 ULTRA-SEAMLESS PREV (NO JUMPS)
    prev() {
        if (this.isAnimating || this.numCards <= 1) return;
        
        this.isAnimating = true;
        
        // 🎯 INSTANT UPDATE
        this.currentIndex--;
        this.updateCarousel();
        requestAnimationFrame(() => this.applyPerfectFocus());
        
        // 🎯 SEAMLESS LOOP RESET AFTER ANIMATION
        setTimeout(() => {
            if (this.currentIndex < this.loopStart) {
                // 🎯 INSTANT RESET (NO VISIBLE JUMP)
                this.carouselTrack.style.transition = 'none';
                this.currentIndex = this.loopEnd - 1;
                this.updateCarousel();
                
                // 🎯 RESTORE SMOOTH TRANSITION
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        this.carouselTrack.style.transition = 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                    });
                });
            }
            
            this.applyPerfectFocus();
            this.isAnimating = false;
        }, 700);
    }

    createStars() {
        const stars = document.querySelectorAll('.stars, .stars2, .stars3');
        let time = 0;
        function animate() {
            stars.forEach((star, i) => {
                const x = Math.sin(time * 0.0003 + i) * 15;
                const y = Math.cos(time * 0.0002 + i * 1.5) * 12;
                star.style.transform = `translate(${x}px, ${y}px)`;
            });
            time += 1;
            requestAnimationFrame(animate);
        }
        animate();
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.filter-btn[data-filter="all"]')?.classList.add('active');
    document.querySelector('.indicator[data-filter="all"]')?.classList.add('active');
    
    const portfolio = new GalaxyPortfolio();
    portfolio.initCertMarquee(); // Init seamless cert marquee
    
    // Animate language progress bars
    const observerOptions = {
        threshold: 0.3
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressFills = document.querySelectorAll('.progress-fill');
                progressFills.forEach(fill => {
                    const width = fill.dataset.width;
                    if (width && fill.style.width !== width + '%') {
                        fill.style.width = width + '%';
                    }
                });
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    const skillsSection = document.querySelector('#skills');
    if (skillsSection) {
        observer.observe(skillsSection);
    }
});
