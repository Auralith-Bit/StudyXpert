// Testimonial.js — video carousel + student reviews filter logic for Testimonial.html
document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Video Testimonial Carousel ---------- */
    const videoTrack = document.getElementById('videoTrack');
    const slides = document.querySelectorAll('.video-slide');
    const avatarRow = document.getElementById('avatarRow');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (videoTrack && slides.length && avatarRow) {
        let currentIndex = 2;
        let autoSlideTimer = null;

        function reorderAvatars(activeIndex) {
            const items = Array.from(avatarRow.querySelectorAll('.avatar-item'));
            const order = [];
            for (let i = 1; i <= 2; i++) order.push((activeIndex - i + slides.length) % slides.length);
            order.reverse();
            order.push(activeIndex);
            for (let i = 1; i <= 2; i++) order.push((activeIndex + i) % slides.length);

            order.forEach(idx => {
                const el = items.find(a => parseInt(a.getAttribute('data-index'), 10) === idx);
                if (el) avatarRow.appendChild(el);
            });

            avatarRow.querySelectorAll('.avatar-item').forEach(a => {
                a.classList.toggle('active', parseInt(a.getAttribute('data-index'), 10) === activeIndex);
            });
        }

        function goToSlide(index) {
            if (index < 0) index = slides.length - 1;
            if (index >= slides.length) index = 0;

            currentIndex = index;

            slides.forEach(slide => {
                const video = slide.querySelector('video');
                const poster = slide.querySelector('.video-poster');
                if (video) {
                    video.pause();
                    video.style.display = 'none';
                    video.currentTime = 0;
                }
                if (poster) {
                    poster.style.display = 'block';
                }
            });

            videoTrack.style.transform = 'translateX(-' + (currentIndex * 100 / slides.length) + '%)';

            reorderAvatars(currentIndex);
        }

        function startAutoSlide() {
            stopAutoSlide();
            autoSlideTimer = setInterval(() => {
                goToSlide((currentIndex + 1) % slides.length);
            }, 4000);
        }

        function stopAutoSlide() {
            if (autoSlideTimer) {
                clearInterval(autoSlideTimer);
                autoSlideTimer = null;
            }
        }

        slides.forEach(slide => {
            const playBtn = slide.querySelector('.play-btn');
            const poster = slide.querySelector('.video-poster');
            const video = slide.querySelector('video');

            if (playBtn && video && poster) {
                playBtn.addEventListener('click', () => {
                    stopAutoSlide();
                    poster.style.display = 'none';
                    video.style.display = 'block';
                    video.play();
                });
                video.addEventListener('ended', () => {
                    video.style.display = 'none';
                    poster.style.display = 'block';
                    startAutoSlide();
                });
            }
        });

        avatarRow.addEventListener('click', e => {
            const avatar = e.target.closest('.avatar-item');
            if (!avatar) return;
            const index = parseInt(avatar.getAttribute('data-index'), 10);
            if (!isNaN(index)) {
                goToSlide(index);
                startAutoSlide();
            }
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                goToSlide(currentIndex - 1);
                startAutoSlide();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                goToSlide(currentIndex + 1);
                startAutoSlide();
            });
        }

        goToSlide(currentIndex);
        startAutoSlide();
    }

    /* ---------- Video Story Cards (Hear It In Their Own Voices) ---------- */
    const storyWrappers = document.querySelectorAll('.video-thumbnail-wrapper');
    storyWrappers.forEach(wrapper => {
        const playBtn = wrapper.querySelector('.story-play-btn');
        const video = wrapper.querySelector('video');
        if (playBtn && video) {
            playBtn.addEventListener('click', () => {
                // pause any other currently-playing story video
                storyWrappers.forEach(w => {
                    if (w !== wrapper) {
                        w.classList.remove('playing');
                        const v = w.querySelector('video');
                        if (v) { v.pause(); v.currentTime = 0; }
                    }
                });
                wrapper.classList.add('playing');
                video.play();
            });
            video.addEventListener('ended', () => {
                wrapper.classList.remove('playing');
                video.currentTime = 0;
            });
        }
    });

    /* ---------- Student Reviews Filter ---------- */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const reviewCards = document.querySelectorAll('.review-card');

    if (filterButtons.length && reviewCards.length) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                reviewCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filter === 'all' || category === filter) {
                        card.style.display = '';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    /* ---------- Mobile Menu Toggle (shared header behaviour) ---------- */
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const navMenu = document.getElementById('navMenu');
    const menuBackdrop = document.getElementById('menuBackdrop');

    if (menuToggleBtn && navMenu) {
        menuToggleBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuToggleBtn.classList.toggle('active');
            if (menuBackdrop) menuBackdrop.classList.toggle('active');
        });

        document.querySelectorAll('.nav-item.dropdown > .nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= 992) {
                    e.preventDefault();
                    link.parentElement.classList.toggle('dropdown-active');
                }
            });
        });

        if (menuBackdrop) {
            menuBackdrop.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuToggleBtn.classList.remove('active');
                menuBackdrop.classList.remove('active');
            });
        }
    }

    /* ---------- Newsletter subscribe (submits via FormSubmit AJAX) ---------- */
    const subscribeForm = document.getElementById('subscribeForm');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = subscribeForm.querySelector('input[type="email"]');
            if (!input || !input.value) return;

            fetch(subscribeForm.action, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(subscribeForm)
            }).finally(() => {
                input.value = '';
                input.placeholder = 'Thank you for subscribing!';
            });
        });
    }
});
