/* Golden Takin Holidays — main.js */
const CONFIG = {
  WHATSAPP: '975000000000',   // your business WhatsApp number, digits only (e.g. 97517123456)
  LEAD_ENDPOINT: '',          // optional: Google Apps Script URL that saves leads to a Google Sheet
  AI_ENDPOINT: ''             // optional: your backend URL that calls Claude
};

const PHONE_RE = /^\+975(17|77)\d{6}$/;
const PHONE_MSG = 'Enter a valid Bhutanese number with country code, e.g. +97517123456 or +97577123456';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- Hero image slider ---------- */
let slideIndex = 0;
setInterval(() => {
  const images = document.querySelectorAll('.hero img');
  images.forEach(img => img.classList.remove('on'));
  slideIndex = (slideIndex + 1) % images.length;
  images[slideIndex].classList.add('on');
}, 3500);

/* ---------- Package filter ---------- */
function filt(category, btn) {
  document.querySelectorAll('.filters button').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  document.querySelectorAll('.card').forEach(card => {
    card.style.display = (category === 'All' || card.dataset.cat === category) ? 'block' : 'none';
  });
}

/* ---------- Active menu highlight ---------- */
const sections = document.querySelectorAll('section[id], h2[id]');
const navLinks = document.querySelectorAll('nav > a[href^="#"], nav > .mega > a[href^="#"]');

function setActiveLink() {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current) {
      // Skip "Destinations" so only "Packages" gets highlighted
      if (link.textContent.includes('Destinations') && current === 'packages') return;
      link.classList.add('active');
    }
  });
}
window.addEventListener('scroll', setActiveLink);
window.addEventListener('load', setActiveLink);

/* ---------- Leads (CRM data) ---------- */
const LEADS_KEY = 'gt_leads';
function getLeads() { try { return JSON.parse(localStorage.getItem(LEADS_KEY)) || []; } catch (e) { return []; } }
function saveLead(data) {
  const lead = Object.assign({ id: 'L' + Date.now(), created: new Date().toISOString(), status: 'New', notes: '' }, data);
  const all = getLeads(); all.unshift(lead);
  try { localStorage.setItem(LEADS_KEY, JSON.stringify(all)); } catch (e) { }
  if (CONFIG.LEAD_ENDPOINT) {
    fetch(CONFIG.LEAD_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(lead) }).catch(() => { });
  }
  return lead;
}
function toWhatsApp(lead) {
  const parts = ['Hello Golden Takin Holidays, I would like to enquire.',
    'Name: ' + lead.name, 'Phone: ' + lead.phone, 'Package/Service: ' + lead.package];
  if (lead.date) parts.push('Travel date: ' + lead.date);
  if (lead.travellers) parts.push('Travellers: ' + lead.travellers);
  if (lead.request) parts.push('Details: ' + lead.request);
  window.open('https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(parts.join('\n')), '_blank');
}

/* ---------- Confirmation popup ---------- */
function showConfirm(lead) {
  const old = $('#confirmModal'); if (old) old.remove();
  const m = el('div', 'modal open'); m.id = 'confirmModal';
  const card = el('div', 'modal-card'); card.style.textAlign = 'center';

  const icon = el('div', null, '✅'); icon.style.fontSize = '44px';
  const msg = el('p', null, 'Your request for ' + lead.package + ' has been noted. Golden Takin Holidays will contact you on WhatsApp.');

  const btns = el('div'); btns.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px';
  const wa = el('button', 'btn btn2', 'Send details on WhatsApp'); wa.type = 'button';
  wa.onclick = () => toWhatsApp(lead);
  const close = el('button', 'btn', 'Close'); close.type = 'button';
  close.onclick = () => m.remove();
  btns.append(wa, close);

  card.append(icon, el('h3', null, 'Thank you, ' + lead.name + '!'), msg, btns);
  m.appendChild(card);
  m.addEventListener('click', e => { if (e.target === m) m.remove(); });
  document.body.appendChild(m);
}

/* ---------- Bhutan phone validation (country code required) ---------- */
function bindPhone(i) {
  if (!i) return;
  const check = () => i.setCustomValidity(PHONE_RE.test(i.value) ? '' : PHONE_MSG);
  i.addEventListener('focus', () => { if (!i.value) i.value = '+975'; });
  i.addEventListener('input', () => {
    let v = i.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
    if (v.startsWith('975')) v = '+' + v;
    i.value = v.slice(0, 12); check();
  });
  i.addEventListener('blur', () => { if (i.value === '+975') i.value = ''; check(); });
  check();
}
bindPhone($('#phone'));

/* ---------- Booking form ---------- */
const bookingFormEl = $('#bookingForm');
let curPrice = 92000;

function updateEst() {
  const est = $('#est'); if (!est) return;
  const n = parseInt(($('#travellers').value || '').replace(/\D/g, ''), 10) || 1;
  const f = x => x.toLocaleString('en-US');
  est.textContent = 'Nu. ' + f(curPrice) + ' per person (approx. Nu. ' + f(curPrice * n) + ' for ' + $('#travellers').value.toLowerCase() + ')';
}
function resetBookingForm() {
  if (!bookingFormEl) return;
  bookingFormEl.reset();
  const p = $('#phone'); if (p) p.setCustomValidity('');
  updateEst();
}
function book(name, price) {
  resetBookingForm();
  $('#pkg').value = name;
  curPrice = parseInt(String(price).replace(/,/g, ''), 10) || curPrice;
  updateEst();
  $('#booking').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => $('#fullname').focus({ preventScroll: true }), 700);
}
function handleBooking(e) {
  e.preventDefault();
  $('#phone').setCustomValidity(PHONE_RE.test($('#phone').value) ? '' : PHONE_MSG);
  if (!bookingFormEl.checkValidity()) { bookingFormEl.reportValidity(); return; }
  const lead = saveLead({
    name: $('#fullname').value.trim(), phone: $('#phone').value, package: $('#pkg').value.trim(),
    date: $('#traveldate').value, travellers: $('#travellers').value, request: $('#request').value.trim(),
    source: 'Booking form'
  });
  resetBookingForm();
  showConfirm(lead);
}
if ($('#travellers')) $('#travellers').addEventListener('change', updateEst);
updateEst();

