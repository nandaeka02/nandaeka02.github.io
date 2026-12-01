document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const navbar = document.getElementById('navbar');
    const loadMoreBtn = document.getElementById('loadMore');
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const btnTop = document.getElementById('btnTop');
    const currentYear = document.getElementById('currentYear');

    let projects = [];
    let visibleProjects = 3;

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    const theme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }

    themeToggle.addEventListener('click', toggleTheme);

    const themeToggleMobile = document.getElementById('themeToggleMobile');
    if (themeToggleMobile) {
        themeToggleMobile.addEventListener('click', toggleTheme);
    }

    function setMobileMenuOpen(isOpen) {
        hamburger.classList.toggle('active', isOpen);
        mobileMenu.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        hamburger.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
    }

    hamburger.addEventListener('click', () => {
        setMobileMenuOpen(!mobileMenu.classList.contains('open'));
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    const sectionNavLinks = document.querySelectorAll('.nav-link[href^="#"]');
    const pageSections = document.querySelectorAll('main section[id]');

    function setActiveSection(sectionId) {
        sectionNavLinks.forEach(link => {
            const isActive = link.getAttribute('href') === `#${sectionId}`;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    const sectionObserver = new IntersectionObserver(
        (entries) => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

            if (visible.length > 0) {
                setActiveSection(visible[0].target.id);
            }
        },
        {
            root: null,
            rootMargin: '-35% 0px -50% 0px',
            threshold: [0, 0.15, 0.35, 0.55]
        }
    );

    pageSections.forEach(section => sectionObserver.observe(section));
    if (pageSections.length > 0) {
        setActiveSection(pageSections[0].id);
    }

    function updateNavbarOnScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }

    window.addEventListener('scroll', updateNavbarOnScroll, { passive: true });
    updateNavbarOnScroll();

    function loadProjects() {
        const grid = document.getElementById('projectsGrid');
        const data = window.PROJECTS_DATA;

        if (!Array.isArray(data) || data.length === 0) {
            grid.innerHTML = '<p class="error">Failed to load projects. Please try again later.</p>';
            return;
        }

        projects = [...data];
        projects.sort((a, b) => b.is_highlight - a.is_highlight);
        renderProjects();
    }

    function renderProjects() {
        const grid = document.getElementById('projectsGrid');
        const projectsToShow = projects.slice(0, visibleProjects);

        grid.innerHTML = projectsToShow.map((project, index) => {
            const thumb = `
                    <img src="${project.image}" alt="${project.title}" loading="lazy">
                    ${project.is_highlight ? '<span class="project-badge">Featured</span>' : ''}`;
            const techStack = project.tech_stack && project.tech_stack.length
                ? `<div class="project-tech">
                        ${project.tech_stack.map(tech => `<span class="tech-pill">${tech}</span>`).join('')}
                    </div>`
                : '';
            const projectLink = project.link
                ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-link">
                        Direct to Project
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    </a>`
                : '';

            return `
            <article class="project-card reveal" style="animation-delay: ${index * 0.1}s">
                ${project.link
                    ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-thumb">${thumb}</a>`
                    : `<div class="project-thumb">${thumb}</div>`}
                <div class="project-body">
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    ${techStack}
                    ${projectLink}
                </div>
            </article>
        `;
        }).join('');

        document.querySelectorAll('.project-card').forEach(card => observer.observe(card));

        if (visibleProjects >= projects.length) {
            loadMoreBtn.classList.add('hidden');
        } else {
            loadMoreBtn.classList.remove('hidden');
        }
    }

    loadMoreBtn.addEventListener('click', () => {
        visibleProjects = projects.length;
        renderProjects();
    });

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = contactForm.querySelector('.btn-submit');
        submitBtn.classList.add('loading');
        formStatus.style.display = 'none';

        const formData = new FormData(contactForm);

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                formStatus.className = 'form-status success';
                formStatus.textContent = 'Thank you! Your message has been sent successfully.';
                contactForm.reset();
            } else {
                throw new Error(data.message || 'Something went wrong');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            formStatus.className = 'form-status error';
            formStatus.textContent = 'Sorry, there was an error sending your message. Please try again.';
        } finally {
            submitBtn.classList.remove('loading');
            formStatus.style.display = 'block';
        }
    });

    btnTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    loadProjects();
});