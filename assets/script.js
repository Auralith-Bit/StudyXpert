// StudyXperts Global Interactive JavaScript

document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================
       1. Mobile Navigation & Dropdowns
       ========================================== */
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                if (navMenu.classList.contains('open')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-xmark');
                } else {
                    icon.classList.remove('fa-xmark');
                    icon.classList.add('fa-bars');
                }
            }
        });
    }

    // Dropdown toggle for mobile view click events
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        const link = dropdown.querySelector('.nav-link');
        if (link) {
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= 1024) {
                    const href = link.getAttribute('href');
                    if (href === '#' || !href) {
                        e.preventDefault();
                    }
                    dropdown.classList.toggle('open');
                }
            });
        }
    });

    // Close mobile menu when clicking non-dropdown links or action buttons
    const closeLinks = document.querySelectorAll('.nav-menu a:not(.dropdown > .nav-link)');
    closeLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 1024 && navMenu && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                const icon = mobileToggle ? mobileToggle.querySelector('i') : null;
                if (icon) {
                    icon.classList.remove('fa-xmark');
                    icon.classList.add('fa-bars');
                }
            }
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navMenu && navMenu.classList.contains('open')) {
            if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
                navMenu.classList.remove('open');
                const icon = mobileToggle ? mobileToggle.querySelector('i') : null;
                if (icon) {
                    icon.classList.remove('fa-xmark');
                    icon.classList.add('fa-bars');
                }
            }
        }
    });

    /* ==========================================
       2. Hero Slideshow Carousel
       ========================================== */
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dots .dot');
    const prevBtn = document.querySelector('.hero-slider-nav .btn-prev');
    const nextBtn = document.querySelector('.hero-slider-nav .btn-next');

    if (slides.length > 0) {
        let currentSlide = 0;
        let slideInterval;

        function showSlide(index) {
            const prevActive = document.querySelector('.hero-slide.active');

            // Remove exited class from all slides
            slides.forEach(slide => slide.classList.remove('exited'));

            // Set index bounds
            let nextIndex = index;
            if (index >= slides.length) {
                nextIndex = 0;
            } else if (index < 0) {
                nextIndex = slides.length - 1;
            }

            if (currentSlide === nextIndex && prevActive) return;

            // Mark current active slide as exited (slides out to the right)
            if (prevActive) {
                prevActive.classList.remove('active');
                prevActive.classList.add('exited');
            }

            // Set new active slide (slides in from the left)
            currentSlide = nextIndex;
            slides[currentSlide].classList.add('active');

            // Update dots
            dots.forEach(dot => dot.classList.remove('active'));
            if (dots[currentSlide]) {
                dots[currentSlide].classList.add('active');
            }
        }

        function nextSlide() {
            showSlide(currentSlide + 1);
        }

        function prevSlide() {
            showSlide(currentSlide - 1);
        }

        function startSlideShow() {
            slideInterval = setInterval(nextSlide, 5000);
        }

        function resetSlideShow() {
            clearInterval(slideInterval);
            startSlideShow();
        }

        // Dot indicators click events
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
                resetSlideShow();
            });
        });

        // Nav arrow click events
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                resetSlideShow();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                resetSlideShow();
            });
        }

        startSlideShow();
    }

    /* ==========================================
       3. Stats Number Counter Animation
       ========================================== */
    const statsSection = document.querySelector('.stats-counter-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let animated = false;

    if (statsSection && statNumbers.length > 0) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animated = true;
                    statNumbers.forEach(num => {
                        const target = parseInt(num.getAttribute('data-target'), 10);
                        if (isNaN(target)) return;

                        const suffix = num.textContent.includes('%') ? '%' : '+';
                        const duration = 2000;
                        const frameDuration = 1000 / 60;
                        const totalFrames = Math.round(duration / frameDuration);
                        let frame = 0;

                        const counter = setInterval(() => {
                            frame++;
                            const progress = frame / totalFrames;
                            const currentCount = Math.round(target * (1 - Math.pow(1 - progress, 3)));

                            num.textContent = currentCount + suffix;

                            if (frame === totalFrames) {
                                clearInterval(counter);
                                num.textContent = target + suffix;
                            }
                        }, frameDuration);
                    });
                }
            });
        }, { threshold: 0.3 });

        statsObserver.observe(statsSection);
    }

    /* ==========================================
       4. FAQ Accordion Interaction
       ========================================== */
    const faqItems = document.querySelectorAll('.faq-accordion-item');
    if (faqItems.length > 0) {
        faqItems.forEach((item) => {
            const headerBtn = item.querySelector('.faq-accordion-header');
            if (headerBtn) {
                headerBtn.addEventListener('click', () => {
                    const isOpen = item.classList.contains('active');

                    // Close all FAQ items
                    faqItems.forEach((otherItem) => {
                        otherItem.classList.remove('active');
                        const btn = otherItem.querySelector('.faq-accordion-header');
                        if (btn) {
                            btn.setAttribute('aria-expanded', 'false');
                        }
                    });

                    // If clicked item wasn't open, open it
                    if (!isOpen) {
                        item.classList.add('active');
                        headerBtn.setAttribute('aria-expanded', 'true');
                    }
                });
            }
        });
    }

    /* ==========================================
       5. Testimonials Pagination Interactivity (Dynamic for >3 cards)
       ========================================== */
    const testimonialSections = document.querySelectorAll('.testimonials-section');

    testimonialSections.forEach(section => {
        const container = section.querySelector('.testimonials-container') || section;
        const grid = section.querySelector('.testimonials-cards-grid');
        if (!grid) return;

        const cards = Array.from(grid.querySelectorAll('.testimonial-card'));
        const itemsPerPage = 3;
        const totalCards = cards.length;

        // If 3 or fewer cards, ensure all are visible and hide any pagination wrapper
        if (totalCards <= itemsPerPage) {
            cards.forEach(card => card.classList.remove('testimonial-card-hidden'));
            const existingWrapper = container.querySelector('.testimonials-pagination-wrapper');
            if (existingWrapper) existingWrapper.style.display = 'none';
            return;
        }

        const totalPages = Math.ceil(totalCards / itemsPerPage);
        let currentPage = 1;

        // Ensure pagination wrapper exists
        let paginationWrapper = container.querySelector('.testimonials-pagination-wrapper');
        if (!paginationWrapper) {
            paginationWrapper = document.createElement('div');
            paginationWrapper.className = 'testimonials-pagination-wrapper';
            paginationWrapper.innerHTML = `
                <button class="testimonial-nav-btn prev-btn" type="button" aria-label="Previous testimonials">
                    <i class="fa-solid fa-arrow-left"></i>
                </button>
                <div class="testimonial-page-numbers"></div>
                <button class="testimonial-nav-btn next-btn" type="button" aria-label="Next testimonials">
                    <i class="fa-solid fa-arrow-right"></i>
                </button>
            `;
            container.appendChild(paginationWrapper);
        } else {
            paginationWrapper.style.display = 'flex';
        }

        const pageNumbersContainer = paginationWrapper.querySelector('.testimonial-page-numbers');
        const prevBtn = paginationWrapper.querySelector('.prev-btn');
        const nextBtn = paginationWrapper.querySelector('.next-btn');

        // Render page number buttons
        pageNumbersContainer.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.type = 'button';
            pageBtn.className = `page-num ${i === 1 ? 'active' : ''}`;
            pageBtn.setAttribute('data-page', i);
            pageBtn.textContent = i;
            pageBtn.addEventListener('click', () => {
                setPage(i);
            });
            pageNumbersContainer.appendChild(pageBtn);
        }

        function setPage(pageNum) {
            currentPage = pageNum;

            const startIndex = (pageNum - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage;

            // Toggle card visibility
            cards.forEach((card, index) => {
                if (index >= startIndex && index < endIndex) {
                    card.classList.remove('testimonial-card-hidden');
                } else {
                    card.classList.add('testimonial-card-hidden');
                }
            });

            // Update page number buttons
            const pageBtns = pageNumbersContainer.querySelectorAll('.page-num');
            pageBtns.forEach(btn => {
                const btnPage = parseInt(btn.getAttribute('data-page'), 10);
                if (btnPage === currentPage) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            // Update prev / next buttons state
            if (prevBtn) {
                const isPrevDisabled = currentPage <= 1;
                prevBtn.disabled = isPrevDisabled;
                if (isPrevDisabled) prevBtn.classList.add('disabled');
                else prevBtn.classList.remove('disabled');
            }

            if (nextBtn) {
                const isNextDisabled = currentPage >= totalPages;
                nextBtn.disabled = isNextDisabled;
                if (isNextDisabled) nextBtn.classList.add('disabled');
                else nextBtn.classList.remove('disabled');
            }
        }

        // Navigation button listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    setPage(currentPage - 1);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentPage < totalPages) {
                    setPage(currentPage + 1);
                }
            });
        }

        // Initial setup to page 1
        setPage(1);
    });

    /* ==========================================
       6. Top Universities Cards Pagination
       ========================================== */
    const uniCards = document.querySelectorAll('.uni-card');
    const uniPageButtons = document.querySelectorAll('.uni-pagination-pages .uni-page-num');
    const uniPrevBtn = document.querySelector('.uni-pagination-arrow.prev-arrow');
    const uniNextBtn = document.querySelector('.uni-pagination-arrow.next-arrow');

    if (uniCards.length > 0 && uniPageButtons.length > 0) {
        let currentUniPage = 1;
        const totalUniPages = 2;

        function setUniPage(page) {
            currentUniPage = page;

            // Toggle cards visibility based on data-page
            uniCards.forEach(card => {
                const cardPage = parseInt(card.getAttribute('data-page'), 10) || 1;
                if (cardPage === currentUniPage) {
                    card.classList.remove('uni-card-hidden');
                } else {
                    card.classList.add('uni-card-hidden');
                }
            });

            // Update page number active states
            uniPageButtons.forEach(btn => {
                const btnPage = parseInt(btn.getAttribute('data-page') || btn.textContent.trim(), 10);
                if (btnPage === currentUniPage) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            // Update arrow disabled states
            if (uniPrevBtn) {
                const isPrevDisabled = currentUniPage <= 1;
                uniPrevBtn.disabled = isPrevDisabled;
                if (isPrevDisabled) {
                    uniPrevBtn.classList.add('disabled');
                } else {
                    uniPrevBtn.classList.remove('disabled');
                }
            }

            if (uniNextBtn) {
                const isNextDisabled = currentUniPage >= totalUniPages;
                uniNextBtn.disabled = isNextDisabled;
                if (isNextDisabled) {
                    uniNextBtn.classList.add('disabled');
                } else {
                    uniNextBtn.classList.remove('disabled');
                }
            }
        }

        // Page number button clicks
        uniPageButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = parseInt(btn.getAttribute('data-page') || btn.textContent.trim(), 10);
                if (targetPage && targetPage !== currentUniPage) {
                    setUniPage(targetPage);
                }
            });
        });

        // Prev arrow click
        if (uniPrevBtn) {
            uniPrevBtn.addEventListener('click', () => {
                if (currentUniPage > 1) {
                    setUniPage(currentUniPage - 1);
                }
            });
        }

        // Next arrow click
        if (uniNextBtn) {
            uniNextBtn.addEventListener('click', () => {
                if (currentUniPage < totalUniPages) {
                    setUniPage(currentUniPage + 1);
                }
            });
        }

        // Initialize page 1
        setUniPage(1);
    }
});

