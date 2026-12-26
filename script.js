function readDarkMode() {
    try {
        return localStorage.getItem('darkMode');
    } catch (_) {
        return null;
    }
}

function writeDarkMode(value) {
    try {
        localStorage.setItem('darkMode', value);
    } catch (_) {}
}

// Dark mode toggle functionality
document.addEventListener('DOMContentLoaded', function() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const body = document.body;

    // Only the fixed string "enabled" turns dark mode on.
    function applyDarkMode() {
        if (readDarkMode() === 'enabled') {
            body.classList.add('dark-mode');
        } else {
            body.classList.remove('dark-mode');
        }
    }

    applyDarkMode();

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', function() {
            body.classList.toggle('dark-mode');
            if (body.classList.contains('dark-mode')) {
                writeDarkMode('enabled');
            } else {
                writeDarkMode('disabled');
            }
        });
    }
    
    // Listen for storage changes (in case user opens multiple tabs)
    window.addEventListener('storage', function(e) {
        if (e.key === 'darkMode') {
            applyDarkMode();
        }
    });
});

// Sliding navbar underline, shared by every page.
// It is drawn from the active link's live position, so it stays on the link even while
// the navbar resizes. When the link changes, the old offset eases to zero (the slide).
function createNavIndicator(nav, indicator) {
    const SLIDE_MS = 300;
    const NAVBAR_RESIZE_MS = 700; // Slightly longer than the navbar's 0.6s CSS transition
    let activeLink = null;
    let offsetLeft = 0;
    let offsetWidth = 0;
    let slideStart = -Infinity;
    let trackUntil = 0;
    let frame = null;
    
    function draw(now) {
        frame = null;
        if (!activeLink) return;
        const progress = Math.min(Math.max((now - slideStart) / SLIDE_MS, 0), 1);
        const remaining = Math.pow(1 - progress, 3);
        indicator.style.left = (activeLink.offsetLeft + offsetLeft * remaining) + 'px';
        indicator.style.width = Math.max(activeLink.offsetWidth + offsetWidth * remaining, 0) + 'px';
        indicator.classList.add('positioned');
        if (progress < 1 || now < trackUntil) frame = requestAnimationFrame(draw);
        else reveal(); // The layout has settled (font loaded, navbar resized), so aim again
    }

    // On phones the links scroll sideways, so bring the current one into view.
    // Wider windows show every link at once, and this does nothing.
    function reveal() {
        const strip = indicator.parentElement;
        if (!activeLink || strip.scrollWidth <= strip.clientWidth) return;
        strip.scrollTo({ left: activeLink.offsetLeft - (strip.clientWidth - activeLink.offsetWidth) / 2, behavior: 'smooth' });
    }

    // Slide from wherever the line is now to the given link
    function moveTo(link) {
        if (!link || link === activeLink) return;
        activeLink = link;
        if (indicator.classList.contains('positioned')) {
            offsetLeft = parseFloat(indicator.style.left) - link.offsetLeft;
            offsetWidth = parseFloat(indicator.style.width) - link.offsetWidth;
            slideStart = performance.now();
        }
        if (frame === null) frame = requestAnimationFrame(draw);
        reveal();
    }
    
    // Follow the link while the layout is changing, starting right away
    function track() {
        const now = performance.now();
        trackUntil = now + NAVBAR_RESIZE_MS;
        if (frame !== null) cancelAnimationFrame(frame);
        draw(now);
    }
    
    // Links move when the navbar shrinks, the window resizes or the web font loads
    new MutationObserver(track).observe(nav, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', track);
    if (document.fonts) document.fonts.ready.then(track);
    
    return { moveTo };
}

// Navbar shrink on scroll
document.addEventListener('DOMContentLoaded', function() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return; // Skip if navbar doesn't exist (e.g., university page)
    let ticking = false;
    
    function updateNavbar() {
        const scrollY = window.scrollY;
        
        navbar.classList.toggle('transparent', scrollY <= 10); // At the very top
        navbar.classList.toggle('visible', scrollY > 10);      // Blurred background
        navbar.classList.toggle('scrolled', scrollY > 50);     // Shrunk
        
        ticking = false;
    }
    
    function handleNavbarScroll() {
        if (!ticking) {
            requestAnimationFrame(updateNavbar);
            ticking = true;
        }
    }
    
    // Add scroll event listener for navbar shrinking
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    
    // Initial check
    updateNavbar();
});