/* ---------- Services: enquiry popup with service-specific fields ---------- */
const SVC = {
  'Flight Ticketing': [['From', 'text'], ['To', 'text'], ['Travel date', 'date'], ['Passengers', 'number']],
  'Train Ticketing': [['From', 'text'], ['To', 'text'], ['Travel date', 'date'], ['Class', 'select', ['Sleeper', '3AC', '2AC', '1AC']]],
  'Bus Ticketing': [['From', 'text'], ['To', 'text'], ['Travel date', 'date'], ['Seats', 'number']],
  'Cab Booking': [['Pickup', 'text'], ['Drop', 'text'], ['Pickup date', 'date'], ['Vehicle', 'select', ['Sedan', 'Innova', 'Tempo Traveller', 'Coach']]],
  'Hotel Booking': [['City', 'text'], ['Check-in', 'date'], ['Nights', 'number'], ['Hotel class', 'select', ['3★', '4★', '5★']]],
  'Visa / Insurance / Forex': [['Need', 'select', ['Permit assistance', 'Travel insurance', 'Currency / Forex']], ['Travel date', 'date']]
};

function buildServiceModal() {
  const m = el('div', 'modal'); m.id = 'svcModal';
  m.innerHTML = '<div class="modal-card"><button class="modal-x" type="button" aria-label="Close">✕</button>' +
    '<h3 id="svcTitle"></h3><form id="svcForm" novalidate><div id="svcFields"></div>' +
    '<label for="svcName">Full name</label><input id="svcName" required placeholder="Your name">' +
    '<label for="svcPhone">Phone / WhatsApp</label><input id="svcPhone" type="tel" required maxlength="12" placeholder="+97517123456">' +
    '<label for="svcNote">Notes (optional)</label><textarea id="svcNote" rows="2"></textarea>' +
    '<button class="btn btn2" type="submit" style="margin-top:14px;width:100%">Send enquiry</button></form></div>';
  document.body.appendChild(m);
  bindPhone($('#svcPhone'));
  $('.modal-x', m).onclick = closeSvc;
  m.addEventListener('click', e => { if (e.target === m) closeSvc(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSvc(); });
  $('#svcForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, ph = $('#svcPhone');
    ph.setCustomValidity(PHONE_RE.test(ph.value) ? '' : PHONE_MSG);
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const details = $$('[data-label]', f).map(x => x.dataset.label + ': ' + x.value).join(' • ');
    const note = $('#svcNote').value.trim();
    const lead = saveLead({
      name: $('#svcName').value.trim(), phone: ph.value, package: f.dataset.svc, date: '', travellers: '',
      request: details + (note ? ' • Note: ' + note : ''), source: 'Service enquiry'
    });
    f.reset(); ph.setCustomValidity('');
    closeSvc();
    showConfirm(lead);
  });
}
function openSvc(name) {
  const box = $('#svcFields'); box.textContent = '';
  $('#svcTitle').textContent = name + ' enquiry';
  (SVC[name] || []).forEach(([label, type, opts], i) => {
    const l = el('label', null, label); let f;
    if (type === 'select') { f = el('select'); opts.forEach(o => f.appendChild(new Option(o, o))); }
    else { f = el('input'); f.type = type; f.required = true; if (type === 'number') { f.min = 1; f.value = 1; } }
    f.id = 'sf' + i; f.dataset.label = label; l.htmlFor = f.id; box.append(l, f);
  });
  $('#svcForm').dataset.svc = name;
  $('#svcModal').classList.add('open');
}
function closeSvc() { const m = $('#svcModal'); if (m) m.classList.remove('open'); }
function svc(name) { openSvc(name); }
buildServiceModal();

