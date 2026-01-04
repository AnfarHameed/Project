const app = {
    init: function () {
        this.loadUserProperties();
        this.renderLayout();
        // Init audio on first user interaction to comply with policies
        const enableAudio = () => {
            if (window.audioManager) audioManager.init();
            document.removeEventListener('click', enableAudio);
            document.removeEventListener('touchstart', enableAudio);
        };
        document.addEventListener('click', enableAudio);
        document.addEventListener('touchstart', enableAudio);

        this.setupstickyNav();
        this.setupstickyNav();
        this.checkPageSpecifics();
        this.loadTheme();
        this.setupCursor();
        this.setupScrollReveal();
        this.setupAudioInteractions();
        this.setupNewsNav();
    },

    setupNewsNav: function () {
        // Delegate event since navbar is dynamic
        document.addEventListener('click', (e) => {
            const link = e.target.closest('#nav-news');
            if (link) {
                e.preventDefault();

                // Switch State
                const hero = document.querySelector('.hero');
                const newsView = document.getElementById('news-view');
                const mainSections = document.querySelectorAll('.section:not(#news-view)');
                const footer = document.querySelector('footer');

                // Toggle View
                if (newsView.style.display === 'none' || !newsView.style.display) {
                    // Show News
                    hero.classList.add('hero-hidden');
                    mainSections.forEach(s => s.style.display = 'none');
                    if (footer) footer.style.display = 'none';

                    newsView.style.display = 'block';
                    // Small delay to allow display block to apply before adding active class for animation
                    setTimeout(() => {
                        newsView.classList.add('active');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }, 50);

                    // Update Link Text/Style? Optional.
                    link.innerHTML = 'Back to Home';
                    link.classList.add('text-gold');
                } else {
                    // Hide News (Back to Home)
                    newsView.classList.remove('active');
                    setTimeout(() => {
                        newsView.style.display = 'none';
                        hero.classList.remove('hero-hidden');
                        mainSections.forEach(s => s.style.display = 'block');
                        if (footer) footer.style.display = 'block';
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }, 500);

                    link.innerHTML = 'Market News <span class="live-badge" style="display:inline-block"></span>';
                    link.classList.remove('text-gold');
                }
            }
        });
    },

    loadTheme: function () {
        const theme = localStorage.getItem('pat_theme') || 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        return theme;
    },

    toggleTheme: function () {
        const current = document.documentElement.getAttribute('data-theme');
        const newTheme = current === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('pat_theme', newTheme);
        return newTheme;
    },

    toggleSave: function (id, event) {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        id = parseInt(id); // Ensure number
        let saved = JSON.parse(localStorage.getItem('pat_saved_properties')) || [];
        const index = saved.indexOf(id);

        if (index === -1) {
            saved.push(id);
        } else {
            saved.splice(index, 1);
        }
        localStorage.setItem('pat_saved_properties', JSON.stringify(saved));

        // UI Feedback
        if (event && event.currentTarget) {
            const icon = event.currentTarget.querySelector('i');
            // If we just added it (index was -1), fill it.
            if (index === -1) {
                icon.className = 'fas fa-heart';
                icon.style.color = 'var(--gold)';
            } else {
                icon.className = 'far fa-heart';
                icon.style.color = '#fff';
            }
        }

        // Dashboard specific refresh
        if (window.location.href.includes('dashboard.html')) {
            const savedSection = document.getElementById('section-saved');
            if (savedSection && savedSection.style.display !== 'none') {
                // Re-render dashboard saved list
                // This requires the dashboard script to listen or we just reload for MVP
                window.location.reload();
            }
        }

        // Haptic Feedback
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    },

    loadUserProperties: function () {
        // Load custom uploads from localStorage
        const uploads = JSON.parse(localStorage.getItem('pat_user_uploads')) || [];
        if (uploads.length > 0 && typeof data !== 'undefined') {
            // Append uploads to data.properties if not already there (avoid dupes if re-run)
            // Simplest way is to just push them, assuming data.js is static source
            // To prevent duplicates on re-init without reload, check ID
            uploads.forEach(u => {
                if (!data.properties.find(p => p.id === u.id)) {
                    data.properties.push(u);
                }
            });
        }
    },

    renderLayout: function () {
        const navContainer = document.getElementById('navbar-container');
        const footerContainer = document.getElementById('footer-container'); // Need to add this to HTML if I want JS rendered footer
        // Actually usually I just append to body or specific div
        // components.js has renderFooter but where to put it? 
        // I should add <div id="footer-container"></div> to index.html or append to body end.

        if (navContainer) navContainer.innerHTML = components.navbar();

        // Footer injection
        const footerHTML = components.footer();
        // Check if there is a placeholder or just append to body
        // Better to have a placeholder
        const existingFooter = document.querySelector('footer');
        if (!existingFooter) {
            document.body.insertAdjacentHTML('beforeend', footerHTML);
        }
    },

    setupstickyNav: function () {
        window.addEventListener('scroll', () => {
            const nav = document.querySelector('.navbar');
            if (window.scrollY > 50) {
                nav.classList.add('nav-scrolled');
            } else {
                nav.classList.remove('nav-scrolled');
            }
        });
    },

    checkPageSpecifics: function () {
        // Index Page
        const featuredProps = document.getElementById('featured-properties');
        if (featuredProps) {
            this.renderListings(featuredProps, data.properties.filter(p => p.featured), 'property');
        }

        const featuredStays = document.getElementById('featured-stays');
        if (featuredStays) {
            this.renderListings(featuredStays, data.stays.filter(s => s.featured), 'stay');
        }
    },

    renderListings: function (container, items, type) {
        if (!items || items.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: #ccc; padding: 40px;">No listings found.</div>';
            return;
        }

        const html = items.map(item => {
            // Logic to show distance if available
            let distanceBadge = '';
            if (item.distance !== undefined) {
                distanceBadge = `<span style="display: inline-block; background: rgba(0,0,0,0.6); color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; margin-top: 5px;"><i class="fas fa-location-arrow" style="font-size: 0.7rem;"></i> ${item.distance.toFixed(1)} km away</span>`;
            }
            // Logic to show subtype for stays
            let subtypeBadge = '';
            if (type === 'stay' && item.subtype) {
                subtypeBadge = `<span style="display: inline-block; background: var(--gold); color: #000; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; margin-right: 5px;">${item.subtype}</span>`;
            }

            // Saved Status
            const savedIds = JSON.parse(localStorage.getItem('pat_saved_properties')) || [];
            const isSaved = savedIds.includes(item.id);
            const heartIcon = isSaved ? 'fas fa-heart' : 'far fa-heart';
            const heartColor = isSaved ? 'color: var(--gold);' : 'color: #fff;';

            return `
            <div class="glass-card listing-card">
                <div class="img-wrapper" style="height: 250px; overflow: hidden; border-radius: 10px; position: relative;">
                    <img src="${item.image}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease;">
                    ${item.verified ? '<span class="badge-verified" style="position: absolute; top: 10px; left: 10px; background: var(--gold); color: #000; padding: 5px 10px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;"><i class="fas fa-check-circle"></i> Verified</span>' : ''}
                    <button onclick="app.toggleSave('${item.id}', event)" title="${isSaved ? 'Remove from Saved' : 'Save Property'}" style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.5); border: none; border-radius: 50%; width: 35px; height: 35px; cursor: pointer; display: flex; align-items: center; justify-content: center; z-index: 10; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                        <i class="${heartIcon}" style="${heartColor} font-size: 1.2rem;"></i>
                    </button>
                </div>
                <div class="listing-info" style="padding-top: 20px;">
                    <div style="margin-bottom: 5px;">
                        ${subtypeBadge}
                        <h3 style="font-size: 1.2rem; display: inline; vertical-align: middle;">${item.title}</h3>
                    </div>
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 5px;"><i class="fas fa-map-marker-alt"></i> ${item.location}</p>
                    ${distanceBadge}
                    <div style="margin-top: 15px; display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: var(--gold); font-size: 1.1rem; font-weight: 600;">${item.price}</span>
                        <a href="${type === 'property' ? 'property-details.html?id=' + item.id : 'stay-details.html?id=' + item.id}" class="btn btn-outline" style="padding: 8px 20px; font-size: 0.9rem;">View</a>
                    </div>
                    ${item.owner ? `<div style="margin-top: 10px; font-size: 0.8rem; color: #777; text-align: right;">Listed by <a href="agent-profile.html?name=${encodeURIComponent(item.owner)}" style="color: var(--gold); text-decoration: none;">${item.owner}</a></div>` : ''}
                </div>
            </div>
            `;
        }).join('');

        container.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px;">
                ${html}
            </div>
        `;
    },

    // Haversine formula to calculate distance
    calculateDistance: function (lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km
        return d;
    },

    deg2rad: function (deg) {
        return deg * (Math.PI / 180);
    },

    setupCursor: function () {
        // Only on desktop
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            const cursorDot = document.createElement('div');
            cursorDot.className = 'cursor-dot';
            const cursorOutline = document.createElement('div');
            cursorOutline.className = 'cursor-outline';
            document.body.appendChild(cursorDot);
            document.body.appendChild(cursorOutline);

            window.addEventListener('mousemove', function (e) {
                const posX = e.clientX;
                const posY = e.clientY;

                // Dot follows instantly
                cursorDot.style.left = `${posX}px`;
                cursorDot.style.top = `${posY}px`;

                // Outline follows with slight delay/anim handled by CSS transition or simple JS
                // Using animate for smooth trailing
                cursorOutline.animate({
                    left: `${posX}px`,
                    top: `${posY}px`
                }, { duration: 500, fill: "forwards" });
            });

            // Hover effects
            const interactables = document.querySelectorAll('a, button, .glass-card, input, select, textarea, .chat-toggle');

            interactables.forEach(el => {
                el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
                el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
            });

            // Observe for dynamically added elements (like chat)
            const observer = new MutationObserver((mutations) => {
                const newInteractables = document.querySelectorAll('a, button, .glass-card, input, select, textarea');
                newInteractables.forEach(el => {
                    // clean way would be to check if listener attached or delegate
                    // Re-attaching duplicates is harmless for class toggle but inefficient
                    // Event delegation is better for dynamic apps
                });
                // Simple event delegation for body to handle all future elements
            });

            // Delegation approach for robustness
            document.body.addEventListener('mouseover', (e) => {
                if (e.target.closest('a, button, .glass-card, input, select, textarea, .chat-toggle')) {
                    document.body.classList.add('hovering');
                } else {
                    document.body.classList.remove('hovering');
                }
            });
        }
    },

    setupScrollReveal: function () {
        const revealElements = document.querySelectorAll('.glass-card, h2, h3, p, .hero-content, .btn');

        // Add reveal class to initial elements
        revealElements.forEach(el => el.classList.add('reveal'));

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Optional: Stop observing once revealed
                    // observer.unobserve(entry.target); 
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px" // Trigger slightly before element is consistently visible
        });

        revealElements.forEach(el => observer.observe(el));
    },

    setupAudioInteractions: function () {
        // UI Clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('a, button, .glass-card, input, select, textarea, .chat-toggle')) {
                if (window.audioManager) audioManager.playClick();
            }
        });

        // 3D Soundscape (Waves)
        // Identify keywords: Beach, Sea, Ocean, Water, Island, Coast
        const beachKeywords = ['Beach', 'Sea', 'Ocean', 'Water', 'Island', 'Coast'];
        let beachCards = [];

        // We need to wait for render to complete or check dynamically
        // Use a simple polling or check on scroll if heavy
        // Better: Find elements with these titles text content

        window.addEventListener('scroll', () => {
            if (!window.audioManager || !audioManager.initialized) return;

            // Gather potential beach elements if not cached
            // For performance, we can just check if any "beach" card is in viewport
            // This is a naive implementation for demo

            const cards = document.querySelectorAll('.listing-card');
            let maxVol = 0;
            const vh = window.innerHeight;

            cards.forEach(card => {
                const title = card.querySelector('h3')?.innerText || '';
                const isBeach = beachKeywords.some(kw => title.includes(kw));

                if (isBeach) {
                    const rect = card.getBoundingClientRect();
                    // Calculate "intensity" based on how close to center of screen
                    const center = rect.top + rect.height / 2;
                    const dist = Math.abs(center - vh / 2);

                    // If within 500px of center
                    if (dist < 500) {
                        // vol 0 to 0.1
                        let vol = 0.1 * (1 - (dist / 500));
                        if (vol > maxVol) maxVol = vol;
                    }
                }
            });

            audioManager.setWavesVolume(maxVol);
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