// Work page navbar shrink on scroll
document.addEventListener('DOMContentLoaded', function() {
    const workNavbar = document.querySelector('.work-navbar');
    if (!workNavbar) return; // Only run on work page
    
    let ticking = false;
    let lastScrollY = window.scrollY;
    
    function updateWorkNavbar() {
        const currentScrollY = window.scrollY;
        const shouldBeScrolled = currentScrollY > 50;
        const isScrolled = workNavbar.classList.contains('scrolled');
        const isTransparent = workNavbar.classList.contains('transparent');
        const isVisible = workNavbar.classList.contains('visible');
        
        // Handle transparency states
        if (currentScrollY <= 10) {
            // At the very top - fully transparent
            if (!workNavbar.classList.contains('transparent')) {
                workNavbar.classList.add('transitioning');
                workNavbar.classList.add('transparent');
                workNavbar.classList.remove('visible', 'scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    workNavbar.classList.remove('transitioning');
                }, 600);
            }
        } else if (currentScrollY > 10 && currentScrollY <= 50) {
            // Scrolled but not enough to shrink - visible with blur
            if (!workNavbar.classList.contains('visible') || workNavbar.classList.contains('scrolled')) {
                workNavbar.classList.add('transitioning');
                workNavbar.classList.remove('transparent');
                workNavbar.classList.add('visible');
                workNavbar.classList.remove('scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    workNavbar.classList.remove('transitioning');
                }, 600);
            }
        } else {
            // Scrolled enough to shrink - visible and shrunk
            workNavbar.classList.remove('transparent');
            workNavbar.classList.add('visible');
            
            if (shouldBeScrolled && !isScrolled) {
                workNavbar.classList.add('transitioning');
                workNavbar.classList.add('scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    workNavbar.classList.remove('transitioning');
                }, 600);
            } else if (!shouldBeScrolled && isScrolled) {
                workNavbar.classList.add('transitioning');
                workNavbar.classList.remove('scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    workNavbar.classList.remove('transitioning');
                }, 600);
            }
        }
        
        lastScrollY = currentScrollY;
        ticking = false;
    }
    
    function handleWorkNavbarScroll() {
        if (!ticking) {
            requestAnimationFrame(updateWorkNavbar);
            ticking = true;
        }
    }
    
    // Add scroll event listener for work navbar shrinking
    window.addEventListener('scroll', handleWorkNavbarScroll, { passive: true });
    
    // Set initial navbar state
    workNavbar.classList.add('transparent');
    
    // Initial check
    updateWorkNavbar();
});