/* ---------- AI assistant ---------- */
const ai = { hist: [], await: null, topic: '' };

function packages() {
  return $$('#grid .card').map(c => ({
    name: $('h3', c).textContent.trim(),
    price: parseInt($('.price', c).textContent.replace(/\D/g, ''), 10),
    duration: $('.meta', c).textContent.split('•')[0].trim(),
    info: ($$('.p > p', c)[1] || {}).textContent || '',
    cat: c.dataset.cat
  }));
}

function say(text, actions, user) {
  const log = $('#gtLog'), m = el('div', 'm' + (user ? ' u' : ''), text);
  if (actions && actions.length) {
    const a = el('div', 'acts');
    actions.forEach(([l, fn]) => { const b = el('button', null, l); b.type = 'button'; b.onclick = fn; a.appendChild(b); });
    m.appendChild(a);
  }
  log.appendChild(m); log.scrollTop = log.scrollHeight;
}
function chips(list) {
  const c = $('#gtChips'); c.textContent = '';
  list.forEach(t => { const b = el('button', null, t); b.type = 'button'; b.onclick = () => { $('#q').value = t; send(); }; c.appendChild(b); });
}

const STOP = new Set(['bhutanese', 'from', 'thimphu', 'paro', 'package', 'packages', 'tour', 'tours', 'trip', 'price', 'cost', 'much', 'what', 'tell', 'about', 'with', 'night', 'nights', 'days', 'travel', 'the', 'for', 'and', 'how', 'can', 'you', 'are', 'does', 'need', 'any', 'have', 'want', 'book', 'booking', 'people', 'persons']);
const SERVICE_WORDS = [['flight', 'Flight Ticketing'], ['train', 'Train Ticketing'], ['bus', 'Bus Ticketing'], ['cab', 'Cab Booking'], ['taxi', 'Cab Booking'], ['innova', 'Cab Booking'], ['sedan', 'Cab Booking'], ['hotel', 'Hotel Booking'], ['insurance', 'Visa / Insurance / Forex'], ['forex', 'Visa / Insurance / Forex'], ['currency', 'Visa / Insurance / Forex']];