document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const labels = {
        fullName: 'Full Name',
        phone: 'Phone',
        email: 'Email',
        destination: 'Destination',
        preferredCountry: 'Preferred Country',
        studyLevel: 'Study Level',
        preferredIntake: 'Preferred Intake',
        message: 'Message',
    };
    const subject = form.dataset.waSubject || 'New Inquiry - StudyXperts';
    const lines = [`*${subject}*`, ''];

    for (const field of form.elements) {
        if (!field.name || field.disabled || ['button', 'submit', 'reset', 'hidden'].includes(field.type)) continue;
        if ((field.type === 'checkbox' || field.type === 'radio') && !field.checked) continue;

        const label = Array.from(form.querySelectorAll('label')).find(item => item.htmlFor === field.id);
        const fieldLabel = labels[field.name] || label?.textContent.trim().replace(/\s*\*\s*$/, '') || field.name;
        const value = field instanceof HTMLSelectElement
            ? Array.from(field.selectedOptions).map(option => option.textContent.trim()).join(', ')
            : field.value.trim();

        if (value) lines.push(`${fieldLabel}: ${value}`);
    }

    const whatsappUrl = `https://wa.me/9779712098500?text=${encodeURIComponent(lines.join('\n'))}`;
    const whatsappWindow = window.open(whatsappUrl, '_blank');

    if (whatsappWindow) {
        whatsappWindow.opener = null;
    } else {
        window.location.assign(whatsappUrl);
    }
}, true);
