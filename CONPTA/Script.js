document.addEventListener('DOMContentLoaded', () => {
            const menuToggleBtn = document.getElementById('menuToggleBtn');
            const navMenu = document.getElementById('navMenu');
            const menuBackdrop = document.getElementById('menuBackdrop');
            const navItems = document.querySelectorAll('.nav-item');

            function toggleMobileMenu() {
                menuToggleBtn.classList.toggle('active');
                navMenu.classList.toggle('mobile-open');
                menuBackdrop.classList.toggle('active');

                if (navMenu.classList.contains('mobile-open')) {
                    document.body.style.overflow = 'hidden';
                } else {
                    document.body.style.overflow = '';
                }
            }
            menuToggleBtn.addEventListener('click', toggleMobileMenu);
            menuBackdrop.addEventListener('click', toggleMobileMenu);

            navItems.forEach(item => {
                const link = item.querySelector('.nav-link');

                link.addEventListener('click', (e) => {
                    if (window.innerWidth <= 1024 && item.classList.contains('dropdown')) {
                        e.preventDefault();
                        item.classList.toggle('dropdown-active');
                        return;
                    }

                    navItems.forEach(el => el.classList.remove('active'));
                    item.classList.add('active');

                    if (window.innerWidth <= 1024 && !item.classList.contains('dropdown')) {
                        toggleMobileMenu();
                    }
                });
            });


            const dots = document.querySelectorAll('.dot');
            const heroTitle = document.querySelector('.hero-title');
            const heroDescription = document.querySelector('.hero-description');
            const badgeTickerWrapper = document.querySelector('.badge-ticker-wrapper');
            const badgeItemHeight = 22;

            const slides = [
                {
                    title: '<span class="text-blue">98% Visa</span> <span class="text-red">Success Rate.</span><br><span class="text-red">Trusted</span> <span class="text-blue">by 5000+ students</span>',
                    description: 'Our certified visa experts provide professional support for your <br> documentation and visa lodgement, ensuring accuracy at <br> every step.'
                },
                {
                    title: '<span class="text-blue">Crack</span> <span class="text-red">IELTS & PTE</span> <span class="text-blue">with proven</span><br><span class="text-blue">and expert Coaching</span>',
                    description: 'Boost your band course with proven strategies, daily practice <br> and unlimited tests. Achieve higher scores with personalized <br> guidance and consistent improvement tracking.'
                },
                {
                    title: '<span class="text-blue">Your dream</span> <span class="text-red">destination.</span><br><span class="text-red">Our expert</span> <span class="text-blue">guidance support</span>',
                    description: 'Study at world-class universities across Australia, UK, Canada <br> & beyond - with end-to-end support. From application to visa <br> approval, we guide at every step of the journey.'
                }
            ];

            const heroContent = document.querySelector('.hero-marquee');
            let currentSlide = -1;
            let autoIdx = 0;
            let autoDir = 1;
            let autoTimer;
            let isSliding = false;

            function setSlide(index, direction) {
                if (index === currentSlide || isSliding) return;

                const s = slides[index] || slides[0];
                const dir = direction || (index > currentSlide ? 'left' : 'right');
                isSliding = true;

                heroContent.style.transition = 'transform 0.60s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease';
                heroContent.style.transform = `translateX(${dir === 'left' ? '-80px' : '80px'})`;
                heroContent.style.opacity = '0';

                setTimeout(() => {
                    heroTitle.innerHTML = s.title;
                    heroDescription.innerHTML = s.description;
                    dots.forEach(d => d.classList.remove('active'));
                    if (dots[index]) dots[index].classList.add('active');
                    if (badgeTickerWrapper) {
                        badgeTickerWrapper.style.transform = `translateY(${-index * badgeItemHeight}px)`;
                    }

                    heroContent.style.transition = 'none';
                    heroContent.style.transform = `translateX(${dir === 'left' ? '80px' : '-80px'})`;
                    heroContent.offsetHeight;
                    heroContent.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease';
                    heroContent.style.transform = 'translateX(0)';
                    heroContent.style.opacity = '1';

                    currentSlide = index;
                    autoIdx = index;
                    isSliding = false;
                }, 300);
            }

            function restartAutoSlider() {
                clearInterval(autoTimer);
                autoTimer = setInterval(() => {
                    let next = autoIdx + autoDir;
                    if (next >= dots.length) {
                        autoDir = -1;
                        next = autoIdx + autoDir;
                    } else if (next < 0) {
                        autoDir = 1;
                        next = autoIdx + autoDir;
                    }
                    setSlide(next, autoDir === 1 ? 'left' : 'right');
                }, 3000);
            }

            dots.forEach((dot, idx) => {
                dot.addEventListener('click', () => {
                    const dir = idx > currentSlide ? 'left' : 'right';
                    setSlide(idx, dir);
                    restartAutoSlider();
                });
            });

            setSlide(0, 'left');
            restartAutoSlider();

            const bookingSection = document.getElementById('bannerBookingSection');
            const bookingButtons = document.querySelectorAll('a[href="#bannerBookingSection"]');

            function getScrollOffset() {
                const header = document.querySelector('.main-header');
                return header ? header.offsetHeight + 20 : 120;
            }

            function scrollToBookingSection(event) {
                event.preventDefault();
                if (!bookingSection) return;
                const targetPosition = bookingSection.getBoundingClientRect().top + window.pageYOffset - getScrollOffset();
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }

            bookingButtons.forEach(button => {
                button.addEventListener('click', scrollToBookingSection);
            });

            document.getElementById('bannerBookingForm').addEventListener('submit', function(e) {
                e.preventDefault();
                const data = {
                    name: document.getElementById('fullName').value,
                    phone: document.getElementById('phone').value,
                    destination: document.getElementById('destination').value,
                    level: document.getElementById('studyLevel').value
                };
                console.log("Appointment Form Requested:", data);
                alert(`Thank you, ${data.name}! Your priority fast appointment session has been simulated successfully.`);
                this.reset();
            });

            // --- Services cards click handler (from test.html) ---
            const serviceCards = document.querySelectorAll(".service-card");
            serviceCards.forEach(card => {
                card.addEventListener("click", (e) => {
                    if (e.target.tagName === 'A') return;
                    const titleEl = card.querySelector("h3");
                    if (!titleEl) return;
                    const title = titleEl.innerText;
                    console.log(`Navigating to details for: ${title}`);
                });
            });
        });
    