function localAnswer(q) {
  const t = q.toLowerCase(), P = packages();
  const fmt = n => 'Nu. ' + n.toLocaleString('en-US');
  const line = p => '• ' + p.name + ' — ' + p.duration + ' — from ' + fmt(p.price);
  const has = (...w) => w.some(x => t.includes(x));
  const bookBtn = p => ['Book: ' + (p.name.length > 22 ? p.name.slice(0, 20) + '…' : p.name), () => { $('#gtChat').classList.remove('open'); book(p.name, p.price.toLocaleString('en-US')); }];
  const n = parseInt((t.match(/(\d+)\s*(people|persons?|travell?ers?|pax|adults?|of us)/) || [])[1], 10);

  if (has('agent', 'human', 'call me', 'contact', 'talk to', 'callback', 'phone me')) {
    ai.await = 'phone';
    return { text: 'Happy to connect you with our team. Please type your Bhutanese mobile number (e.g. +97517123456).' };
  }
  if (/^(hi|hello|hey|kuzu|tashi)\b/.test(t)) return { text: 'Hello! Ask me about packages, prices, visas, food, cabs or tickets.', chips: ['Packages under Nu. 90,000', 'Do Bhutanese need a visa?', 'Best time to travel'] };
  if (has('visa', 'passport', 'citizen', 'permit', 'document')) return { text: 'Bhutanese citizens do not need a visa for India. A valid Citizenship ID or Passport is enough.' };
  if (has('food', 'veg', 'meal', 'chilli', 'eat')) return { text: 'We offer vegetarian and Bhutanese-friendly menus, chilli on request, and familiar meal timings on group tours.' };
  if (has('pay', 'advance', 'emi', 'deposit', 'confirm')) return { text: 'Pay Nu. 5,000 to confirm your seat. EMI is available. Submit the booking form and our team will contact you on WhatsApp.' };
  if (has('include', 'inclusive')) return { text: 'Hotels, meals as per itinerary, transfers, sightseeing, entrance fees, Tour Manager and insurance up to 70 years.' };
  if (has('best time', 'when', 'season', 'weather', 'month')) return { text: 'Sundarban, Bhitarkanika, Thar Desert and Goa: November to February. Golden Triangle: October to March.' };

  const sv = SERVICE_WORDS.find(([k]) => new RegExp('\\b' + k).test(t));
  if (sv) return { text: 'We can arrange ' + sv[1].toLowerCase() + '. Tap below to send a quick enquiry.', actions: [['Open ' + sv[1] + ' form', () => { $('#gtChat').classList.remove('open'); openSvc(sv[1]); }]] };

  const bm = t.match(/(?:under|below|within|budget|less than|up to|upto)\D{0,8}(\d[\d,]*)\s*(k)?/);
  if (bm) {
    const bud = parseInt(bm[1].replace(/,/g, ''), 10) * (bm[2] ? 1000 : 1);
    const ok = P.filter(p => p.price <= bud).sort((a, b) => a.price - b.price);
    return ok.length
      ? { text: 'Packages up to ' + fmt(bud) + ' per person:\n' + ok.map(line).join('\n'), actions: ok.slice(0, 2).map(bookBtn) }
      : { text: 'Our lowest package is ' + fmt(Math.min(...P.map(p => p.price))) + ' per person. Would you like to see the cheapest options?', chips: ['Cheapest package'] };
  }
  if (has('cheap', 'lowest', 'affordable')) {
    const s = [...P].sort((a, b) => a.price - b.price).slice(0, 3);
    return { text: 'Our most affordable packages:\n' + s.map(line).join('\n'), actions: s.slice(0, 2).map(bookBtn) };
  }

  const toks = (t.match(/[a-z]{3,}/g) || []).filter(w => !STOP.has(w));
  let bs = 0; const scored = P.map(p => {
    const hay = (p.name + ' ' + p.info + ' ' + p.cat).toLowerCase();
    const s = toks.filter(w => hay.includes(w)).length; if (s > bs) bs = s; return [p, s];
  });
  const hits = bs ? scored.filter(x => x[1] === bs).map(x => x[0]) : [];
  if (hits.length === 1) {
    const p = hits[0]; ai.topic = p.name;
    return { text: p.name + ': ' + p.duration + ', from ' + fmt(p.price) + ' per person (twin sharing). ' + p.info + '.' + (n ? ' For ' + n + ' travellers that is about ' + fmt(p.price * n) + ' in total.' : ''), actions: [bookBtn(p)], chips: ['Talk to an agent'] };
  }
  if (hits.length > 1) {
    ai.topic = hits[0].name;
    return { text: 'These match what you asked:\n' + hits.map(line).join('\n'), actions: hits.slice(0, 2).map(bookBtn) };
  }
  if (has('price', 'cost', 'how much', 'fare', 'rate')) {
    const pr = P.map(p => p.price);
    return { text: 'Packages range from ' + fmt(Math.min(...pr)) + ' to ' + fmt(Math.max(...pr)) + ' per person (twin sharing). Tell me a destination for an exact price.' };
  }
  return { text: 'I am not sure about that. I can help with packages, prices, visas, food, cabs and tickets, or connect you with our team.', chips: ['Talk to an agent', 'Packages under Nu. 90,000'] };
}

