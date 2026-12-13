const DATA = JSON.parse(document.getElementById('site-data').textContent);
const rooms = DATA.rooms;
const destinations = DATA.destinations;
const experienceData = DATA.experiences;
const ADDON = DATA.settings.addonPrice;
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Responsive image attributes. Mirrors pic() in server/render.mjs
function pic(id, alt, sizes) {
  const m = DATA.media[id];
  if (!m) return `alt="${esc(alt)}"`;
  const src = m.widths.find((w) => w >= 960) || m.widths[m.widths.length - 1];
  return `src="/uploads/${m.id}-${src}.webp" srcset="${m.widths.map((w) => `/uploads/${m.id}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${m.width}" height="${m.height}" alt="${esc(alt)}"`;
}

const $ = (selector) => document.querySelector(selector);
const money = (value) => `KES ${Number(value).toLocaleString()}`;
const validScreens = ['home', 'stay', 'experiences', 'explore', 'plan', 'contact', 'offer'];
const weatherLabels = { 0: 'Clear skies', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Foggy', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers', 95: 'Thunderstorms' };
const whatsappOpener = 'Hello The Countryside Marigat, I would like to enquire about accommodation and experiences.';
const routeFor = (path) => {
  if (path.startsWith('/offers/')) return 'offer';
  const segment = path.replace(/\/$/, '').split('/').pop();
  return validScreens.includes(segment) ? segment : 'home';
};

function showConfirmation(title, copy) {
  if (!$('#confirmation-modal')) return;
  $('#confirmation-title').textContent = title;
  $('#confirmation-copy').textContent = copy;
  if (window.bootstrap?.Modal) window.bootstrap.Modal.getOrCreateInstance($('#confirmation-modal')).show();
}

