// Main JavaScript for InfraEdge Website

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const header = document.getElementById('header');
    const floatingCta = document.getElementById('floating-cta');

    // Mobile menu toggle
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });
    }

    // Scroll-triggered animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve after revealing for performance
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all scroll-reveal elements
    document.querySelectorAll('.scroll-reveal, .scroll-reveal-container').forEach(el => {
        observer.observe(el);
    });

    // Parallax effect on scroll
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Header shadow on scroll
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Show floating CTA after scrolling 500px with smooth animation
        if (floatingCta) {
            if (window.scrollY > 500) {
                floatingCta.classList.remove('hidden');
                floatingCta.classList.add('flex');
                // Add pulse animation when first shown
                if (!floatingCta.dataset.shown) {
                    floatingCta.dataset.shown = 'true';
                    floatingCta.style.animation = 'none';
                    setTimeout(() => {
                        floatingCta.style.animation = '';
                    }, 10);
                }
            } else {
                floatingCta.classList.add('hidden');
                floatingCta.classList.remove('flex');
                floatingCta.dataset.shown = 'false';
            }
        }

        // Parallax effect for hero background
        const heroSection = document.getElementById('hero-section');
        if (heroSection && scrollTop < heroSection.offsetHeight) {
            const parallaxElements = heroSection.querySelectorAll('.parallax-slow');
            parallaxElements.forEach(el => {
                el.style.transform = `translateY(${scrollTop * 0.5}px)`;
            });
        }

        lastScrollTop = scrollTop;
    });


    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerHeight = header.offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // FAQ accordion functionality
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', function() {
                // Close all other items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                    }
                });
                // Toggle current item
                item.classList.toggle('active');
            });
        }
    });

    // Form handling
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }

    const auditForm = document.getElementById('audit-form');
    if (auditForm) {
        auditForm.addEventListener('submit', handleFormSubmit);
    }
});

// Form submission handler
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner inline-block mr-2"></span>Submitting...';
    
    try {
        // Collect form data
        const formData = new FormData(form);
        const data = {
            full_name: formData.get('name') || formData.get('full_name'),
            company_name: formData.get('company'),
            email: formData.get('email'),
            team_size: formData.get('team_size'),
            cloud_provider: formData.getAll('cloud_provider'),
            challenge: formData.get('challenge') || formData.get('message'),
            interests: formData.getAll('interests'),
            best_time: formData.get('best_time'),
            opt_in: formData.get('opt_in') === 'on',
            source_page: window.location.pathname,
            lead_type: form.id === 'audit-form' ? 'Audit Request' : 'Contact Form',
            status: 'New',
            notes: ''
        };

        // Submit to Table API
        const response = await fetch('tables/leads', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            // Show success message
            showNotification('Thank you! We\'ll contact you within 24 hours.', 'success');
            form.reset();
            
            // Redirect to thank you page after 2 seconds
            setTimeout(() => {
                window.location.href = 'thank-you.html';
            }, 2000);
        } else {
            throw new Error('Submission failed');
        }
    } catch (error) {
        console.error('Form submission error:', error);
        showNotification('Something went wrong. Please try again or email us at support@infraedge.io', 'error');
    } finally {
        // Reset button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-24 right-8 z-50 px-6 py-4 rounded-lg shadow-2xl max-w-md success-message ${
        type === 'success' ? 'bg-emerald-500 text-white' : 
        type === 'error' ? 'bg-red-500 text-white' : 
        'bg-blue-500 text-white'
    }`;
    notification.innerHTML = `
        <div class="flex items-start space-x-3">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} text-xl mt-0.5"></i>
            <div class="flex-1">
                <p class="font-semibold">${message}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Real-time form validation
function setupFormValidation(formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.classList.add('border-red-500');
                showValidationError(this, 'Please enter a valid email address');
            } else {
                this.classList.remove('border-red-500');
                removeValidationError(this);
            }
        });
    }

    // Required field validation
    const requiredInputs = form.querySelectorAll('[required]');
    requiredInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (!this.value.trim()) {
                this.classList.add('border-red-500');
                showValidationError(this, 'This field is required');
            } else {
                this.classList.remove('border-red-500');
                removeValidationError(this);
            }
        });
    });
}

function showValidationError(input, message) {
    removeValidationError(input);
    const error = document.createElement('p');
    error.className = 'text-red-500 text-sm mt-1 validation-error';
    error.textContent = message;
    input.parentElement.appendChild(error);
}

function removeValidationError(input) {
    const error = input.parentElement.querySelector('.validation-error');
    if (error) {
        error.remove();
    }
}

// Initialize validation for all forms
document.addEventListener('DOMContentLoaded', function() {
    setupFormValidation('contact-form');
    setupFormValidation('audit-form');
});

// Analytics tracking (placeholder - replace with actual analytics)
function trackEvent(category, action, label) {
    console.log('Event tracked:', category, action, label);
    // Add Google Analytics or other tracking here
    // gtag('event', action, { 'event_category': category, 'event_label': label });
}

// Track CTA clicks
document.addEventListener('click', function(e) {
    const target = e.target.closest('a[href*="audit"], a[href*="contact"]');
    if (target) {
        const ctaText = target.textContent.trim();
        trackEvent('CTA', 'Click', ctaText);
    }
});

// Track page scroll depth
let maxScroll = 0;
window.addEventListener('scroll', function() {
    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    if (scrollPercent > maxScroll) {
        maxScroll = Math.floor(scrollPercent / 25) * 25; // Track at 25%, 50%, 75%, 100%
        if (maxScroll > 0 && maxScroll % 25 === 0) {
            trackEvent('Scroll Depth', maxScroll + '%', window.location.pathname);
        }
    }
});