function takePhone(q) {
  if (!/\d/.test(q) && /cancel|no|stop/i.test(q)) { ai.await = null; return { text: 'No problem. You can also tap the WhatsApp button anytime.' }; }
  const p = q.replace(/[\s-]/g, '').replace(/^975/, '+975');
  const ph = /^(17|77)\d{6}$/.test(p) ? '+975' + p : p;
  if (!PHONE_RE.test(ph)) return { text: 'Please send a valid Bhutanese number like +97517123456, or type "cancel".' };
  ai.await = null;
  saveLead({
    name: 'Chat visitor', phone: ph, package: ai.topic || 'General enquiry', date: '', travellers: '',
    request: 'Asked: ' + ai.hist.filter(m => m.role === 'user').slice(-4).map(m => m.content).join(' | '), source: 'AI chat'
  });
  return { text: 'Thank you! Our team will contact you on WhatsApp shortly.' };
}

async function remoteAnswer() {
  const r = await fetch(CONFIG.AI_ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: ai.hist.slice(-10), packages: packages() })
  });
  const d = await r.json(); if (!d.reply) throw new Error('empty'); return d.reply;
}

async function send() {
  const i = $('#q'), q = i.value.trim(); if (!q) return;
  i.value = ''; say(q, null, true); $('#gtChips').textContent = '';
  ai.hist.push({ role: 'user', content: q });
  let r = null;
  if (ai.await === 'phone') r = takePhone(q);
  else {
    if (CONFIG.AI_ENDPOINT) { try { r = { text: await remoteAnswer() }; } catch (e) { r = null; } }
    if (!r) r = localAnswer(q);
  }
  say(r.text, r.actions); ai.hist.push({ role: 'assistant', content: r.text });
  if (r.chips) chips(r.chips);
}

function buildChat() {
  $$('.ai, #aibox').forEach(e => e.remove());
  const btn = el('div', 'ai', '🤖 AI Support'), box = el('div'); box.id = 'gtChat';
  box.innerHTML = '<div class="gt-head"><b>Golden Takin AI</b><span id="gtX" role="button" aria-label="Close">✕</span></div>' +
    '<div id="gtLog"></div><div id="gtChips"></div>' +
    '<div class="gt-in"><input id="q" placeholder="Type your question..." autocomplete="off"><button class="btn" id="gtSend" type="button">Ask</button></div>';
  document.body.append(btn, box);
  btn.onclick = () => box.classList.toggle('open');
  $('#gtX').onclick = () => box.classList.remove('open');
  $('#gtSend').onclick = send;
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  say('Hello! I am the Golden Takin assistant. Ask about packages, prices, visas, food, cabs or tickets.');
  chips(['Packages under Nu. 90,000', 'Do Bhutanese need a visa?', 'Best time to travel', 'Talk to an agent']);
}
buildChat();