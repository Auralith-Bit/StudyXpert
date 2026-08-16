/* === WhatsApp Form Router — converts every site form to wa.me/9779712098500 === */
(function () {
    var WA_NUMBER = '9779712098500';

    var fieldLabels = {
        fullName: 'Full Name',
        phone: 'Phone',
        phoneNo: 'Phone',
        email: 'Email',
        city: 'City',
        message: 'Message',
        destination: 'Destination',
        destinationCountry: 'Destination Country',
        country: 'Preferred Country',
        studyLevel: 'Study Level',
        preferredIntake: 'Preferred Intake',
        likeMost: 'What did you like most about our service?',
        areasImprovement: 'Areas for Improvement',
        additionalComments: 'Additional Comments / Suggestions'
    };

    var reviewCriteria = {
        q1: 'Front desk staff were welcoming and helpful',
        q2: 'Waiting time and service process were satisfactory',
        q3: 'Counsellor addressed all your queries clearly',
        q4: 'Counsellor provided suitable course/university guidance',
        q5: 'Staff behavior and professionalism were satisfactory',
        q6: 'Communication and follow-up support were effective',
        q7: 'Office environment was comfortable and professional',
        q8: 'Overall service experience met your expectations'
    };

    var scaleRatings = {
        counsellor_rating: 'Counsellor Rating',
        service_quality: 'Service Quality',
        staff_support: 'Staff Support & Behavior',
        comm_guidance: 'Communication & Guidance',
        overall_sat: 'Overall Satisfaction'
    };

    var headers = {
        subscribeForm: 'New Newsletter Subscriber - Study Xperts',
        bookingForm: 'New Free Counselling Booking - Study Xperts',
        freeSessionForm: 'New Free Session Booking - Study Xperts',
        bannerBookingForm: 'New Fast Appointment Booking - Study Xperts',
        contactForm: 'New Contact Form Message - Study Xperts',
        reviewForm: 'New Customer Feedback - Study Xperts'
    };

    function capitalize(s) {
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    function fieldLine(input, lines) {
        var name = input.name;
        if (!name) return;
        if (reviewCriteria[name]) {
            lines.push(reviewCriteria[name] + ': ' + capitalize(input.value));
            return;
        }
        if (scaleRatings[name]) {
            lines.push(scaleRatings[name] + ': ' + input.value + '/5');
            return;
        }
        var label = fieldLabels[name] || name.replace(/_/g, ' ');
        var value;
        if (input.type === 'select-one') {
            value = input.selectedIndex > 0 ? input.options[input.selectedIndex].text : '';
        } else {
            value = input.value.trim();
        }
        if (value) lines.push(label + ': ' + value);
    }

    function showSuccess(form) {
        var note = document.createElement('div');
        note.style.cssText = 'text-align:center;background:#fff;border:1px solid #dbe3ee;border-radius:12px;padding:22px 16px;margin-top:14px;';
        note.innerHTML =
            '<div style="width:52px;height:52px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 12px;"><i class="fa-brands fa-whatsapp"></i></div>' +
            '<p style="margin:0;font-size:14px;line-height:1.6;color:#0b1a4a;">We have opened WhatsApp with your details.<br>Please press <strong>Send</strong> to confirm your request.</p>';
        form.style.display = 'none';
        form.insertAdjacentElement('afterend', note);
    }

    function route(form) {
        var header = form.getAttribute('data-wa-subject') || headers[form.id] || 'New Inquiry - Study Xperts';
        var lines = ['*' + header + '*', ''];
        var els = form.elements;
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue;
            if (el.type === 'radio') { if (el.checked) fieldLine(el, lines); continue; }
            if (el.type === 'checkbox') continue;
            fieldLine(el, lines);
        }
        window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
        showSuccess(form);
    }

    document.addEventListener('DOMContentLoaded', function () {
        var skip = ['eligibilityForm', 'counselingModalForm'];
        var forms = document.querySelectorAll('form');
        forms.forEach(function (form) {
            if (skip.indexOf(form.id) > -1) return;
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                route(form);
            });
        });
    });
})();
