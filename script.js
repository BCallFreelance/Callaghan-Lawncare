/* ==========================================================
   CALLAGHAN LAWNCARE — script.js
   Four features:
   1. Mobile hamburger menu toggle
   2. Scroll-reveal animation via IntersectionObserver
   3. Quote form submit handler (Formspree + thank-you message)
   4. Gallery lightbox (open, navigate, close)
========================================================== */


/* ----------------------------------------------------------
   1. MOBILE HAMBURGER MENU
   Toggles the .is-open class on the nav links panel and the
   hamburger icon. Pressing Escape or clicking a nav link
   also closes the menu.
---------------------------------------------------------- */
(function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (!hamburger || !navLinks) return;

  function openMenu() {
    navLinks.classList.add('is-open');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    navLinks.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', function () {
    const isOpen = navLinks.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  /* Close menu when any nav link is clicked (smooth-scroll then hide) */
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  /* Close menu on Escape key press */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
}());


/* ----------------------------------------------------------
   2. SCROLL-REVEAL ANIMATION (IntersectionObserver)

   What IntersectionObserver does:
   The browser's IntersectionObserver API watches a list of
   elements and fires a callback whenever any of them enter
   or leave the viewport (or a defined threshold of it).
   It's more performant than listening to the 'scroll' event
   because the browser handles the detection natively —
   no layout thrashing on every scroll tick.

   How we use it here:
   - Every element with a .reveal class starts invisible
     and translated down 32px (set in style.css).
   - The observer watches all .reveal elements.
   - When an element crosses 15% into the viewport
     (threshold: 0.15), we add the .is-visible class which
     transitions the element to full opacity and y=0.
   - We then stop watching (unobserve) that element because
     the animation only needs to run once.
---------------------------------------------------------- */
(function initScrollReveal() {
  /* Check that the browser supports IntersectionObserver
     (all modern browsers do; this guards against very old ones) */
  if (!('IntersectionObserver' in window)) {
    /* Fallback: just make everything visible immediately */
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        /* Stop watching once animated — no need to toggle it off */
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15    /* fire when 15% of the element is visible */
  });

  /* Attach the reveal class and observer to key sections / elements */
  var targets = document.querySelectorAll(
    '.services__intro, .service-card, .work__figure, ' +
    '.about__photo, .about__text, .quote__inner'
  );

  targets.forEach(function (el) {
    el.classList.add('reveal');
    observer.observe(el);
  });

  /* Stagger sibling cards: each card gets a slightly delayed transition
     so they appear one after the other rather than all at once */
  document.querySelectorAll('.service-card, .work__figure').forEach(function (el, i) {
    el.style.transitionDelay = (i % 3) * 0.1 + 's';
  });
}());


/* ----------------------------------------------------------
   3. QUOTE FORM — FORMSPREE + THANK-YOU MESSAGE
   We intercept the default form submission, post the data
   to Formspree via the Fetch API, then show the thank-you
   paragraph instead of navigating away.
---------------------------------------------------------- */
(function initQuoteForm() {
  var form     = document.getElementById('quoteForm');
  var thankYou = document.getElementById('thankYou');

  if (!form || !thankYou) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault(); /* stop the browser navigating away */

    var data = new FormData(form);

    fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    })
    .then(function (response) {
      if (response.ok) {
        /* Success: hide the form fields, show the thank-you message */
        form.querySelectorAll('.form-field, .btn--submit').forEach(function (el) {
          el.style.display = 'none';
        });
        thankYou.hidden = false;
      } else {
        /* Formspree returned an error — let the form submit normally */
        alert('Something went wrong. Please try again or call Ben directly on 07361701609.');
      }
    })
    .catch(function () {
      /* Network error — fall back to a direct call prompt */
      alert('Could not send your message. Please call Ben on 07361701609.');
    });
  });
}());


/* ----------------------------------------------------------
   4. GALLERY LIGHTBOX

   How "click outside to close" works:
   The <img> is a direct child of the .lightbox flex overlay.
   When the user clicks the dark backdrop, the event's target
   IS the .lightbox div. When they click the image, the target
   is the <img> element. Checking e.target === lightbox is
   therefore a precise test with no extra wrappers needed.

   Arrow and close buttons use e.stopPropagation() so their
   clicks never bubble up to the overlay's click handler.

   Navigation wraps around: going left from the first image
   loops to the last, and vice versa, via modulo arithmetic.
---------------------------------------------------------- */
(function initLightbox() {
  var lightbox    = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var prevBtn     = document.getElementById('lightboxPrev');
  var nextBtn     = document.getElementById('lightboxNext');
  var closeBtn    = document.getElementById('lightboxClose');

  if (!lightbox || !lightboxImg) return;

  /* Collect all gallery thumbnails in DOM order */
  var images = Array.from(document.querySelectorAll('.work__img'));
  var currentIndex = 0;

  /* Update the lightbox image; wraps around at both ends */
  function showImage(index) {
    currentIndex = (index + images.length) % images.length;
    lightboxImg.src = images[currentIndex].src;
    lightboxImg.alt = images[currentIndex].alt;
  }

  function openLightbox(index) {
    showImage(index);
    lightbox.classList.add('is-open');
    /* Prevent the page scrolling behind the overlay while it is open */
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    /* Restore page scrolling */
    document.body.style.overflow = '';
    /* Clear src so the previous image does not flash on the next open */
    lightboxImg.src = '';
  }

  /* Clicking any gallery thumbnail opens the lightbox at that image */
  images.forEach(function (img, i) {
    img.addEventListener('click', function () {
      openLightbox(i);
    });
  });

  /*
    Overlay click: only close when the click lands directly on the dark
    backdrop (.lightbox itself), not on any child element.
    This is what allows clicking the image without closing the lightbox.
  */
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  /* Arrow navigation — stopPropagation prevents the overlay handler firing */
  prevBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    showImage(currentIndex - 1);
  });

  nextBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    showImage(currentIndex + 1);
  });

  closeBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    closeLightbox();
  });

  /* Keyboard: Escape closes, arrow keys navigate */
  document.addEventListener('keydown', function (e) {
    /* Guard: do nothing if the lightbox is not currently open */
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape')     { closeLightbox(); }
    if (e.key === 'ArrowLeft')  { showImage(currentIndex - 1); }
    if (e.key === 'ArrowRight') { showImage(currentIndex + 1); }
  });
}());
