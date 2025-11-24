// Cart functionality
let cart = [];
let cartCount = 0;

// Initialize particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Scroll animations
function handleScroll() {
    const header = document.getElementById('header');
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    // Animate elements on scroll
    animateOnScroll();
}

// Animate elements when they come into view
function animateOnScroll() {
    const elements = document.querySelectorAll('.product-card, .review-card');

    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementBottom = element.getBoundingClientRect().bottom;

        if (elementTop < window.innerHeight && elementBottom > 0) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}

// Initialize card animations
function initializeCardAnimations() {
    const cards = document.querySelectorAll('.product-card, .review-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        card.style.transitionDelay = (index * 0.1) + 's';
    });
}

// Add to cart functionality
function addToCart(productName, price) {
    cart.push({ name: productName, price: price });
    cartCount++;
    updateCartCount();
    showNotification(`تم إضافة ${productName} إلى السلة!`);
    animateCartIcon();
}

// Update cart count
function updateCartCount() {
    const cartCountElement = document.querySelector('.cart-count');
    cartCountElement.textContent = cartCount;
    cartCountElement.style.animation = 'none';
    setTimeout(() => {
        cartCountElement.style.animation = 'bounce 0.5s ease';
    }, 10);
}

// Animate cart icon
function animateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.animation = 'none';
    setTimeout(() => {
        cartIcon.style.animation = 'shake 0.5s ease';
    }, 10);
}

// Show notification
function showNotification(message) {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 50px;
        box-shadow: 0 8px 32px rgba(255, 107, 53, 0.5);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 0.8rem;
        font-weight: 600;
        animation: slideInRight 0.5s ease, slideOutRight 0.5s ease 2.5s;
        font-family: 'Rajdhani', sans-serif;
    `;

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Smooth scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Hero image rotation
function rotateHeroImage() {
    const heroImages = [
        'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop'
    ];

    let currentIndex = 0;
    const heroImage = document.getElementById('hero-image');

    setInterval(() => {
        currentIndex = (currentIndex + 1) % heroImages.length;
        heroImage.style.opacity = '0';

        setTimeout(() => {
            heroImage.src = heroImages[currentIndex];
            heroImage.style.opacity = '1';
        }, 500);
    }, 5000);
}

// Parallax effect for hero section
function handleParallax() {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.hero-visual');

    parallaxElements.forEach(element => {
        const speed = 0.5;
        element.style.transform = `translateY(${scrolled * speed}px)`;
    });
}

// Add hover effect to product cards
function initializeProductCardEffects() {
    const productCards = document.querySelectorAll('.product-card');

    productCards.forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.zIndex = '10';
        });

        card.addEventListener('mouseleave', function () {
            this.style.zIndex = '1';
        });
    });
}

// Animate numbers (for potential stats section)
function animateNumber(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Add CSS animations dynamically
function addDynamicAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        @keyframes bounce {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.3); }
        }
        
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes glow {
            0%, 100% {
                box-shadow: 0 0 20px rgba(255, 107, 53, 0.5);
            }
            50% {
                box-shadow: 0 0 40px rgba(255, 107, 53, 0.8);
            }
        }
    `;
    document.head.appendChild(style);
}

// Mouse move effect for cards
function initializeMouseEffects() {
    const cards = document.querySelectorAll('.product-card, .review-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });
}

// Initialize gradient animation on buttons
function initializeButtonEffects() {
    const buttons = document.querySelectorAll('.btn, .add-to-cart');

    buttons.forEach(button => {
        button.addEventListener('mousemove', (e) => {
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            button.style.setProperty('--mouse-x', x + 'px');
            button.style.setProperty('--mouse-y', y + 'px');
        });
    });
}

// Lazy loading for images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img');

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => {
        imageObserver.observe(img);
    });
}

// Add loading effect to images
function addImageLoadingEffect() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.5s ease';

        img.addEventListener('load', function () {
            this.style.opacity = '1';
        });
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    // Check authentication status
    checkAuthStatus();

    // Create particles
    createParticles();

    // Add dynamic animations
    addDynamicAnimations();

    // Initialize card animations
    initializeCardAnimations();

    // Initialize product card effects
    initializeProductCardEffects();

    // Initialize mouse effects
    initializeMouseEffects();

    // Initialize button effects
    initializeButtonEffects();

    // Initialize lazy loading
    initializeLazyLoading();

    // Add image loading effect
    addImageLoadingEffect();

    // Start hero image rotation
    rotateHeroImage();

    // Trigger initial animation
    setTimeout(animateOnScroll, 100);

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('scroll', handleParallax);

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });

    console.log('🎬 CinePresets Store Initialized!');
    console.log('🎨 Cinematic presets ready to transform your videos!');
});

// Check authentication status
function checkAuthStatus() {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');

    if (token && userStr) {
        try {
            const user = JSON.parse(userStr);
            displayUserProfile(user);
        } catch (error) {
            console.error('Error parsing user data:', error);
            clearAuthData();
        }
    }
}

// Display user profile in navigation
function displayUserProfile(user) {
    const authButtons = document.getElementById('authButtons');
    if (authButtons) {
        authButtons.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="text-align: right;">
                    <div style="font-weight: 600; color: var(--color-light); font-size: 0.9rem;">
                        ${user.fullName || user.username}
                    </div>
                    <div style="font-size: 0.75rem; color: var(--color-accent);">
                        ${user.email}
                    </div>
                </div>
                <button onclick="logout()" class="btn btn-secondary" style="padding: 0.6rem 1.5rem; font-size: 0.9rem;">
                    <i class="fas fa-sign-out-alt"></i> خروج
                </button>
            </div>
        `;
    }
}

// Logout function
function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        clearAuthData();
        showNotification('تم تسجيل الخروج بنجاح');
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
}

// Clear authentication data
function clearAuthData() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('user');
}

// Handle window resize
let resizeTimer;
window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
        // Recalculate animations if needed
        animateOnScroll();
    }, 250);
});

// Add custom cursor effect (optional enhancement)
function initializeCustomCursor() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.cssText = `
        width: 20px;
        height: 20px;
        border: 2px solid var(--color-primary);
        border-radius: 50%;
        position: fixed;
        pointer-events: none;
        z-index: 9999;
        transition: transform 0.2s ease;
        display: none;
    `;
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursor.style.display = 'block';
    });

    document.querySelectorAll('a, button').forEach(element => {
        element.addEventListener('mouseenter', () => {
            cursor.style.transform = 'scale(1.5)';
        });
        element.addEventListener('mouseleave', () => {
            cursor.style.transform = 'scale(1)';
        });
    });
}

// Performance optimization: Debounce function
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

// Optimized scroll handler
const optimizedScrollHandler = debounce(function () {
    handleScroll();
    handleParallax();
}, 10);

// Replace scroll listeners with optimized version
window.removeEventListener('scroll', handleScroll);
window.removeEventListener('scroll', handleParallax);
window.addEventListener('scroll', optimizedScrollHandler);
