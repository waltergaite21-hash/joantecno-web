/* ==========================================================================
   JOANTECNO — Interactividad (Menú móvil, Cotizador WhatsApp, Galería, FAQ)
   ========================================================================== */

(() => {
  const WHATSAPP_NUMBER = '59892025105';

  // 1. Sticky header shadow + active nav link highlighting
  const header = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const updateScrollState = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 18);
    }

    const scrollPos = window.scrollY + 130;
    let currentId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('href').slice(1);
      link.classList.toggle('active', target === currentId);
    });
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // 2. Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((item) => {
      item.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Interactive service cards + quick WhatsApp quote builder
  const serviceCards = document.querySelectorAll('.service-card');
  const quoteServiceSelect = document.getElementById('quote-service');
  const quoteModelInput = document.getElementById('quote-model');
  const quoteDetailInput = document.getElementById('quote-detail');
  const quoteSubmitBtn = document.getElementById('quote-submit-btn');

  serviceCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      // Do not hijack direct clicks on the WhatsApp button inside the card
      if (e.target.closest('a')) return;

      serviceCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');

      const serviceName = card.dataset.service;
      if (quoteServiceSelect && serviceName) {
        quoteServiceSelect.value = serviceName;
        quoteModelInput?.focus();
      }
    });
  });

  if (quoteSubmitBtn) {
    quoteSubmitBtn.addEventListener('click', () => {
      const service = quoteServiceSelect?.value || 'Reparación general';
      const model = quoteModelInput?.value.trim() || 'mi celular';
      const detail = quoteDetailInput?.value.trim();

      let message = `Hola Joan! Te consulto desde la web de JOANTECNO por ${service} para ${model}.`;
      if (detail) {
        message += ` Detalle: ${detail}.`;
      }
      message += ' ¿Me podrías pasar presupuesto aproximado?';

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 4. Gallery category filter (Trabajos / Equipos en venta)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      workCards.forEach((card) => {
        const category = card.dataset.category;
        const shouldShow = filter === 'all' || category === filter;
        card.classList.toggle('hidden', !shouldShow);
      });
    });
  });

  // 5. FAQ Accordion (8 preguntas frecuentes)
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isCurrentlyOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isCurrentlyOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 6. Scroll reveal observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // 7. Dynamic current year in footer
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
