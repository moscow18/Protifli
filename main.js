// =============================================================
//  ABDELRAHMAN YEHIA — PORTFOLIO
//  Premium JS: Particles, GSAP Welcome, Scroll Reveals, Typing
// =============================================================

document.addEventListener('DOMContentLoaded', () => {

  // =============================================
  //  1. PARTICLE SYSTEM (Welcome Screen Canvas)
  // =============================================
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.6;
      this.speedY = (Math.random() - 0.5) * 0.6;
      this.opacity = Math.random() * 0.4 + 0.1;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99, 102, 241, ${this.opacity})`;
      ctx.fill();
    }
  }

  function initParticles() {
    const count = window.innerWidth < 768 ? 40 : 80;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 120) {
          const opacity = (1 - distance / 120) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawConnections();
    animationId = requestAnimationFrame(animateParticles);
  }

  initParticles();
  animateParticles();


  // =============================================
  //  2. WELCOME SCREEN — GSAP Timeline
  // =============================================
  const welcomeScreen = document.getElementById('welcome-screen');
  const welcomeName = document.getElementById('welcome-name');
  const welcomeLine = document.getElementById('welcome-line');
  const welcomeRole = document.getElementById('welcome-role');
  const welcomeLoader = document.getElementById('welcome-loader');
  const welcomeLoaderBar = document.getElementById('welcome-loader-bar');

  // Split name into individual letter spans for staggered animation
  function splitText(element) {
    const text = element.textContent;
    element.textContent = '';
    text.split('').forEach(char => {
      const span = document.createElement('span');
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.style.display = 'inline-block';
      element.appendChild(span);
    });
    return element.querySelectorAll('span');
  }

  const nameLetters = splitText(welcomeName);

  // GSAP Timeline — using .fromTo() to explicitly animate TO visible state
  const tl = gsap.timeline({
    onComplete: () => {
      cancelAnimationFrame(animationId);
    }
  });

  // FIX: Use fromTo instead of from — ensures letters animate TO opacity:1
  tl.fromTo(nameLetters,
    {
      y: 80,
      opacity: 0,
      rotateX: 90
    },
    {
      y: 0,
      opacity: 1,
      rotateX: 0,
      stagger: 0.03,
      duration: 0.7,
      ease: 'back.out(1.7)'
    }
  )
  .to(welcomeLine, {
    width: '80px',
    duration: 0.5,
    ease: 'power2.out'
  }, '-=0.2')
  .to(welcomeRole, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    ease: 'power2.out'
  }, '-=0.1')
  .to(welcomeLoader, {
    opacity: 1,
    duration: 0.3
  })
  .to(welcomeLoaderBar, {
    width: '100%',
    duration: 1.2,
    ease: 'power2.inOut'
  })
  .to(welcomeScreen, {
    yPercent: -100,
    duration: 0.8,
    ease: 'power3.inOut',
    onComplete: () => {
      welcomeScreen.style.display = 'none';
      triggerHeroReveal();
    }
  });


  // =============================================
  //  3. HERO REVEAL (After Welcome)
  // =============================================
  function triggerHeroReveal() {
    const heroReveals = document.querySelectorAll('#home .reveal-up, #home .reveal-scale');
    heroReveals.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add('revealed');
      }, i * 80);
    });

    startTyping();
    animateCounters();
  }


  // =============================================
  //  4. TYPING EFFECT
  // =============================================
  const typingElement = document.getElementById('typing-text');
  const roles = ['Full-Stack Developer', 'Front-End Engineer', 'Agency Owner', 'React Specialist'];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 80;

  function startTyping() {
    typeRole();
  }

  function typeRole() {
    const currentRole = roles[roleIndex];
    const displayed = currentRole.substring(0, charIndex);
    typingElement.innerHTML = displayed + '<span class="cursor-blink">|</span>';

    if (!isDeleting && charIndex < currentRole.length) {
      charIndex++;
      setTimeout(typeRole, typingSpeed);
    } else if (isDeleting && charIndex > 0) {
      charIndex--;
      setTimeout(typeRole, typingSpeed / 2);
    } else {
      isDeleting = !isDeleting;
      if (!isDeleting) {
        roleIndex = (roleIndex + 1) % roles.length;
      }
      setTimeout(typeRole, isDeleting ? 1500 : 500);
    }
  }


  // =============================================
  //  5. COUNTER ANIMATION
  // =============================================
  function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'));
      const duration = 1500;
      const increment = target / (duration / 16);
      let current = 0;

      function updateCounter() {
        current += increment;
        if (current < target) {
          counter.textContent = Math.floor(current);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target;
        }
      }

      updateCounter();
    });
  }


  // =============================================
  //  6. SCROLL REVEAL (IntersectionObserver)
  // =============================================
  const revealElements = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-scale'
  );

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target.closest('#home')) return;
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach(el => {
    if (!el.closest('#home')) {
      revealObserver.observe(el);
    }
  });


  // =============================================
  //  7. NAVIGATION
  // =============================================
  const navbar = document.getElementById('navbar');
  const navPill = document.getElementById('nav-pill');
  const navLinks = navPill ? navPill.querySelectorAll('a[data-section]') : [];
  const navIndicator = document.getElementById('nav-indicator');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileOverlay = document.getElementById('mobile-overlay');
  const mobileLinks = mobileOverlay ? mobileOverlay.querySelectorAll('a[data-section]') : [];
  const sections = document.querySelectorAll('section[id]');
  let lastScrollY = 0;
  let mobileMenuOpen = false;

  // Pill indicator position
  function updateIndicator(link) {
    if (!link || !navIndicator || !navPill) return;
    const rect = link.getBoundingClientRect();
    const pillRect = navPill.getBoundingClientRect();
    navIndicator.style.width = rect.width + 'px';
    navIndicator.style.left = (rect.left - pillRect.left) + 'px';
  }

  function initIndicator() {
    const active = navPill ? navPill.querySelector('a.active') : null;
    if (active) updateIndicator(active);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initIndicator);
  } else {
    setTimeout(initIndicator, 300);
  }

  // Nav click
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-section');
      const targetSection = document.getElementById(targetId);
      if (!targetSection) return;

      window.scrollTo({
        top: targetSection.offsetTop - 80,
        behavior: 'smooth'
      });

      setActiveNav(targetId);
    });
  });

  // Mobile nav click
  mobileLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-section');
      const targetSection = document.getElementById(targetId);
      if (!targetSection) return;

      closeMobileMenu();

      setTimeout(() => {
        window.scrollTo({
          top: targetSection.offsetTop - 80,
          behavior: 'smooth'
        });
      }, 300);

      setActiveNav(targetId);
    });
  });

  function setActiveNav(sectionId) {
    navLinks.forEach(l => l.classList.remove('active'));
    const activeLink = navPill ? navPill.querySelector(`a[data-section="${sectionId}"]`) : null;
    if (activeLink) {
      activeLink.classList.add('active');
      updateIndicator(activeLink);
    }

    mobileLinks.forEach(l => l.classList.remove('active'));
    const activeMobile = mobileOverlay ? mobileOverlay.querySelector(`a[data-section="${sectionId}"]`) : null;
    if (activeMobile) activeMobile.classList.add('active');
  }

  // Mobile toggle
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      mobileMenuOpen = !mobileMenuOpen;
      mobileToggle.classList.toggle('active', mobileMenuOpen);
      mobileOverlay.classList.toggle('active', mobileMenuOpen);
      document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    });
  }

  function closeMobileMenu() {
    mobileMenuOpen = false;
    if (mobileToggle) mobileToggle.classList.remove('active');
    if (mobileOverlay) mobileOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Scroll: hide/show navbar + scrollspy + back-to-top
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;

    navbar.classList.toggle('scrolled', currentScrollY > 50);

    if (currentScrollY > lastScrollY && currentScrollY > 200) {
      navbar.classList.add('hidden');
    } else {
      navbar.classList.remove('hidden');
    }
    lastScrollY = currentScrollY;

    // Scrollspy
    let currentSection = 'home';
    sections.forEach(section => {
      const top = section.offsetTop - 150;
      if (currentScrollY >= top) {
        currentSection = section.id;
      }
    });
    setActiveNav(currentSection);

    // Back to top
    if (backToTop) {
      backToTop.classList.toggle('visible', currentScrollY > 500);
    }
  });

  // Back to top click
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Recalculate indicator on resize
  window.addEventListener('resize', () => {
    initIndicator();
    if (window.innerWidth > 900) {
      closeMobileMenu();
    }
  });


  // =============================================
  //  8. BUTTON RIPPLE EFFECT
  // =============================================
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });


  // =============================================
  //  9. CONTACT FORM HANDLING
  // =============================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = document.getElementById('btn-send');
      const originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = '<i class="fa-solid fa-check"></i>&nbsp;&nbsp;Message Sent!';
      submitBtn.style.background = '#22c55e';

      setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
        contactForm.reset();
      }, 3000);
    });
  }


  // =============================================
  //  10. SMOOTH ANCHOR LINKS
  // =============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    if (anchor.hasAttribute('data-section')) return;

    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href').substring(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();
      window.scrollTo({
        top: target.offsetTop - 80,
        behavior: 'smooth'
      });
    });
  });


  // =============================================
  //  11. PROJECT FILTERING
  // =============================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.projects-grid .project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filterValue = btn.getAttribute('data-filter');

      // Toggle active class on buttons
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter project cards with smooth animation
      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category') || '';
        const match = filterValue === 'all' || cardCategory.includes(filterValue);

        if (match) {
          card.classList.remove('is-hidden');
          card.classList.remove('fade-in');
          // Trigger reflow to restart CSS animation
          void card.offsetWidth;
          card.classList.add('fade-in');
        } else {
          card.classList.add('is-hidden');
          card.classList.remove('fade-in');
        }
      });
    });
  });

});