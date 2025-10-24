// ===================================
// Gallery & Lightbox Functionality
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('galleryModal');
    const modalImage = document.getElementById('modalImage');
    const modalClose = document.getElementById('modalClose');
    const modalPrev = document.getElementById('modalPrev');
    const modalNext = document.getElementById('modalNext');

    let currentImageIndex = 0;
    let galleryImages = [];

    // Collect all gallery images
    galleryItems.forEach((item, index) => {
        const imageSrc = item.getAttribute('data-image');
        galleryImages.push(imageSrc);

        // Add click event to open modal
        item.addEventListener('click', function() {
            openModal(index);
        });

        // Add keyboard accessibility
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Open image ${index + 1} in gallery`);

        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(index);
            }
        });
    });

    // Open modal and display image
    function openModal(index) {
        currentImageIndex = index;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        displayImage(currentImageIndex);

        // Add fade-in animation
        modalImage.style.opacity = '0';
        setTimeout(() => {
            modalImage.style.transition = 'opacity 0.3s ease';
            modalImage.style.opacity = '1';
        }, 10);
    }

    // Close modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // Display image in modal
    function displayImage(index) {
        if (index >= 0 && index < galleryImages.length) {
            modalImage.src = galleryImages[index];
            modalImage.alt = `Gallery image ${index + 1}`;
            currentImageIndex = index;
        }
    }

    // Navigate to previous image
    function previousImage() {
        currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
        displayImage(currentImageIndex);
    }

    // Navigate to next image
    function nextImage() {
        currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
        displayImage(currentImageIndex);
    }

    // Event Listeners
    modalClose.addEventListener('click', closeModal);
    modalPrev.addEventListener('click', previousImage);
    modalNext.addEventListener('click', nextImage);

    // Close modal when clicking outside the image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!modal.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeModal();
                break;
            case 'ArrowLeft':
                previousImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
        }
    });

    // Touch/swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    modal.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const swipeDistance = touchEndX - touchStartX;

        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                previousImage(); // Swipe right
            } else {
                nextImage(); // Swipe left
            }
        }
    }

    // Preload adjacent images for better performance
    function preloadAdjacentImages(index) {
        const prevIndex = (index - 1 + galleryImages.length) % galleryImages.length;
        const nextIndex = (index + 1) % galleryImages.length;

        [prevIndex, nextIndex].forEach(i => {
            const img = new Image();
            img.src = galleryImages[i];
        });
    }

    // Preload images when modal opens
    modal.addEventListener('transitionend', function() {
        if (modal.classList.contains('active')) {
            preloadAdjacentImages(currentImageIndex);
        }
    });

    // ===================================
    // Gallery Grid Animation on Scroll
    // ===================================
    const galleryObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 50); // Stagger animation
                galleryObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe gallery items for animation
    galleryItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        galleryObserver.observe(item);
    });

    // ===================================
    // Gallery Masonry Layout (Optional Enhancement)
    // ===================================
    function adjustGalleryLayout() {
        const grid = document.querySelector('.gallery-grid');
        if (!grid) return;

        // This is a simple layout adjustment
        // For more complex masonry, consider using a library like Masonry.js
        const items = grid.querySelectorAll('.gallery-item');
        items.forEach(item => {
            const img = item.querySelector('img');
            if (img.complete) {
                item.style.gridRowEnd = `span ${Math.ceil(img.offsetHeight / 10)}`;
            } else {
                img.addEventListener('load', function() {
                    item.style.gridRowEnd = `span ${Math.ceil(this.offsetHeight / 10)}`;
                });
            }
        });
    }

    // Adjust layout on load and resize
    window.addEventListener('load', adjustGalleryLayout);
    window.addEventListener('resize', debounce(adjustGalleryLayout, 250));

    // ===================================
    // Utility Functions
    // ===================================

    // Debounce function for performance
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Add loading state to images
    galleryItems.forEach(item => {
        const img = item.querySelector('img');
        if (!img.complete) {
            item.classList.add('loading');
            img.addEventListener('load', function() {
                item.classList.remove('loading');
            });
        }
    });

    // ===================================
    // Image Error Handling
    // ===================================
    document.querySelectorAll('.gallery-item img').forEach(img => {
        img.addEventListener('error', function() {
            this.parentElement.style.display = 'none';
            console.warn('Failed to load image:', this.src);
        });
    });

    // Modal image error handling
    modalImage.addEventListener('error', function() {
        this.alt = 'Image failed to load';
        this.style.background = '#f0f0f0';
    });

    // ===================================
    // Accessibility Enhancements
    // ===================================

    // Trap focus within modal when open
    const focusableElements = modal.querySelectorAll('button, [tabindex="0"]');
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', function(e) {
        if (!modal.classList.contains('active')) return;

        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        }
    });

    // Set initial focus when modal opens
    const originalOpenModal = openModal;
    openModal = function(index) {
        originalOpenModal(index);
        setTimeout(() => modalClose.focus(), 100);
    };

    console.log('Gallery initialized with', galleryImages.length, 'images');
});
