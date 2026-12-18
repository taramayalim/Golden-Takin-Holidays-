// Hero image slider
let i = 0;
setInterval(() => {
  const images = document.querySelectorAll('.hero img');
  images.forEach(img => img.classList.remove('on'));
  i = (i + 1) % images.length;
  images[i].classList.add('on');
}, 3500);

// Package filter
function filt(category, btn) {
  document.querySelectorAll('.filters button').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');

  document.querySelectorAll('.card').forEach(card => {
    card.style.display = (category === 'All' || card.dataset.cat === category) ? 'block' : 'none';
  });
}

// Book package
function book(name, price) {
  document.getElementById('pkg').value = name;
  document.getElementById('est').innerText = 'Nu. ' + price + ' per person';
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

// Service enquiry
function svc(service) {
  document.getElementById('pkg').value = service;
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

// ========== Active Menu Highlight ==========
const sections = document.querySelectorAll('section[id], h2[id]');
const navLinks = document.querySelectorAll('nav > a[href^="#"], nav > .mega > a[href^="#"]');

function setActiveLink() {
  let current = '';

  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');

    if (link.getAttribute('href') === '#' + current) {
      // Skip "Destinations" so only "Packages" gets highlighted
      if (link.textContent.includes('Destinations') && current === 'packages') {
        return;
      }
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', setActiveLink);
window.addEventListener('load', setActiveLink);





// Bhutan Phone Number Validation (country code required)
const phoneInput = document.getElementById('phone');
const bhutanPattern = /^\+975(17|77)\d{6}$/;
const phoneMsg = 'Enter a valid Bhutanese number with country code, e.g. +97517123456 or +97577123456';

function validatePhone(input) {
  const value = input.value;
  if (!bhutanPattern.test(value)) {
    input.setCustomValidity(phoneMsg);
  } else {
    input.setCustomValidity('');
  }
}

if (phoneInput) {
  // Pre-fill country code when the user clicks in
  phoneInput.addEventListener('focus', function () {
    if (!this.value) this.value = '+975';
  });

  phoneInput.addEventListener('input', function () {
    // Keep only digits, and allow a single + only at the start
    let v = this.value.replace(/[^\d+]/g, '');
    v = v.replace(/(?!^)\+/g, '');

    // Treat "975..." typed without + as "+975..."
    if (v.startsWith('975')) v = '+' + v;

    this.value = v.slice(0, 12);
    validatePhone(this);
  });

  phoneInput.addEventListener('blur', function () {
    // Remove the lone prefix if nothing else was typed
    if (this.value === '+975') this.value = '';
    validatePhone(this);
  });

  validatePhone(phoneInput); // run once on load (empty field stays blocked by `required`)
}

// If your booking form submits via JavaScript, add this check first:
const bookingForm = phoneInput ? phoneInput.closest('form') : null;
if (bookingForm) {
  bookingForm.addEventListener('submit', function (e) {
    validatePhone(phoneInput);
    if (!phoneInput.checkValidity()) {
      e.preventDefault();
      phoneInput.reportValidity();
    }
  });
}

// ===== Booking form: always start empty =====
const bookingFormEl = document.getElementById('bookingForm');

function resetBookingForm() {
  if (!bookingFormEl) return;
  bookingFormEl.reset();                       // clears name, phone, date, travellers, request
  const phone = document.getElementById('phone');
  if (phone) phone.setCustomValidity('');      // clear old validation message
}

// Runs when the form is submitted
function handleBooking(e) {
  e.preventDefault();
  if (!bookingFormEl.checkValidity()) {
    bookingFormEl.reportValidity();
    return;
  }
  alert(
    'Thank you! Your booking request for ' +
    document.getElementById('pkg').value +
    ' has been noted. Golden Takin Holidays will contact you on WhatsApp.'
  );
  resetBookingForm();                          // empty the form after submitting
}

// Clear the form every time a Book Now / Enquire button is clicked,
// then let your original function fill in the package name and price.
['book', 'svc'].forEach(function (fnName) {
  const original = window[fnName];
  if (typeof original === 'function') {
    window[fnName] = function () {
      resetBookingForm();
      return original.apply(this, arguments);
    };
  }
});