// Projects page navbar shrink on scroll
document.addEventListener('DOMContentLoaded', function() {
    const projectsNavbar = document.querySelector('.projects-navbar');
    if (!projectsNavbar) return; // Only run on projects page

    let ticking = false;
    let lastScrollY = window.scrollY;

    function updateProjectsNavbar() {
        const currentScrollY = window.scrollY;
        const shouldBeScrolled = currentScrollY > 50;
        const isScrolled = projectsNavbar.classList.contains('scrolled');

        // Handle transparency states
        if (currentScrollY <= 10) {
            // At the very top - fully transparent
            if (!projectsNavbar.classList.contains('transparent')) {
                projectsNavbar.classList.add('transitioning');
                projectsNavbar.classList.add('transparent');
                projectsNavbar.classList.remove('visible', 'scrolled');
                setTimeout(() => {
                    projectsNavbar.classList.remove('transitioning');
                }, 600);
            }
        } else if (currentScrollY > 10 && currentScrollY <= 50) {
            // Scrolled but not enough to shrink - visible with blur
            if (!projectsNavbar.classList.contains('visible') || projectsNavbar.classList.contains('scrolled')) {
                projectsNavbar.classList.add('transitioning');
                projectsNavbar.classList.remove('transparent');
                projectsNavbar.classList.add('visible');
                projectsNavbar.classList.remove('scrolled');
                setTimeout(() => {
                    projectsNavbar.classList.remove('transitioning');
                }, 600);
            }
        } else {
            // Scrolled enough to shrink - visible and shrunk
            projectsNavbar.classList.remove('transparent');
            projectsNavbar.classList.add('visible');

            if (shouldBeScrolled && !isScrolled) {
                projectsNavbar.classList.add('transitioning');
                projectsNavbar.classList.add('scrolled');
                setTimeout(() => {
                    projectsNavbar.classList.remove('transitioning');
                }, 600);
            } else if (!shouldBeScrolled && isScrolled) {
                projectsNavbar.classList.add('transitioning');
                projectsNavbar.classList.remove('scrolled');
                setTimeout(() => {
                    projectsNavbar.classList.remove('transitioning');
                }, 600);
            }
        }

        lastScrollY = currentScrollY;
        ticking = false;
    }

    function handleProjectsNavbarScroll() {
        if (!ticking) {
            requestAnimationFrame(updateProjectsNavbar);
            ticking = true;
        }
    }

    window.addEventListener('scroll', handleProjectsNavbarScroll, { passive: true });
    projectsNavbar.classList.add('transparent');
    updateProjectsNavbar();
});

// University page navbar shrink on scroll
document.addEventListener('DOMContentLoaded', function() {
    const universityNavbar = document.querySelector('.university-navbar');
    if (!universityNavbar) return; // Only run on university page
    
    let ticking = false;
    let lastScrollY = window.scrollY;
    
    function updateUniversityNavbar() {
        const currentScrollY = window.scrollY;
        const shouldBeScrolled = currentScrollY > 50;
        const isScrolled = universityNavbar.classList.contains('scrolled');
        const isTransparent = universityNavbar.classList.contains('transparent');
        const isVisible = universityNavbar.classList.contains('visible');
        
        // Handle transparency states
        if (currentScrollY <= 10) {
            // At the very top - fully transparent
            if (!universityNavbar.classList.contains('transparent')) {
                universityNavbar.classList.add('transitioning');
                universityNavbar.classList.add('transparent');
                universityNavbar.classList.remove('visible', 'scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    universityNavbar.classList.remove('transitioning');
                }, 600);
            }
        } else if (currentScrollY > 10 && currentScrollY <= 50) {
            // Scrolled but not enough to shrink - visible with blur
            if (!universityNavbar.classList.contains('visible') || universityNavbar.classList.contains('scrolled')) {
                universityNavbar.classList.add('transitioning');
                universityNavbar.classList.remove('transparent');
                universityNavbar.classList.add('visible');
                universityNavbar.classList.remove('scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    universityNavbar.classList.remove('transitioning');
                }, 600);
            }
        } else {
            // Scrolled enough to shrink - visible and shrunk
            universityNavbar.classList.remove('transparent');
            universityNavbar.classList.add('visible');
            
            if (shouldBeScrolled && !isScrolled) {
                universityNavbar.classList.add('transitioning');
                universityNavbar.classList.add('scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    universityNavbar.classList.remove('transitioning');
                }, 600);
            } else if (!shouldBeScrolled && isScrolled) {
                universityNavbar.classList.add('transitioning');
                universityNavbar.classList.remove('scrolled');
                // Show indicator after transition completes
                setTimeout(() => {
                    universityNavbar.classList.remove('transitioning');
                }, 600);
            }
        }
        
        lastScrollY = currentScrollY;
        ticking = false;
    }
    
    function handleUniversityNavbarScroll() {
        if (!ticking) {
            requestAnimationFrame(updateUniversityNavbar);
            ticking = true;
        }
    }
    
    // Add scroll event listener for university navbar shrinking
    window.addEventListener('scroll', handleUniversityNavbarScroll, { passive: true });
    
    // Set initial navbar state
    universityNavbar.classList.add('transparent');
    
    // Initial check
    updateUniversityNavbar();
});

