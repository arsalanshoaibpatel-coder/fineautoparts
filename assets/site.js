// Fine Auto Parts — shared site behavior

(function () {
  // Mark current nav link
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-link[data-path]').forEach(a => {
    if (a.dataset.path.toLowerCase() === path) a.setAttribute('aria-current', 'page');
  });

  // Mobile drawer
  const burger = document.querySelector('.nav-burger');
  const drawer = document.querySelector('.nav-drawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      drawer.classList.remove('open');
      document.body.style.overflow = '';
    }));
  }

  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Cart badge — read from localStorage
  function syncCart() {
    let cart = [];
    try { cart = JSON.parse(localStorage.getItem('fap_cart') || '[]'); } catch (e) {}
    const count = cart.reduce((n, x) => n + (x.qty || 1), 0);
    document.querySelectorAll('.cart-link .count').forEach(el => el.textContent = count);
  }
  window.fapSyncCart = syncCart;
  syncCart();
  window.addEventListener('storage', syncCart);

  // ===== Auto-fill placeholder .ph[data-ph] elements with themed sample photos =====
  // Maps the data-ph hint to a Lorem Flickr keyword set (themed real photos).
  // Portraits use pravatar.cc. Lock param keeps the image stable across loads.
  const IMG_TAGS = [
    { re: /portrait/, kind: 'avatar' },
    { re: /warehouse|shop floor|pick station|shelves|inventory/, lf: 'warehouse,industrial' },
    { re: /brake rotor|rotor/, lf: 'brake-disc,car' },
    { re: /brake pad/, lf: 'brake-pads' },
    { re: /brake fluid|cleaner|grease/, lf: 'oil,bottle' },
    { re: /caliper/, lf: 'brake-caliper' },
    { re: /hardware|kit/, lf: 'car-parts,workshop' },
    { re: /headlight/, lf: 'headlight,car' },
    { re: /taillight/, lf: 'taillight,car' },
    { re: /bumper|body|panel/, lf: 'car-bumper,car' },
    { re: /mirror/, lf: 'car-mirror' },
    { re: /sensor|\bo2\b/, lf: 'car-sensor,engine' },
    { re: /alternator/, lf: 'alternator,engine' },
    { re: /radiator/, lf: 'radiator,car' },
    { re: /control arm|shock|suspension|bearing/, lf: 'suspension,car' },
    { re: /air filter|filter/, lf: 'air-filter,engine' },
    { re: /engine block|engine bay|engine/, lf: 'car-engine,motor' },
    { re: /.+/, lf: 'car-parts,auto' }
  ];

  let phIdx = 0;
  let avatarIdx = 0;
  document.querySelectorAll('.ph[data-ph]').forEach(el => {
    const text = (el.dataset.ph || '').toLowerCase().trim();
    let url;
    if (!text) {
      // empty (e.g. gallery thumbnails) — generic auto-parts photo
      url = `https://loremflickr.com/300/300/car-parts?lock=${(phIdx % 30) + 1}`;
    } else {
      const match = IMG_TAGS.find(t => t.re.test(text));
      if (!match) return;
      if (match.kind === 'avatar') {
        avatarIdx = (avatarIdx % 60) + 1;
        url = `https://i.pravatar.cc/400?img=${avatarIdx}`;
        avatarIdx++;
      } else {
        const lock = (phIdx % 40) + 1;
        url = `https://loremflickr.com/640/480/${encodeURIComponent(match.lf)}?lock=${lock}`;
      }
    }
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${url}")`;
      el.classList.add('ph-loaded');
    };
    img.src = url;
    phIdx++;
  });
})();