let firstShow = true;
function showScreen(name) {
  const screen = validScreens.includes(name) ? name : 'home';
  document.querySelectorAll('.screen').forEach((item) => item.classList.toggle('active', item.id === `screen-${screen}`));
  document.querySelectorAll('[data-screen]').forEach((item) => item.classList.toggle('active', item.dataset.screen === screen));
  document.querySelector('.navbar-collapse')?.classList.remove('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (!firstShow) showScreenTitle(screen);
  firstShow = false;
}

const pageTitles = { home: document.title };
function showScreenTitle(screen) {
  if (screen === 'home' && pageTitles.home) document.title = pageTitles.home;
  else { const h = $(`#screen-${screen} h1, #screen-${screen} h2`); if (h) document.title = `${h.textContent} | The Countryside Marigat`; }
}
function navigateTo(name) {
  const screen = validScreens.includes(name) ? name : 'home';
  const path = screen === 'home' ? '/' : `/${screen}`;
  if (location.pathname !== path) history.pushState({ screen }, '', path);
  showScreen(screen);
}

async function loadWeather() {
  const metric = $('#weather-metric');
  const context = $('#weather-context');
  const explore = $('#explore-weather');
  try {
    const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=0.46&longitude=36.02&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Africa%2FNairobi');
    if (!response.ok) throw new Error('Weather request failed');
    const weather = await response.json();
    const current = weather.current;
    const label = weatherLabels[current.weather_code] || 'Current conditions';
    const summary = `${Math.round(current.temperature_2m)}°C · ${label}`;
    const details = `${Math.round(current.relative_humidity_2m)}% humidity · wind ${Math.round(current.wind_speed_10m)} km/h · updated ${new Date(current.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    if (metric) metric.textContent = summary;
    if (context) context.textContent = details;
    if (explore) explore.innerHTML = `<strong>${summary}</strong><span>${details}. Check conditions before setting out.</span>`;
  } catch (error) {
    const fallback = 'Weather unavailable right now';
    if (metric) metric.textContent = fallback;
    if (context) context.textContent = 'Ask the travel desk for the latest local conditions.';
    if (explore) explore.innerHTML = `<strong>${fallback}</strong><span>Ask the travel desk for the latest local conditions.</span>`;
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-screen]');
  if (target) {
    event.preventDefault();
    navigateTo(target.dataset.screen);
  }
});

document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
  const url = new URL(link.href);
  if (!url.searchParams.has('text')) url.searchParams.set('text', whatsappOpener);
  link.href = url.toString();
});

let selectedRoom = rooms[0] || { id: '', name: 'No rooms available', price: 0, capacity: 5 };
const savedBookings = JSON.parse(localStorage.getItem('countryside_bookings') || '[]');

function updateBooking() {
  const form = $('#booking-form');
  if (!form) return;
  $('#selected-room').innerHTML = `<small class="eyebrow mb-1">Chosen room</small><strong>${esc(selectedRoom.name)}</strong><br><span class="text-primary">${money(selectedRoom.price)} / night</span>`;
  const start = new Date($('#check-in').value);
  const end = new Date($('#check-out').value);
  const nights = Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) ? 1 : Math.max(1, Math.ceil((end - start) / 86400000));
  const total = selectedRoom.price * nights + ($('#welcome-package').checked ? ADDON : 0);
  $('#booking-total').innerHTML = `<div class="d-flex justify-content-between"><span>${nights} night${nights === 1 ? '' : 's'}</span><strong>${money(total)}</strong></div><small>${esc(selectedRoom.name)} · ${$('#guest-count').value} guest(s)</small>`;
}

function renderRooms() {
  if (!rooms.length) return;
  $('#rooms').innerHTML = rooms.map((room) => `<article class="card room-option mb-3 ${room.id === selectedRoom.id ? 'selected' : ''}" data-room="${esc(room.id)}" tabindex="0" role="button" aria-pressed="${room.id === selectedRoom.id}"><div class="row g-0"><div class="col-sm-4"><img ${pic(room.image, room.name, '(min-width:992px) 17vw,(min-width:576px) 28vw,100vw')} loading="lazy"></div><div class="col-sm-8"><div class="card-body"><div class="d-flex justify-content-between gap-2"><span class="eyebrow mb-1">${esc(room.category)}</span><strong class="text-primary">${money(room.price)}<small>/night</small></strong></div><h3>${esc(room.name)}</h3><p>${esc(room.description)}</p><small>Capacity: ${esc(room.capacity)} guests</small></div></div></div></article>`).join('');
  document.querySelectorAll('[data-room]').forEach((card) => {
    const chooseRoom = () => { selectedRoom = rooms.find((room) => room.id === card.dataset.room); renderRooms(); updateBooking(); };
    card.addEventListener('click', chooseRoom);
    card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseRoom(); } });
  });
  updateBooking();
}

function renderBookingLedger() {
  const ledger = $('#booking-ledger');
  if (!ledger) return;
  ledger.innerHTML = savedBookings.length ? savedBookings.map((booking, index) => `<div class="alert alert-light border d-flex justify-content-between align-items-center gap-2"><span><strong>${esc(booking.room)}</strong><br><small>${esc(booking.name)} · ${esc(booking.checkIn)} to ${esc(booking.checkOut)}</small></span><button class="btn btn-sm btn-outline-danger" data-cancel-booking="${index}" type="button">Cancel</button></div>`).join('') : '<p class="text-muted small">No active reservations yet.</p>';
  document.querySelectorAll('[data-cancel-booking]').forEach((button) => button.addEventListener('click', () => {
    savedBookings.splice(Number(button.dataset.cancelBooking), 1);
    localStorage.setItem('countryside_bookings', JSON.stringify(savedBookings));
    renderBookingLedger();
    updateBookingBadge();
  }));
}

function updateBookingBadge() {
  const badge = $('.booking-badge');
  if (badge) { badge.textContent = savedBookings.length; badge.classList.toggle('d-none', savedBookings.length === 0); }
}

function renderExperiences() {
  const tabs = document.querySelectorAll('.experience-control-tab');
  const title = $('.canvas-display-title');
  const copy = $('.canvas-display-copy');
  const image = $('.canvas-image-container img');
  tabs.forEach((tab, index) => tab.addEventListener('click', () => {
    tabs.forEach((item) => { item.classList.remove('active'); item.setAttribute('aria-current', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-current', 'true');
    const experience = experienceData[index];
    title.textContent = experience.title;
    copy.textContent = experience.copy;
    const m = DATA.media[experience.image];
    if (m) { image.srcset = m.widths.map((w) => `/uploads/${m.id}-${w}.webp ${w}w`).join(', '); image.sizes = '(min-width:992px) 55vw,100vw'; image.src = `/uploads/${m.id}-${m.widths.find((w) => w >= 960) || m.widths[m.widths.length - 1]}.webp`; }
    image.alt = experience.title;
  }));
}

function renderDestinations() {
  if (!destinations.length) return;
  $('#destination-list').innerHTML = destinations.map((destination, index) => `<button class="list-group-item list-group-item-action destination-item ${index === 0 ? 'active' : ''}" data-destination="${index}" type="button"><strong>${esc(destination.name)}</strong><small>${esc(destination.type)} · ${esc(destination.time)}</small></button>`).join('');
  document.querySelectorAll('[data-destination]').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('[data-destination]').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    renderDestination(Number(button.dataset.destination));
  }));
  renderDestination(0);
}

function renderDestination(index) {
  const destination = destinations[index];
  if (!destination) return;
  $('#destination-detail').innerHTML = `<div class="card card-body destination-detail"><img ${pic(destination.image, destination.name, '(min-width:768px) 50vw,100vw')} loading="lazy"><span class="eyebrow mt-3">${esc(destination.type)}</span><h2>${esc(destination.name)}</h2><p>${esc(destination.text)}</p><small>${esc(destination.distance)} · Best reached with a local guide</small></div>`;
}

$('#booking-form')?.addEventListener('input', updateBooking);
// Remember which campaign brought the visitor, so enquiries can be traced back to it
try {
  const q = new URLSearchParams(location.search);
  const fromOffer = location.pathname.startsWith('/offers/') ? location.pathname.split('/').pop() : '';
  const campaign = q.get('utm_campaign') || fromOffer;
  if (campaign) sessionStorage.setItem('countryside_campaign', campaign);
} catch (error) { /* storage can be blocked */ }
const campaignId = () => { try { return sessionStorage.getItem('countryside_campaign') || ''; } catch (error) { return ''; } };

async function sendEnquiry(payload) {
  const response = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'countryside' }, body: JSON.stringify({ ...payload, campaign: campaignId() }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'We could not send your request. Please call or WhatsApp us.');
}
function showMessage(box, text, ok = true) {
  box.textContent = text;
  box.classList.remove('d-none', 'alert-success', 'alert-danger');
  box.classList.add(ok ? 'alert-success' : 'alert-danger');
}
async function submitForm(form, button, box, build, done) {
  const label = button.innerHTML;
  button.disabled = true; button.textContent = 'Sending...';
  try { await sendEnquiry(build()); done(); }
  catch (error) { showMessage(box, error.message, false); }
  finally { button.disabled = false; button.innerHTML = label; }
}

$('#booking-form')?.addEventListener('input', updateBooking);
$('#booking-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if ($('#booking-website').value) return;
  const checkIn = new Date($('#check-in').value);
  const checkOut = new Date($('#check-out').value);
  if (checkOut <= checkIn) { $('#check-out').setCustomValidity('Check-out must be after check-in.'); $('#check-out').reportValidity(); return; }
  $('#check-out').setCustomValidity('');
  if (Number($('#guest-count').value) > selectedRoom.capacity) { $('#guest-count').setCustomValidity(`This room accommodates up to ${selectedRoom.capacity} guests.`); $('#guest-count').reportValidity(); return; }
  $('#guest-count').setCustomValidity('');
  const booking = { name: $('#guest-name').value, email: $('#guest-email').value, room: selectedRoom.name, checkIn: $('#check-in').value, checkOut: $('#check-out').value, guests: Number($('#guest-count').value), welcomePackage: $('#welcome-package').checked };
  submitForm(form, form.querySelector('button[type=submit]'), $('#booking-message'), () => ({ kind: 'booking', roomId: selectedRoom.id, name: booking.name, email: booking.email, phone: $('#guest-phone').value, checkin: booking.checkIn, checkout: booking.checkOut, guests: booking.guests, addon: booking.welcomePackage }), () => {
    savedBookings.unshift(booking);
    localStorage.setItem('countryside_bookings', JSON.stringify(savedBookings));
    showMessage($('#booking-message'), `Reservation request received for ${selectedRoom.name}. The reception team will contact you shortly.`);
    showConfirmation('Reservation request received', `Thanks, ${booking.name}. We have your ${selectedRoom.name} request and will contact you at ${booking.email}.`);
    renderBookingLedger(); updateBookingBadge(); form.reset(); setDefaultDates(); updateBooking();
  });
});

$('#plan-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.elements.website.value) return;
  const request = Object.fromEntries(new FormData(form).entries());
  submitForm(form, form.querySelector('button[type=submit]'), $('#plan-message'), () => ({ kind: 'plan', name: request.name, email: request.email, phone: request.phone, organization: request.organization, visitType: request.visitType, arrivalDate: request.arrivalDate, groupCount: request.groupCount, message: request.requirements }), () => {
    showMessage($('#plan-message'), `Thank you. We will shape a ${request.visitType.toLowerCase()} route for ${request.name} and reply to ${request.email}.`);
    showConfirmation('Your visit is taking shape', `The travel desk has your ${request.groupCount}-guest request. We will reply to ${request.email} with the next steps.`);
    form.reset();
  });
});
$('#contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.elements.website.value) return;
  const inquiry = Object.fromEntries(new FormData(form).entries());
  submitForm(form, form.querySelector('button[type=submit]'), $('#contact-message'), () => ({ kind: 'contact', name: inquiry.name, email: inquiry.email, phone: inquiry.phone, topic: inquiry.topic, message: inquiry.message }), () => {
    showMessage($('#contact-message'), 'Message sent. We reply within one business day.');
    showConfirmation('Message sent', `Thanks, ${inquiry.name}. The service desk will reply to ${inquiry.email} within one business day.`);
    form.reset();
  });
});

function setDefaultDates() {
  const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().split('T')[0]; };
  if ($('#check-in')) { $('#check-in').value = day(14); $('#check-out').value = day(17); }
}

renderRooms();
renderBookingLedger();
updateBookingBadge();
renderExperiences();
renderDestinations();
const today = new Date().toISOString().split('T')[0];
setDefaultDates();
if ($('#check-in')) $('#check-in').min = today;
if ($('#check-out')) $('#check-out').min = today;
if ($('#plan-form')) $('#plan-form').elements.arrivalDate.min = today;
loadWeather();
const legacyRoute = location.hash.slice(1);
const initialRoute = validScreens.includes(legacyRoute) ? legacyRoute : routeFor(location.pathname);
if (legacyRoute) history.replaceState({ screen: initialRoute }, '', initialRoute === 'home' ? '/' : `/${initialRoute}`);
showScreen(initialRoute);
window.addEventListener('popstate', () => showScreen(routeFor(location.pathname)));
if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('reduced-motion');
