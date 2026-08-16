/* === Free Counseling Modal — 3-step flow (Your Details → Study Preference → Confirm) === */
(function () {
    var countryLabels = {
        australia: 'Australia',
        uk: 'United Kingdom',
        canada: 'Canada',
        newzealand: 'New Zealand',
        europe: 'European Union'
    };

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
                '<h2 class="cm-form-title" id="cmFormTitle">Tell us about yourself</h2>' +
                '<form id="counselingModalForm" method="POST">' +
                    '<input type="hidden" name="destinationCountry" id="cmHiddenCountry" value="">' +

                    '<div id="cmStep1">' +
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
                            '<button type="button" class="cm-continue-btn" id="cmNext1">' +
                                '<span>Continue</span>' +
                                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
                                    '<line x1="5" y1="12" x2="19" y2="12"></line>' +
                                    '<polyline points="12 5 19 12 12 19"></polyline>' +
                                '</svg>' +
                            '</button>' +
                        '</div>' +
                    '</div>' +

                    '<div id="cmStep2" style="display:none;">' +
                        '<div class="cm-form-group">' +
                            '<label for="cmCountry">Preferred Country *</label>' +
                            '<select id="cmCountry" name="preferredCountry">' +
                                '<option value="">Select a country</option>' +
                                '<option value="australia">Australia</option>' +
                                '<option value="uk">United Kingdom</option>' +
                                '<option value="canada">Canada</option>' +
                                '<option value="newzealand">New Zealand</option>' +
                                '<option value="europe">European Union</option>' +
                            '</select>' +
                        '</div>' +
                        '<div class="cm-form-group">' +
                            '<label for="cmIntake">Preferred Intake</label>' +
                            '<select id="cmIntake" name="preferredIntake">' +
                                '<option value="">Select an intake</option>' +
                                '<option value="jan">January Intake</option>' +
                                '<option value="may">May Intake</option>' +
                                '<option value="sep">September Intake</option>' +
                            '</select>' +
                        '</div>' +
                        '<div class="cm-form-group">' +
                            '<label for="cmBudget">Budget Range</label>' +
                            '<select id="cmBudget" name="budgetRange">' +
                                '<option value="">Select budget range</option>' +
                                '<option value="below-15">Below 15 Lakh</option>' +
                                '<option value="15-25">15 – 25 Lakh</option>' +
                                '<option value="25-40">25 – 40 Lakh</option>' +
                                '<option value="above-40">Above 40 Lakh</option>' +
                            '</select>' +
                        '</div>' +
                        '<div class="cm-form-actions">' +
                            '<button type="button" class="cm-cancel-btn" id="cmBack2">Back</button>' +
                            '<button type="button" class="cm-continue-btn" id="cmNext2">' +
                                '<span>Continue</span>' +
                                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
                                    '<line x1="5" y1="12" x2="19" y2="12"></line>' +
                                    '<polyline points="12 5 19 12 12 19"></polyline>' +
                                '</svg>' +
                            '</button>' +
                        '</div>' +
                    '</div>' +

                    '<div id="cmStep3" style="display:none;">' +
                        '<div class="cm-summary">' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">Full Name</span><span class="cm-summary-value" id="cmSumName"></span></div>' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">Phone</span><span class="cm-summary-value" id="cmSumPhone"></span></div>' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">Email</span><span class="cm-summary-value" id="cmSumEmail"></span></div>' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">City</span><span class="cm-summary-value" id="cmSumCity"></span></div>' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">Preferred Country</span><span class="cm-summary-value" id="cmSumCountry"></span></div>' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">Preferred Intake</span><span class="cm-summary-value" id="cmSumIntake"></span></div>' +
                            '<div class="cm-summary-row"><span class="cm-summary-label">Budget Range</span><span class="cm-summary-value" id="cmSumBudget"></span></div>' +
                        '</div>' +
                        '<div class="cm-form-actions">' +
                            '<button type="button" class="cm-cancel-btn" id="cmBack3">Back</button>' +
                            '<button type="submit" class="cm-continue-btn" id="cmSubmit">' +
                                '<span>Submit Request</span>' +
                                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
                                    '<line x1="5" y1="12" x2="19" y2="12"></line>' +
                                    '<polyline points="12 5 19 12 12 19"></polyline>' +
                                '</svg>' +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</form>' +
                '</div>' +
                '<div class="cm-success-wrap" id="cmSuccess">' +
                    '<div class="cm-success-icon"><i class="fa-solid fa-check"></i></div>' +
                    '<h3>Thank You!</h3>' +
                    '<p>We have opened WhatsApp with your details.<br>Please press <strong>Send</strong> to confirm your request.</p>' +
                '</div>' +
            '</div>';

        document.body.appendChild(overlay);

        var closeBtn = document.getElementById('cmClose');
        var cancelBtn = document.getElementById('cmCancelBtn');
        var form = document.getElementById('counselingModalForm');
        var formWrap = document.getElementById('cmFormWrap');
        var success = document.getElementById('cmSuccess');
        var title = document.getElementById('cmFormTitle');
        var stepItems = overlay.querySelectorAll('.cm-step-item');
        var step1 = document.getElementById('cmStep1');
        var step2 = document.getElementById('cmStep2');
        var step3 = document.getElementById('cmStep3');
        var currentStep = 1;

        function closeModal() {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        function markInvalid(el) {
            el.classList.add('invalid');
            el.focus();
        }

        function showStep(n) {
            currentStep = n;
            step1.style.display = n === 1 ? '' : 'none';
            step2.style.display = n === 2 ? '' : 'none';
            step3.style.display = n === 3 ? '' : 'none';
            stepItems.forEach(function (item, i) {
                item.classList.toggle('active', i + 1 === n);
            });
            title.textContent = n === 1 ? 'Tell us about yourself' : (n === 2 ? 'Your Study Preference' : 'Confirm Your Details');
            if (n === 3) fillSummary();
        }

        function optionLabel(select) {
            if (!select || !select.selectedIndex) return '';
            return select.options[select.selectedIndex].text;
        }

        function setSummary(id, value) {
            document.getElementById(id).textContent = value || '—';
        }

        function fillSummary() {
            var val = function (id) { return document.getElementById(id).value.trim(); };
            setSummary('cmSumName', val('cmFullName'));
            setSummary('cmSumPhone', val('cmPhone'));
            setSummary('cmSumEmail', val('cmEmail'));
            setSummary('cmSumCity', val('cmCity'));
            setSummary('cmSumCountry', optionLabel(document.getElementById('cmCountry')));
            setSummary('cmSumIntake', optionLabel(document.getElementById('cmIntake')));
            setSummary('cmSumBudget', optionLabel(document.getElementById('cmBudget')));
        }

        closeBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', closeModal);

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeModal();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
        });

        form.addEventListener('input', function (e) {
            if (e.target.classList) e.target.classList.remove('invalid');
        });
        form.addEventListener('change', function (e) {
            if (e.target.classList) e.target.classList.remove('invalid');
            if (e.target.id === 'cmCountry') {
                document.getElementById('cmHiddenCountry').value = e.target.value;
            }
        });

        document.getElementById('cmNext1').addEventListener('click', function () {
            var nameField = document.getElementById('cmFullName');
            var phoneField = document.getElementById('cmPhone');
            if (!nameField.value.trim()) { markInvalid(nameField); return; }
            if (!phoneField.value.trim()) { markInvalid(phoneField); return; }
            showStep(2);
        });

        document.getElementById('cmNext2').addEventListener('click', function () {
            var countrySel = document.getElementById('cmCountry');
            if (!countrySel.value) { markInvalid(countrySel); return; }
            showStep(3);
        });

        document.getElementById('cmBack2').addEventListener('click', function () {
            showStep(1);
        });

        document.getElementById('cmBack3').addEventListener('click', function () {
            showStep(2);
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = document.getElementById('cmFullName').value.trim();
            var phone = document.getElementById('cmPhone').value.trim();
            if (!name) { markInvalid(document.getElementById('cmFullName')); showStep(1); return; }
            if (!phone) { markInvalid(document.getElementById('cmPhone')); showStep(1); return; }

            var lines = ['*New Counselling Request - Study Xperts*', ''];
            lines.push('Name: ' + name);
            lines.push('Phone: ' + phone);
            var email = document.getElementById('cmEmail').value.trim();
            if (email) lines.push('Email: ' + email);
            var city = document.getElementById('cmCity').value.trim();
            if (city) lines.push('City: ' + city);
            var country = document.getElementById('cmCountry').value;
            if (country) lines.push('Preferred Country: ' + optionLabel(document.getElementById('cmCountry')));
            var intake = document.getElementById('cmIntake').value;
            if (intake) lines.push('Preferred Intake: ' + optionLabel(document.getElementById('cmIntake')));
            var budget = document.getElementById('cmBudget').value;
            if (budget) lines.push('Budget Range: ' + optionLabel(document.getElementById('cmBudget')));

            window.open('https://wa.me/9779712098500?text=' + encodeURIComponent(lines.join('\n')), '_blank');

            formWrap.style.display = 'none';
            success.classList.add('active');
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
        var countrySel = document.getElementById('cmCountry');

        formWrap.style.display = '';
        success.classList.remove('active');
        form.reset();
        if (countrySel) countrySel.value = country || '';
        if (country && hiddenCountry) {
            hiddenCountry.value = country;
        }

        overlay.querySelector('.cm-step-item.active') && overlay.querySelector('.cm-step-item.active').classList.remove('active');
        overlay.querySelector('.cm-step-item').classList.add('active');
        document.getElementById('cmStep1').style.display = '';
        document.getElementById('cmStep2').style.display = 'none';
        document.getElementById('cmStep3').style.display = 'none';
        document.getElementById('cmFormTitle').textContent = 'Tell us about yourself';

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
