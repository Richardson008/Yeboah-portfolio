(function () {
  'use strict';

  // ----- Canvas background: particles + orbs + connections -----
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  let mouse = { x: width / 2, y: height / 2 };
  const particles = [];
  const orbs = [];
  const particleCount = 42;
  const orbCount = 5;
  const accent = { r: 168, g: 85, b: 247 };
  const accentDim = 'rgba(168, 85, 247, 0.15)';
  const medicalSymbols = ['🧠', '🩺', '⚕️', '💊', '🩹', '🔬', '🧬', '🩻'];
  const symbolSizes = [10, 12, 14, 16];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    mouse.x = width / 2;
    mouse.y = height / 2;
  }

  class Particle {
    constructor() {
      this.symbol = medicalSymbols[Math.floor(Math.random() * medicalSymbols.length)];
      this.size = symbolSizes[Math.floor(Math.random() * symbolSizes.length)];
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.radius = this.size * 0.8;
      this.alpha = Math.random() * 0.2 + 0.22;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const f = (120 - dist) / 120;
        this.vx -= (dx / dist) * f * 0.02;
        this.vy -= (dy / dist) * f * 0.02;
      }
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
      this.x = Math.max(0, Math.min(width, this.x));
      this.y = Math.max(0, Math.min(height, this.y));
    }
    draw() {
      ctx.font = `${this.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = this.alpha;
      ctx.fillText(this.symbol, this.x, this.y);
      ctx.globalAlpha = 1;
    }
  }

  class Orb {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.radius = Math.random() * 50 + 40;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.phase = Math.random() * Math.PI * 2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < -this.radius) this.x = width + this.radius;
      if (this.x > width + this.radius) this.x = -this.radius;
      if (this.y < -this.radius) this.y = height + this.radius;
      if (this.y > height + this.radius) this.y = -this.radius;
      this.phase += 0.01;
    }
    draw() {
      const pulse = 0.7 + 0.3 * Math.sin(this.phase);
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.radius * pulse
      );
      gradient.addColorStop(0, `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.1)`);
      gradient.addColorStop(0.5, `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.04)`);
      gradient.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * pulse, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) particles.push(new Particle());
  for (let i = 0; i < orbCount; i++) orbs.push(new Orb());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${0.07 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function animateBg() {
    ctx.fillStyle = 'rgba(15, 10, 24, 0.32)';
    ctx.fillRect(0, 0, width, height);
    orbs.forEach(o => { o.update(); o.draw(); });
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animateBg);
  }

  window.addEventListener('resize', resize);
  canvas.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  animateBg();

  // ----- Rotating text (home) -----
  const rotatingEl = document.querySelector('.rotating-text');
  if (rotatingEl) {
    const raw = rotatingEl.getAttribute('data-strings');
    const strings = raw ? JSON.parse(raw) : ['Biology & Brain Sciences'];
    let idx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let tick = 0;

    function type() {
      const current = strings[idx];
      if (isDeleting) {
        rotatingEl.textContent = current.substring(0, charIdx - 1);
        charIdx--;
        tick = 60;
      } else {
        rotatingEl.textContent = current.substring(0, charIdx + 1);
        charIdx++;
        tick = charIdx === current.length ? 2000 : 80;
      }
      if (!isDeleting && charIdx === current.length) {
        isDeleting = true;
        tick = 2000;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        idx = (idx + 1) % strings.length;
        tick = 400;
      }
      setTimeout(type, tick);
    }
    setTimeout(type, 800);
  }

  // ----- Scroll animations -----
  const observerOptions = { root: null, rootMargin: '0px', threshold: 0.12 };
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        const delay = entry.target.getAttribute('data-delay');
        if (delay) {
          entry.target.style.transitionDelay = delay + 'ms';
        }
      }
    });
  }, observerOptions);

  document.querySelectorAll('[data-animate], .fade-in-text').forEach(function (el, i) {
    if (el.classList.contains('about-text')) {
      el.setAttribute('data-delay', String(i * 80));
    }
    observer.observe(el);
  });

  document.querySelectorAll('.qual-block, .project-card').forEach(function (el, i) {
    el.setAttribute('data-delay', String(i * 80));
    observer.observe(el);
  });

  // ----- Home profile image: tilt on mouse move -----
  const homeProfileRing = document.querySelector('.home-profile-ring');
  if (homeProfileRing) {
    homeProfileRing.addEventListener('mousemove', function (e) {
      const rect = homeProfileRing.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const tiltX = (y - 0.5) * 8;
      const tiltY = (x - 0.5) * -8;
      homeProfileRing.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });
    homeProfileRing.addEventListener('mouseleave', function () {
      homeProfileRing.style.transform = '';
    });
  }

  // ----- About image: parallax on mouse -----
  const aboutFrame = document.querySelector('.about-image-frame');
  if (aboutFrame) {
    aboutFrame.addEventListener('mousemove', function (e) {
      const rect = aboutFrame.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const tiltX = (y - 0.5) * 12;
      const tiltY = (x - 0.5) * -12;
      aboutFrame.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    });
    aboutFrame.addEventListener('mouseleave', function () {
      aboutFrame.style.transform = '';
    });
  }

  // ----- Nav toggle (mobile) + active link -----
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelectorAll('.nav-links a');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
      });
    });
  }
  function setActiveNav() {
    const hash = window.location.hash || '#home';
    links.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === hash);
    });
  }
  window.addEventListener('hashchange', setActiveNav);
  window.addEventListener('load', setActiveNav);
  const sections = document.querySelectorAll('section[id]');
  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        if (!id) return;
        sections.forEach(function (sec) {
          sec.classList.toggle('in-view', sec === entry.target);
        });
        links.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      });
    },
    { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
  );
  sections.forEach(function (sec) {
    sectionObserver.observe(sec);
  });
  if (sections.length) sections[0].classList.add('in-view');

  // ----- Contact form -----
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      alert('This is a demo. Replace the form action or connect to a backend to send messages.');
    });
  }
})();