// Section indicator for the work, projects and university navbars.
document.addEventListener('DOMContentLoaded', function() {
    const links = Array.from(document.querySelectorAll('.work-nav-link, .projects-nav-link, .university-nav-link'));
    const items = links
        .map(link => ({ link, section: document.getElementById(link.getAttribute('href').slice(1)) }))
        .filter(item => item.section);
    if (!items.length) return;
    
    const line = document.createElement('div');
    line.className = 'nav-indicator';
    links[0].parentElement.appendChild(line);
    const indicator = createNavIndicator(links[0].closest('nav'), line);
    
    // A hovered link shows its own underline instead
    links.forEach(link => {
        link.addEventListener('mouseenter', () => line.classList.add('hover-hidden'));
        link.addEventListener('mouseleave', () => line.classList.remove('hover-hidden'));
    });
    
    let holdTimer = null; // Set while a nav click is scrolling the page
    
    // The current section is the last one to pass 30% down the screen. Sections without
    // their own link (e.g. Greenfield) count as part of the link before them.
    function updateCurrent() {
        if (holdTimer) return;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 100;
        const threshold = window.innerHeight * 0.3;
        const passed = items.filter(item => item.section.getBoundingClientRect().top <= threshold);
        const current = atBottom ? items[items.length - 1] : passed[passed.length - 1] || items[0];
        indicator.moveTo(current.link);
    }
    
    function release() {
        clearTimeout(holdTimer);
        holdTimer = null;
    }
    
    // Keep the clicked link current until scrolling has stopped
    function hold() {
        clearTimeout(holdTimer);
        holdTimer = setTimeout(release, 150);
    }
    
    items.forEach(item => item.link.addEventListener('click', function() {
        indicator.moveTo(item.link);
        hold();
    }));
    
    window.addEventListener('scroll', function() {
        if (holdTimer) hold();
        updateCurrent();
    }, { passive: true });
    
    ['wheel', 'touchstart', 'keydown'].forEach(type => window.addEventListener(type, release, { passive: true }));
    window.addEventListener('resize', updateCurrent);
    
    updateCurrent();
});

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    const navIndicator = document.querySelector('.nav-indicator');
    const navbar = document.querySelector('.navbar');
    
    let currentSection = 'home';
    let scrollLockTimer = null; // Set while a nav click is scrolling the page
    
    // Check if we're on a subpage
    const isSubpage = !navbar; // Only the main page has .navbar
    
    const indicator = !isSubpage && navIndicator ? createNavIndicator(navbar, navIndicator) : null;
    
    // Set active navigation link for subpages (compare href strings — avoid querySelector injection from pathname)
    if (isSubpage) {
        const segment = window.location.pathname.split('/').pop() || '';
        const currentPage = segment.replace(/\.html$/i, '');
        const expectedHref = `/#${currentPage}`;
        document.querySelectorAll('.nav-link').forEach(function (link) {
            if (link.getAttribute('href') === expectedHref) {
                link.classList.add('active');
            }
        });
    }
    
    // Function to update active section based on scroll position (only for main page)
    function updateActiveSection() {
        if (isSubpage || scrollLockTimer) return; // Don't chase sections passed during a click scroll
        
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        
        // Use scroll position to determine active section
        let newSection = 'home';
        
        // Get section positions
        const workSection = document.getElementById('work');
        const projectsSection = document.getElementById('projects');
        const universitySection = document.getElementById('university');
        const publicationsSection = document.getElementById('publications');
        const connectSection = document.getElementById('connect');
        
        // Determine active section based on scroll position
        // If at the very top of the page, always show "home" as active
        if (scrollY <= 50) {
            newSection = 'home';
        } else {
            // Check which section is currently in the viewport
            // Use a smaller threshold to make it more responsive
            const scrollThreshold = scrollY + (windowHeight * 0.3); // 30% down from top of viewport
            
            // Special case: if we're near the bottom of the page, always show connect
            const documentHeight = document.documentElement.scrollHeight;
            const bottomThreshold = documentHeight - windowHeight - 100; // 100px from bottom
            
            if (scrollY >= bottomThreshold) {
                newSection = 'connect';
            } else if (scrollThreshold < workSection.offsetTop) {
                newSection = 'home'; // Home includes the About section
            } else if (scrollThreshold < projectsSection.offsetTop) {
                newSection = 'work';
            } else if (scrollThreshold < universitySection.offsetTop) {
                newSection = 'projects';
            } else if (scrollThreshold < publicationsSection.offsetTop) {
                newSection = 'university';
            } else if (scrollThreshold < connectSection.offsetTop) {
                newSection = 'publications';
            } else {
                newSection = 'connect';
            }
        }
        
        if (newSection !== currentSection) {
            currentSection = newSection;
            updateIndicator();
        }
    }
    
    // Slide the indicator to the active section's link
    function updateIndicator() {
        if (indicator) indicator.moveTo(document.querySelector(`[data-section="${currentSection}"]`));
    }
    
    // Hold the clicked section until scrolling has stopped
    function lockSectionDuringScroll() {
        clearTimeout(scrollLockTimer);
        scrollLockTimer = setTimeout(unlockSection, 150);
    }
    
    function unlockSection() {
        clearTimeout(scrollLockTimer);
        scrollLockTimer = null;
    }
    
    // Add hover event listeners
    navLinks.forEach(link => {
        link.addEventListener('mouseenter', function() {
            if (isSubpage) return; // Don't handle hover effects on subpages
            
            // Show hover line
            this.classList.add('hover');
            
            // Hide the main indicator
            if (navIndicator) navIndicator.classList.add('hover-hidden');
        });
        
        link.addEventListener('mouseleave', function() {
            if (isSubpage) return; // Don't handle hover effects on subpages
            
            // Hide hover line
            this.classList.remove('hover');
            
            // Show the main indicator again
            if (navIndicator) navIndicator.classList.remove('hover-hidden');
        });
        
        // Add click event listeners
        link.addEventListener('click', function(e) {
            // For subpages, let the default behavior happen (navigation to main page with hash)
            if (isSubpage) {
                return;
            }
            
            // For main page, handle smooth scrolling
            e.preventDefault();
            const targetId = this.getAttribute('data-section');
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                currentSection = targetId;
                lockSectionDuringScroll();
                updateIndicator();
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // Add scroll event listener (only for main page)
    if (!isSubpage) {
        // Separate scroll listener for section detection
        window.addEventListener('scroll', function() {
            if (scrollLockTimer) lockSectionDuringScroll(); // Still moving, so extend the hold
            updateActiveSection();
        }, { passive: true });
        
        // If the visitor takes over mid-scroll, go back to following the page
        ['wheel', 'touchstart', 'keydown'].forEach(function(type) {
            window.addEventListener(type, unlockSection, { passive: true });
        });
        
        // Initial setup - let scroll detection determine the active section
        updateActiveSection();
        updateIndicator();
        
    }
    
    // Handle back button functionality
    const backButton = document.querySelector('.back-button');
    if (backButton) {
        backButton.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Same-origin only: substring match on hostname is unsafe (e.g. attacker.example.com contains "example.com")
            let sameOriginReferrer = false;
            try {
                if (document.referrer) {
                    sameOriginReferrer = new URL(document.referrer).origin === window.location.origin;
                }
            } catch (_) {
                sameOriginReferrer = false;
            }
            if (sameOriginReferrer) {
                window.history.back();
            } else {
                window.location.href = '/';
            }
        });
    }

    // Experience card toggle functionality
    function toggleCard(header) {
        const card = header.parentElement;
        const content = card.querySelector('.card-content');
        const arrow = header.querySelector('.dropdown-arrow');
        
        // Toggle expanded state
        const isExpanded = content.classList.contains('expanded');
        
        if (isExpanded) {
            // Collapse
            content.classList.remove('expanded');
            header.classList.remove('expanded');
        } else {
            // Expand
            content.classList.add('expanded');
            header.classList.add('expanded');
        }
    }
});


