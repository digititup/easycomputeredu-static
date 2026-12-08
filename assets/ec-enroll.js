/* Easy Computer Education — compact enroll form that sends the details to WhatsApp.
   Renders into every element with [data-ec-enroll]. Optional attributes:
     data-course="Exact course title"   preselects a course
     data-title / data-sub               override the heading texts                       */
(function () {
  var WA_NUMBER = '9779814619943';           // WhatsApp number that receives enrollments (no + or spaces)
  var INSTITUTE = 'Easy Computer Education';

  var courses = window.EC_COURSES || [];
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function courseOptions(selected) {
    var groups = {}, order = [];
    courses.forEach(function (c) {
      if (!groups[c.cat]) { groups[c.cat] = []; order.push(c.cat); }
      groups[c.cat].push(c);
    });
    return '<option value="">Select a course</option>' + order.map(function (g) {
      return '<optgroup label="' + esc(g) + '">' + groups[g].map(function (c) {
        return '<option' + (c.t === selected ? ' selected' : '') + '>' + esc(c.t) + '</option>';
      }).join('') + '</optgroup>';
    }).join('') + '<option value="Not sure yet – please guide me">Not sure yet – please guide me</option>';
  }

  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.13c-.24.68-1.42 1.3-1.95 1.34-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.25-.27.54-.34.72-.34h.52c.17 0 .39-.06.61.46.23.54.77 1.88.84 2.02.07.13.11.29.02.47-.09.18-.13.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.13.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.13.25.09 1.59.75 1.86.88.27.13.45.2.52.32.07.11.07.65-.17 1.31z"/></svg>';

  function render(box) {
    var pre = box.getAttribute('data-course') || '';
    var title = box.getAttribute('data-title') || 'Enroll Now';
    var sub = box.getAttribute('data-sub') || 'Fill in your details — we reply on WhatsApp within minutes.';
    var uid = 'ec' + Math.random().toString(36).slice(2, 7);
    box.classList.add('ec-enroll');
    box.innerHTML =
      '<div class="ec-enroll__head"><span class="ec-enroll__badge">Admission open</span>' +
      '<h3 class="ec-enroll__title">' + esc(title) + '</h3><p class="ec-enroll__sub">' + esc(sub) + '</p></div>' +
      '<form class="ec-enroll__form" novalidate>' +
      '<div class="ec-field"><label for="' + uid + 'n">Full name <b>*</b></label><input id="' + uid + 'n" name="fullname" autocomplete="name" placeholder="Your full name" required></div>' +
      '<div class="ec-field"><label for="' + uid + 'p">Phone number <b>*</b></label><input id="' + uid + 'p" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="98XXXXXXXX" required></div>' +
      '<div class="ec-field ec-field--full"><label for="' + uid + 'c">Course <b>*</b></label><select id="' + uid + 'c" name="course" required>' + courseOptions(pre) + '</select></div>' +
      '<div class="ec-field"><label for="' + uid + 's">Preferred time</label><select id="' + uid + 's" name="shift">' +
      '<option value="">Any time</option><option>Morning (6 AM – 10 AM)</option><option>Day (10 AM – 3 PM)</option><option>Evening (3 PM – 8 PM)</option></select></div>' +
      '<div class="ec-field"><label for="' + uid + 'a">Address</label><input id="' + uid + 'a" name="address" autocomplete="address-level2" placeholder="e.g. Dhangadhi-7"></div>' +
      '<div class="ec-field ec-field--full"><label for="' + uid + 'm">Message <span>(optional)</span></label><textarea id="' + uid + 'm" name="message" rows="2" placeholder="Any question about fees, timing or batches?"></textarea></div>' +
      '<p class="ec-enroll__error" role="alert" hidden></p>' +
      '<button type="submit" class="ec-btn ec-btn--wa ec-field--full">' + WA_ICON + '<span>Send on WhatsApp</span></button>' +
      '<p class="ec-enroll__note ec-field--full">Opens WhatsApp with your details filled in. Just tap <b>Send</b>.</p>' +
      '</form>';

    var form = box.querySelector('form'), err = box.querySelector('.ec-enroll__error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var name = f.fullname.value.trim(), phone = f.phone.value.trim().replace(/[^\d+]/g, ''), course = f.course.value;
      var bad = [];
      form.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
      if (name.length < 2) { bad.push('your name'); f.fullname.classList.add('is-invalid'); }
      if (!/^\+?\d{7,15}$/.test(phone)) { bad.push('a valid phone number'); f.phone.classList.add('is-invalid'); }
      if (!course) { bad.push('a course'); f.course.classList.add('is-invalid'); }
      if (bad.length) { err.textContent = 'Please enter ' + (bad.length > 1 ? bad.slice(0, -1).join(', ') + ' and ' + bad[bad.length - 1] : bad[0]) + '.'; err.hidden = false; return; }
      err.hidden = true;

      var lines = [
        '*New Enrollment – ' + INSTITUTE + '*', '',
        '👤 *Name:* ' + name,
        '📞 *Phone:* ' + phone,
        '📚 *Course:* ' + course
      ];
      if (f.shift.value) lines.push('🕒 *Preferred time:* ' + f.shift.value);
      if (f.address.value.trim()) lines.push('📍 *Address:* ' + f.address.value.trim());
      if (f.message.value.trim()) lines.push('📝 *Message:* ' + f.message.value.trim());
      lines.push('', '_Sent from ' + location.hostname + location.pathname + '_');

      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
      box.querySelector('.ec-btn--wa span').textContent = 'Opening WhatsApp…';
      setTimeout(function () { box.querySelector('.ec-btn--wa span').textContent = 'Send on WhatsApp'; }, 4000);
    });
  }

  function init() { document.querySelectorAll('[data-ec-enroll]').forEach(render); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
