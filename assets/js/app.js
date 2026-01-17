// Minimal interactivity: search/filter and contact form handling
document.addEventListener('DOMContentLoaded',()=>{
  const search = document.getElementById('search');
  const grid = document.getElementById('carGrid');
  const cards = Array.from(document.querySelectorAll('.car-card'));
  const filterType = document.getElementById('filterType');

  function filter(){
    const q = (search.value || '').trim().toLowerCase();
    const type = (filterType && filterType.value) || '';
    cards.forEach(card=>{
      const make = card.dataset.make || '';
      const model = card.dataset.model || '';
      const year = card.dataset.year || '';
      const ctype = card.dataset.type || '';
      const text = `${make} ${model} ${year}`.toLowerCase();
      const matchesQuery = q === '' || text.includes(q);
      const matchesType = type === '' || ctype === type;
      card.style.display = (matchesQuery && matchesType) ? '' : 'none';
    });
  }

  search.addEventListener('input',filter);
  if(filterType) filterType.addEventListener('change',filter);

  // Booking modal and flow
  const modal = document.getElementById('bookingModal');
  const bookingForm = document.getElementById('bookingForm');
  const vehicleName = document.getElementById('vehicleName');
  const vehiclePrice = document.getElementById('vehiclePrice');
  const totalPrice = document.getElementById('totalPrice');
  const startDate = document.getElementById('startDate');
  const endDate = document.getElementById('endDate');

  let current = {name: '', price: 0};

  function openModal(name, price){
    current = {name, price: Number(price)};
    vehicleName.textContent = name;
    vehiclePrice.textContent = `$${price}`;
    totalPrice.textContent = `$${price}`;
    modal.setAttribute('aria-hidden','false');
    startDate.value = '';
    endDate.value = '';
  }

  function closeModal(){
    modal.setAttribute('aria-hidden','true');
  }

  document.querySelectorAll('.rent-btn').forEach(btn=>{
    btn.addEventListener('click',()=>openModal(btn.dataset.name, btn.dataset.price));
  });

  document.querySelectorAll('.modal-close').forEach(b=>b.addEventListener('click',closeModal));

  function daysBetween(a,b){
    const _MS_PER_DAY = 1000*60*60*24;
    const t1 = new Date(a);
    const t2 = new Date(b);
    if(isNaN(t1)||isNaN(t2)) return 0;
    const diff = Math.ceil((t2 - t1)/_MS_PER_DAY);
    return diff>0?diff:0;
  }

  function updateTotal(){
    const d = daysBetween(startDate.value, endDate.value) || 1;
    const total = current.price * d;
    totalPrice.textContent = `$${total.toFixed(2)}`;
  }

  startDate.addEventListener('change',updateTotal);
  endDate.addEventListener('change',updateTotal);

  bookingForm.addEventListener('submit',e=>{
    e.preventDefault();
    const name = document.getElementById('renterName').value.trim();
    const email = document.getElementById('renterEmail').value.trim();
    const s = startDate.value;
    const en = endDate.value;
    const days = daysBetween(s,en) || 1;
    const total = current.price * days;
    const booking = {vehicle: current.name, daily: current.price, start:s, end:en, days, total, name, email, id:Date.now()};

    // save to localStorage
    const stored = JSON.parse(localStorage.getItem('bookings')||'[]');
    stored.push(booking);
    localStorage.setItem('bookings',JSON.stringify(stored));

    alert(`Booked ${booking.vehicle} for ${booking.days} day(s). Total ${booking.total.toFixed(2)}`);
    closeModal();
    bookingForm.reset();
  });

  // Contact form (kept simple)
  // Contact form supports choosing WhatsApp or TikTok
  const contactForm = document.getElementById('contactForm');
  const chooseWhatsapp = document.getElementById('chooseWhatsapp');
  const chooseTiktok = document.getElementById('chooseTiktok');
  let chosenPlatform = 'whatsapp';

  function setActive(btn){
    document.querySelectorAll('.platform-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-checked','false');b.setAttribute('aria-pressed','false')});
    btn.classList.add('active');
    btn.setAttribute('aria-checked','true');
    btn.setAttribute('aria-pressed','true');
    chosenPlatform = btn.dataset.platform;
  }

  // initialize and make platform buttons open links immediately on tap
  [chooseWhatsapp, chooseTiktok].forEach(b=>{
    if(!b) return;
    b.addEventListener('click',(e)=>{
      setActive(b);
      // open link immediately
      if(b.dataset.platform === 'whatsapp'){
        const phone = '2347014579784';
        const text = 'Hello';
        const url = `https://wa.me/${phone}?text=` + encodeURIComponent(text);
        window.open(url, '_blank', 'noopener');
      } else if(b.dataset.platform === 'tiktok'){
        const url = 'https://www.tiktok.com/@itachi.uchiha4891?_r=1&_t=ZS-932QTeJUEQ4';
        window.open(url, '_blank', 'noopener');
      }
    });
  });

  if(contactForm){
    contactForm.addEventListener('submit',e=>{
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      if(chosenPlatform === 'whatsapp'){
        // Open WhatsApp chat with prefilled message
        const phone = '2347014579784';
        const text = `Hi, my name is ${name || ''}. ${message || 'I am interested in renting a vehicle.'}`;
        const url = `https://wa.me/${phone}?text=` + encodeURIComponent(text);
        window.open(url, '_blank', 'noopener');
      } else {
        // Open TikTok profile (can't prefill a message reliably)
        const url = 'https://www.tiktok.com/@itachi.uchiha4891?_r=1&_t=ZS-932QTeJUEQ4';
        window.open(url, '_blank', 'noopener');
      }

      // store a simple log locally
      const log = {platform: chosenPlatform, name, email, message, ts: Date.now()};
      const logs = JSON.parse(localStorage.getItem('contactLogs')||'[]');
      logs.push(log);
      localStorage.setItem('contactLogs', JSON.stringify(logs));
      contactForm.reset();
    });
  }
});