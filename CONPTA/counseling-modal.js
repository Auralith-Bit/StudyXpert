/* === Free Counseling Modal — matches eligibility.html form exactly === */
(function () {
    function createModal() {
        var overlay = document.createElement('div');
        overlay.className = 'counseling-modal-overlay';
        overlay.id = 'counselingModal';

        overlay.innerHTML =
            '<div class="counseling-modal-card">' +
                '<button class="counseling-modal-close" id="cmClose" aria-label="Close">&times;</button>' +
                '<div class="cm-step-progress">' +
                    '<div class="cm-step-item active">' +
                        '<div class="cm-step-circle">1</div>' +
                        '<span class="cm-step-label">Your Details</span>' +
                    '</div>' +
                    '<div class="cm-step-line"></div>' +
                    '<div class="cm-step-item">' +
                        '<div class="cm-step-circle">2</div>' +
                        '<span class="cm-step-label">Study Preference</span>' +
                    '</div>' +
                    '<div class="cm-step-line"></div>' +
                    '<div class="cm-step-item">' +
                        '<div class="cm-step-circle">3</div>' +
                        '<span class="cm-step-label">Confirm</span>' +
                    '</div>' +
                '</div>' +
                '<div id="cmFormWrap">' +
                '<h2 class="cm-form-title">Tell us about yourself</h2>' +
                '<form id="counselingModalForm" action="https://formsubmit.co/studyxperts24@gmail.com" method="POST">' +
                    '<input type="hidden" name="_subject" value="New Free Counselling Eligibility Request - StudyXperts">' +
                    '<input type="hidden" name="_captcha" value="false">' +
                    '<input type="hidden" name="_template" value="table">' +
                    '<input type="hidden" name="destinationCountry" id="cmHiddenCountry" value="">' +
                    '<div class="cm-form-group">' +
                        '<label for="cmFullName">Full Name *</label>' +
                        '<input type="text" id="cmFullName" name="fullName" placeholder="Your full name" required>' +
                    '</div>' +
                    '<div class="cm-form-grid-2col">' +
                        '<div class="cm-form-group">' +
                            '<label for="cmPhone">Phone *</label>' +
                            '<input type="tel" id="cmPhone" name="phone" placeholder="977-98XXXXXXXX" required>' +
                        '</div>' +
                        '<div class="cm-form-group">' +
                            '<label for="cmEmail">Email</label>' +
                            '<input type="email" id="cmEmail" name="email" placeholder="you@email.com">' +
                        '</div>' +
                    '</div>' +
                    '<div class="cm-form-group">' +
                        '<label for="cmCity">Your City</label>' +
                        '<input type="text" id="cmCity" name="city" placeholder="e.g. Bhairahawa">' +
                    '</div>' +
                    '<div class="cm-form-actions">' +
                        '<button type="button" class="cm-cancel-btn" id="cmCancelBtn">Cancel</button>' +
                        '<button type="submit" class="cm-continue-btn">' +
                            '<span>Continue</span>' +
                            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
                                '<line x1="5" y1="12" x2="19" y2="12"></line>' +
                                '<polyline points="12 5 19 12 12 19"></polyline>' +
                            '</svg>' +
                        '</button>' +
                    '</div>' +
                '</form>' +
                '</div>' +
                '<div class="cm-success-wrap" id="cmSuccess">' +
                    '<div class="cm-success-icon"><i class="fa-solid fa-check"></i></div>' +
                    '<h3>Thank You!</h3>' +
                    '<p>Your free counseling request has been submitted.<br>Our team will contact you shortly.</p>' +
                '</div>' +
            '</div>';

        document.body.appendChild(overlay);

        var closeBtn = document.getElementById('cmClose');
        var cancelBtn = document.getElementById('cmCancelBtn');
        var form = document.getElementById('counselingModalForm');
        var formWrap = document.getElementById('cmFormWrap');
        var success = document.getElementById('cmSuccess');

        function closeModal() {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        closeBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', closeModal);

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeModal();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            fetch(form.action, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(form)
            }).then(function () {
                formWrap.style.display = 'none';
                success.classList.add('active');
            }).catch(function () {
                formWrap.style.display = 'none';
                success.classList.add('active');
            });
        });
    }

    function openCounselingModal(country) {
        var overlay = document.getElementById('counselingModal');
        if (!overlay) {
            createModal();
            overlay = document.getElementById('counselingModal');
        }
        var formWrap = document.getElementById('cmFormWrap');
        var success = document.getElementById('cmSuccess');
        var form = document.getElementById('counselingModalForm');
        var hiddenCountry = document.getElementById('cmHiddenCountry');

        formWrap.style.display = '';
        success.classList.remove('active');
        form.reset();

        if (country && hiddenCountry) {
            hiddenCountry.value = country;
        }

        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    window.openCounselingModal = openCounselingModal;

    document.addEventListener('DOMContentLoaded', function () {
        createModal();

        document.querySelectorAll('.open-counseling-modal').forEach(function (el) {
            el.addEventListener('click', function (e) {
                e.preventDefault();
                var country = el.getAttribute('data-country') || '';
                openCounselingModal(country);
            });
        });
    });
})();
