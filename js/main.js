// ===================================
// Navigation & Scroll Effects
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link based on scroll position
        updateActiveNavLink();
    });

    // Mobile menu toggle
    mobileMenuToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        this.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
        });
    });

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Update active nav link based on scroll position
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');
            const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                if (correspondingLink) {
                    correspondingLink.classList.add('active');
                }
            }
        });
    }

    // ===================================
    // Menu Tab Filtering
    // ===================================
    const menuTabs = document.querySelectorAll('.menu-tab');
    const menuGrid = document.getElementById('menuGrid');

    // Load menu data
    fetch('menu.json')
        .then(response => response.json())
        .then(data => {
            renderMenu(data, 'all');
            setupMenuTabs(data);
        })
        .catch(error => console.error('Error loading menu:', error));

    function renderMenu(menuData, category) {
        menuGrid.innerHTML = '';

        menuData.categories.forEach(cat => {
            if (category === 'all' || category === cat.name.toLowerCase().split(' ')[0]) {
                const categorySection = document.createElement('div');
                categorySection.className = 'menu-category';
                categorySection.innerHTML = `
                    <h3 class="menu-category-title">${cat.name}</h3>
                    <div class="menu-grid">
                        ${cat.items.map(item => `
                            <div class="menu-item">
                                <div class="menu-item-header">
                                    <span class="menu-item-name">${item.name}</span>
                                    <span class="menu-item-price">${item.price}</span>
                                </div>
                                ${item.description ? `<p class="menu-item-description">${item.description}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                `;
                menuGrid.appendChild(categorySection);
            }
        });

        // Add fade-in animation
        menuGrid.classList.add('fade-in');
    }

    function setupMenuTabs(menuData) {
        menuTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                menuTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');

                const category = this.getAttribute('data-category');
                renderMenu(menuData, category);
            });
        });
    }

    // ===================================
    // Reviews Loading
    // ===================================
    const reviewsGrid = document.getElementById('reviewsGrid');

    fetch('reviews.json')
        .then(response => response.json())
        .then(data => {
            renderReviews(data.reviews);
        })
        .catch(error => console.error('Error loading reviews:', error));

    function renderReviews(reviews) {
        reviewsGrid.innerHTML = reviews.map(review => `
            <div class="review-card">
                <div class="review-header">
                    <span class="review-author">${review.author}</span>
                    <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                </div>
                <p class="review-text">"${review.text}"</p>
                <div class="review-meta">
                    <span class="review-date">${review.date}</span>
                    <span class="review-source">${review.source}</span>
                </div>
            </div>
        `).join('');
    }

    // ===================================
    // Contact Form Validation & Handling
    // ===================================
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            message: document.getElementById('message').value
        };

        // Basic validation
        if (!formData.name || !formData.email || !formData.message) {
            alert('Please fill in all required fields.');
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(formData.email)) {
            alert('Please enter a valid email address.');
            return;
        }

        // Simulate form submission (in production, send to server)
        alert('Thank you for your message! We will get back to you soon.');
        contactForm.reset();

        // In production, you would send this data to your server:
        // fetch('/api/contact', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(formData)
        // });
    });

    // ===================================
    // Intersection Observer for Animations
    // ===================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.feature-item, .menu-item, .review-card, .info-card, .contact-item').forEach(el => {
        observer.observe(el);
    });

    // ===================================
    // Scroll to Top Button (Optional)
    // ===================================
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '↑';
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 50%;
        font-size: 1.5rem;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 999;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
    `;
    document.body.appendChild(scrollToTopBtn);

    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            scrollToTopBtn.style.opacity = '1';
            scrollToTopBtn.style.visibility = 'visible';
        } else {
            scrollToTopBtn.style.opacity = '0';
            scrollToTopBtn.style.visibility = 'hidden';
        }
    });

    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    scrollToTopBtn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-5px)';
    });

    scrollToTopBtn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });

    // ===================================
    // Performance Optimization
    // ===================================

    // Lazy load images
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
        imageObserver.observe(img);
    });

    // ===================================
    // Console Welcome Message
    // ===================================
    console.log('%c Welcome to Zaher\'s Lounge! ', 'background: #c9a86a; color: white; font-size: 20px; padding: 10px;');
    console.log('%c Enjoy your visit! ☕🍸 ', 'color: #c9a86a; font-size: 14px;');
});