// ==================== ENHANCED FEATURES ====================

// Live uptime counter simulation (for demo purposes)
function initUptimeCounter() {
    const uptimeElement = document.getElementById('uptime-counter');
    if (uptimeElement) {
        let uptime = 99.99;
        setInterval(() => {
            // Simulate small fluctuations around 99.99%
            uptime = 99.99 + (Math.random() - 0.5) * 0.001;
            uptimeElement.textContent = uptime.toFixed(4) + '%';
        }, 3000);
    }
}

// Dynamic testimonial rotation
function initTestimonialRotation() {
    const testimonials = document.querySelectorAll('.testimonial-item');
    if (testimonials.length <= 1) return;

    let currentIndex = 0;
    
    // Add touch support for mobile swipe gestures
    let touchStartX = 0;
    let touchEndX = 0;

    testimonials.forEach((testimonial, index) => {
        if (index !== 0) testimonial.classList.add('hidden');
        
        // Touch event listeners
        testimonial.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
        });

        testimonial.addEventListener('touchend', e => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });
    });

    function handleSwipe() {
        if (touchEndX < touchStartX - 50) {
            // Swipe left - next
            showNextTestimonial();
        }
        if (touchEndX > touchStartX + 50) {
            // Swipe right - previous
            showPreviousTestimonial();
        }
    }

    function showNextTestimonial() {
        testimonials[currentIndex].classList.add('hidden');
        currentIndex = (currentIndex + 1) % testimonials.length;
        testimonials[currentIndex].classList.remove('hidden');
        trackEvent('Testimonials', 'Navigate', 'Next');
    }

    function showPreviousTestimonial() {
        testimonials[currentIndex].classList.add('hidden');
        currentIndex = (currentIndex - 1 + testimonials.length) % testimonials.length;
        testimonials[currentIndex].classList.remove('hidden');
        trackEvent('Testimonials', 'Navigate', 'Previous');
    }

    // Auto-rotate every 8 seconds
    setInterval(showNextTestimonial, 8000);
}

// Animated counter for statistics
function initAnimatedCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };

    const observerCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-counter'));
                const suffix = counter.getAttribute('data-suffix') || '';
                animateCounter(counter, 0, target, 1500, suffix);
                observer.unobserve(counter);
            }
        });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, start, end, duration, suffix = '') {
    const range = end - start;
    const increment = range / (duration / 16); // 60fps
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = end + suffix;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + suffix;
        }
    }, 16);
}

// Progressive disclosure for complex content
function initProgressiveDisclosure() {
    const disclosureButtons = document.querySelectorAll('[data-disclosure-trigger]');
    
    disclosureButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-disclosure-trigger');
            const target = document.getElementById(targetId);
            
            if (target) {
                target.classList.toggle('hidden');
                const icon = this.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-chevron-down');
                    icon.classList.toggle('fa-chevron-up');
                }
                trackEvent('Progressive Disclosure', 'Toggle', targetId);
            }
        });
    });
}

// Enhanced CTA button with pulse effect on scroll stops
let scrollTimeout;
function initEnhancedCTA() {
    const floatingCTA = document.getElementById('floating-cta');
    if (!floatingCTA) return;

    window.addEventListener('scroll', function() {
        // Remove pulse when scrolling
        floatingCTA.classList.remove('animate-pulse');
        
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            // Add pulse when user stops scrolling
            floatingCTA.classList.add('animate-pulse');
            setTimeout(() => floatingCTA.classList.remove('animate-pulse'), 2000);
        }, 1000);
    });
}

// Image lazy loading with fade-in effect
function initLazyImages() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('fade-in');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Toast notification queue system
const toastQueue = [];
let isShowingToast = false;

function queueToast(message, type = 'info') {
    toastQueue.push({ message, type });
    if (!isShowingToast) {
        showNextToast();
    }
}

function showNextToast() {
    if (toastQueue.length === 0) {
        isShowingToast = false;
        return;
    }

    isShowingToast = true;
    const { message, type } = toastQueue.shift();
    showNotification(message, type);
    
    setTimeout(() => {
        showNextToast();
    }, 5500);
}

// Initialize all enhanced features on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    initUptimeCounter();
    initTestimonialRotation();
    initAnimatedCounters();
    initProgressiveDisclosure();
    initEnhancedCTA();
    initLazyImages();
});

// Exit intent detection for lead magnet popup
let exitIntentShown = false;
document.addEventListener('mouseleave', function(e) {
    if (e.clientY < 0 && !exitIntentShown && window.innerWidth > 768) {
        exitIntentShown = true;
        showLeadMagnetPopup();
    }
});

function showLeadMagnetPopup() {
    const popup = document.getElementById('lead-magnet-popup');
    if (popup) {
        popup.classList.remove('hidden');
        trackEvent('Lead Magnet', 'Exit Intent', 'Shown');
    }
}

// Copy to clipboard functionality for code snippets
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.textContent;
        button.textContent = '✓ Copied!';
        button.classList.add('bg-emerald-500');
        
        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove('bg-emerald-500');
        }, 2000);
    });
}

// Add copy buttons to code blocks
document.querySelectorAll('pre code').forEach(block => {
    const button = document.createElement('button');
    button.textContent = 'Copy';
    button.className = 'absolute top-2 right-2 px-3 py-1 bg-gray-700 text-white text-sm rounded hover:bg-gray-600 transition-colors';
    button.onclick = () => copyToClipboard(block.textContent, button);
    
    block.parentElement.style.position = 'relative';
    block.parentElement.appendChild(button);
});

