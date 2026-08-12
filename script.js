/* ============================================================
   STODICOS — JavaScript (Animations & Interactivity)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const navbar = document.getElementById('navbar');
  const hero = document.getElementById('hero');
  let ticking = false;

  const PRODUCTS = {
    'vision-pro': { name: 'Vision Pro', price: 49999, image: 'assets/product-vision-pro.png' },
    'vision-lite': { name: 'Vision Lite', price: 29999, image: 'assets/product-vision-lite.png' },
    'nexus': { name: 'Nexus VR Headset', price: 39999, image: 'assets/vr-experience.png' }
  };

  const SEARCH_INDEX = [
    { title: 'Vision Pro', url: 'store.html#vision', keywords: 'vision pro smart glasses ar ai' },
    { title: 'Vision Lite', url: 'store.html#vision', keywords: 'vision lite smart glasses lightweight' },
    { title: 'Vision Display', url: 'store.html#vision', keywords: 'vision display in-lens coming soon' },
    { title: 'Nexus VR Headset', url: 'store.html#nexus', keywords: 'nexus vr headset mixed reality' },
    { title: 'Nexus Accessories', url: 'store.html#nexus', keywords: 'nexus accessories controllers' },
    { title: 'Apps & Services', url: 'store.html#apps', keywords: 'apps services connect studio games' },
    { title: 'About STODICOS', url: 'about.html', keywords: 'about mission values leadership company' },
    { title: 'Support & Help', url: 'support.html', keywords: 'support help contact returns orders' },
    { title: 'Careers', url: 'careers.html', keywords: 'careers jobs hiring work' },
    { title: 'Blog & News', url: 'blog.html', keywords: 'blog news keynote nexus vision' }
  ];


  // === Navbar Scroll Transition ===
  function updateNavbar() {
    if (!navbar) return;

    const hasHero = Boolean(hero);
    const scrollY = window.scrollY;
    const heroHeight = hasHero ? hero.offsetHeight * 0.15 : 0;

    if (hasHero && scrollY <= heroHeight) {
      navbar.classList.remove('navbar--solid');
      navbar.classList.add('navbar--transparent');
    } else {
      navbar.classList.remove('navbar--transparent');
      navbar.classList.add('navbar--solid');
    }

    ticking = false;
  }

  if (navbar) {
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    }, { passive: true });

    updateNavbar();
  }


  // === Scroll Reveal ===
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    revealElements.forEach(el => el.classList.add('revealed'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  }


  // === Hero Parallax Effect ===
  const heroBgVideo = document.getElementById('hero-bg-video');

  if (heroBgVideo && hero && !prefersReducedMotion) {
    window.addEventListener('scroll', () => {
      window.requestAnimationFrame(() => {
        const heroRect = hero.getBoundingClientRect();
        if (heroRect.bottom > 0) {
          heroBgVideo.style.transform = `translateY(${window.scrollY * 0.3}px)`;
        }
      });
    }, { passive: true });
  }


  // === Mobile Menu Toggle ===
  const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  let isMenuOpen = false;

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !mobileNav) return;
    isMenuOpen = open;
    mobileNav.classList.toggle('active', open);
    if (navbar) {
      navbar.classList.toggle('navbar--menu-open', open);
    }
    document.body.style.overflow = open ? 'hidden' : '';
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.children[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : '';
    mobileMenuBtn.children[1].style.opacity = open ? '0' : '';
    mobileMenuBtn.children[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
  }

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => setMobileMenu(!isMenuOpen));
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }


  // === Hero Video Sound Toggle ===
  const soundToggle = document.getElementById('hero-sound-toggle');
  const heroVideo = document.getElementById('hero-bg-video');

  if (soundToggle && heroVideo) {
    const soundOff = soundToggle.querySelector('.sound-off');
    const soundOn = soundToggle.querySelector('.sound-on');

    soundToggle.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      soundOff.style.display = heroVideo.muted ? '' : 'none';
      soundOn.style.display = heroVideo.muted ? 'none' : '';
    });
  }


  // === Toast Notifications ===
  function showToast(message) {
    let toast = document.querySelector('.site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'site-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('site-toast--visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('site-toast--visible'), 2800);
  }


  // === Cart (localStorage) ===
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('stodicos-cart') || '[]');
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem('stodicos-cart', JSON.stringify(cart));
    renderCart();
    updateCartBadge();
  }

  function formatPrice(amount) {
    return `₹${amount.toLocaleString('en-IN')}`;
  }

  function addToCart(productId) {
    const product = PRODUCTS[productId];
    if (!product) return;

    const cart = getCart();
    const existing = cart.find(item => item.id === productId);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveCart(cart);
    showToast(`${product.name} added to cart`);
  }

  function removeFromCart(productId) {
    saveCart(getCart().filter(item => item.id !== productId));
  }

  function updateCartBadge() {
    const count = getCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.textContent = count;
      el.hidden = count === 0;
    });
  }

  function renderCart() {
    const cartBody = document.querySelector('#cart-panel .sidebar-body');
    if (!cartBody) return;

    const cart = getCart();

    if (cart.length === 0) {
      cartBody.innerHTML = `
        <div class="sidebar-empty">
          <svg viewBox="0 0 24 24" class="sidebar-empty-icon"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0020.01 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
          <p>Your cart is empty</p>
          <a href="store.html" class="btn btn-primary">Shop Now</a>
        </div>`;
      return;
    }

    let total = 0;
    const itemsHtml = cart.map(item => {
      const product = PRODUCTS[item.id];
      if (!product) return '';
      const lineTotal = product.price * item.qty;
      total += lineTotal;
      return `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}" class="cart-item-img">
          <div class="cart-item-info">
            <p class="cart-item-name">${product.name}</p>
            <p class="cart-item-price">${formatPrice(product.price)} × ${item.qty}</p>
            <button type="button" class="cart-item-remove" data-remove-cart="${item.id}">Remove</button>
          </div>
        </div>`;
    }).join('');

    cartBody.innerHTML = `
      <div class="cart-items">${itemsHtml}</div>
      <div class="cart-footer">
        <p class="cart-total">Total: <strong>${formatPrice(total)}</strong></p>
        <a href="store.html" class="btn btn-primary cart-checkout">Continue Shopping</a>
        <button type="button" class="btn btn-outline cart-clear" id="cart-clear">Clear Cart</button>
      </div>`;

    cartBody.querySelectorAll('[data-remove-cart]').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.dataset.removeCart));
    });

    const clearBtn = cartBody.querySelector('#cart-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        saveCart([]);
        showToast('Cart cleared');
      });
    }
  }

  document.querySelectorAll('[data-add-cart]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(btn.dataset.addCart);
    });
  });

  renderCart();
  updateCartBadge();


  // === Newsletter Form ===
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterBtn = document.getElementById('newsletter-submit');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterEmail.value.trim();

      if (email && isValidEmail(email)) {
        const subscribers = JSON.parse(localStorage.getItem('stodicos-newsletter') || '[]');
        if (!subscribers.includes(email)) {
          subscribers.push(email);
          localStorage.setItem('stodicos-newsletter', JSON.stringify(subscribers));
        }

        newsletterBtn.textContent = '✓ Subscribed!';
        newsletterBtn.style.borderColor = '#00c853';
        newsletterBtn.style.color = '#00c853';
        newsletterBtn.style.background = 'rgba(0, 200, 83, 0.08)';
        newsletterEmail.value = '';
        showToast('Thanks for subscribing!');

        setTimeout(() => {
          newsletterBtn.textContent = 'Sign up';
          newsletterBtn.style.borderColor = '';
          newsletterBtn.style.color = '';
          newsletterBtn.style.background = '';
        }, 3000);
      }
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }


  // === Notify Me Forms ===
  document.querySelectorAll('[data-notify]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = prompt('Enter your email to get notified when this product launches:');
      if (email && isValidEmail(email.trim())) {
        const waitlist = JSON.parse(localStorage.getItem('stodicos-waitlist') || '[]');
        waitlist.push({ product: btn.dataset.notify, email: email.trim(), date: new Date().toISOString() });
        localStorage.setItem('stodicos-waitlist', JSON.stringify(waitlist));
        showToast("You're on the list! We'll notify you at launch.");
      } else if (email) {
        showToast('Please enter a valid email address.');
      }
    });
  });


  // === Smooth Scroll for Anchor Links ===
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement && navbar) {
        e.preventDefault();
        const navHeight = navbar.offsetHeight;
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });


  // === Dynamic Year in Footer ===
  document.querySelectorAll('.footer-bottom span').forEach(el => {
    if (el.textContent.includes('©')) {
      el.textContent = el.textContent.replace(/\d{4}/, new Date().getFullYear());
    }
  });


  // === Search Overlay ===
  const searchBtn = document.getElementById('nav-search');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  function openSearch() {
    if (searchOverlay) {
      searchOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      setTimeout(() => searchInput && searchInput.focus(), 100);
    }
  }

  function closeSearch() {
    if (searchOverlay) {
      searchOverlay.classList.remove('active');
      document.body.style.overflow = '';
      if (searchInput) searchInput.value = '';
      if (searchResults) searchResults.innerHTML = '';
    }
  }

  function runSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = '';
      return;
    }

    const matches = SEARCH_INDEX.filter(item =>
      item.title.toLowerCase().includes(q) || item.keywords.includes(q)
    );

    if (matches.length === 0) {
      searchResults.innerHTML = '<p class="search-no-results">No results found. Try "Vision", "Nexus", or "Support".</p>';
      return;
    }

    searchResults.innerHTML = matches.map(item =>
      `<a href="${item.url}" class="search-result-link">${item.title}</a>`
    ).join('');
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchOverlay) {
    searchOverlay.addEventListener('click', (e) => {
      if (e.target === searchOverlay) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', () => runSearch(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = searchResults && searchResults.querySelector('a');
        if (first) window.location.href = first.href;
      }
    });
  }


  // === Cart Sidebar ===
  const cartBtn = document.getElementById('nav-cart');
  const cartPanel = document.getElementById('cart-panel');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');

  function openCart() {
    renderCart();
    if (cartPanel && cartOverlay) {
      cartPanel.classList.add('active');
      cartOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeCart() {
    if (cartPanel && cartOverlay) {
      cartPanel.classList.remove('active');
      cartOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);


  // === Account Sidebar ===
  const accountBtn = document.getElementById('nav-account');
  const accountPanel = document.getElementById('account-panel');
  const accountOverlay = document.getElementById('account-overlay');
  const accountClose = document.getElementById('account-close');
  const signInBtn = document.getElementById('btn-signin');

  function openAccount() {
    if (accountPanel && accountOverlay) {
      accountPanel.classList.add('active');
      accountOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      window.location.href = 'index.html#account';
    }
  }

  function closeAccount() {
    if (accountPanel && accountOverlay) {
      accountPanel.classList.remove('active');
      accountOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (accountBtn) accountBtn.addEventListener('click', openAccount);
  if (accountClose) accountClose.addEventListener('click', closeAccount);
  if (accountOverlay) accountOverlay.addEventListener('click', closeAccount);

  if (signInBtn) {
    signInBtn.addEventListener('click', () => {
      showToast('Account sign-in coming soon. Shop as guest for now.');
      closeAccount();
    });
  }

  document.querySelectorAll('[data-create-account]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Account registration coming soon.');
    });
  });


  // === Region Selector ===
  const regionBtn = document.getElementById('nav-globe');
  if (regionBtn) {
    regionBtn.addEventListener('click', () => {
      showToast('Region: India (INR). More regions coming soon.');
    });
  }

  // === Mobile Nav - Extra Items (Region, Cart & Account) ===
  const mobileAccountBtn = document.getElementById('mobile-nav-account');
  const mobileRegionBtn = document.getElementById('mobile-nav-globe');
  const mobileCartBtn = document.getElementById('mobile-nav-cart');

  if (mobileAccountBtn) {
    mobileAccountBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setMobileMenu(false);
      openAccount();
    });
  }

  if (mobileRegionBtn) {
    mobileRegionBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setMobileMenu(false);
      showToast('Region: India (INR). More regions coming soon.');
    });
  }

  if (mobileCartBtn) {
    mobileCartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setMobileMenu(false);
      openCart();
    });
  }

  // Handle redirect hash to open account panel on load
  if (window.location.hash === '#account') {
    history.replaceState("", document.title, window.location.pathname + window.location.search);
    setTimeout(() => {
      openAccount();
    }, 300);
  }


  // === Contact Form (support page) ===
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const messages = JSON.parse(localStorage.getItem('stodicos-contact') || '[]');
      messages.push(Object.fromEntries(formData.entries()));
      localStorage.setItem('stodicos-contact', JSON.stringify(messages));
      contactForm.reset();
      showToast('Message sent! Our team will reply within 24 hours.');
    });
  }


  // === Close panels with Escape ===
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      closeCart();
      closeAccount();
      setMobileMenu(false);
    }
  });

});
