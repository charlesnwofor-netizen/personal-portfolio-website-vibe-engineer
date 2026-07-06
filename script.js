/* ============================================= */
/* PORTFOLIO WEBSITE - SCRIPT.JS                */
/* ============================================= */
/* Author: Charles Chinedu Nwofor               */
/* Description: Vanilla JS for portfolio interactivity */
/* ============================================= */

(function() {
  'use strict';

  /* =========================================== */
  /* DOM ELEMENT REFERENCES                       */
  /* =========================================== */
  const header = document.querySelector('.site-header');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const contactForm = document.getElementById('contact-form');
  const footerYear = document.getElementById('footer-year');

  /* =========================================== */
  /* NAVIGATION: Sticky Header Shadow             */
  /* =========================================== */
  /**
   * Toggles the 'scrolled' class on the header
   * when the user scrolls past 10 pixels.
   * This adds a subtle shadow and border for
   * visual depth when the navbar is sticky.
   */
  function handleScrollHeader() {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  /* =========================================== */
  /* NAVIGATION: Mobile Hamburger Toggle          */
  /* =========================================== */
  /**
   * Toggles the mobile navigation menu open/closed.
   * Updates ARIA attributes for accessibility.
   * Prevents body scroll when menu is open.
   */
  function toggleMobileMenu() {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';

    hamburger.setAttribute('aria-expanded', !isExpanded);
    mobileMenu.classList.toggle('open');
    mobileMenu.setAttribute('aria-hidden', isExpanded);

    // Prevent body scroll when menu is open
    document.body.style.overflow = isExpanded ? '' : 'hidden';

    // Focus management: focus first link when opening
    if (!isExpanded) {
      const firstLink = mobileMenu.querySelector('.mobile-nav-link');
      if (firstLink) {
        setTimeout(() => firstLink.focus(), 100);
      }
    }
  }

  /* =========================================== */
  /* NAVIGATION: Close Mobile Menu                */
  /* =========================================== */
  /**
   * Closes the mobile menu and resets ARIA states.
   * Called when a nav link is clicked or Escape is pressed.
   */
  function closeMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    hamburger.focus();
  }

  /* =========================================== */
  /* NAVIGATION: Smooth Scroll to Section           */
  /* =========================================== */
  /**
   * Smoothly scrolls to the target section.
   * Accounts for the fixed navbar height.
   * @param {string} targetId - The ID of the target section
   */
  function smoothScrollTo(targetId) {
    const targetSection = document.querySelector(targetId);
    if (!targetSection) return;

    const navHeight = header.offsetHeight;
    const targetPosition = targetSection.getBoundingClientRect().top + window.scrollY - navHeight - 16;

    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }

  /* =========================================== */
  /* NAVIGATION: Active Section Highlighting      */
  /* =========================================== */
  /**
   * Highlights the active navigation link based on
   * the current scroll position. Uses Intersection
   * Observer for performance on modern browsers,
   * with a scroll-based fallback.
   */
  function highlightActiveNav() {
    const scrollPos = window.scrollY + header.offsetHeight + 100;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        // Remove active from all links
        navLinks.forEach((link) => {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        });
        mobileNavLinks.forEach((link) => {
          link.classList.remove('active');
        });

        // Add active to current section links
        const activeDesktopLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
        const activeMobileLink = document.querySelector(`.mobile-nav-link[href="#${sectionId}"]`);

        if (activeDesktopLink) {
          activeDesktopLink.classList.add('active');
          activeDesktopLink.setAttribute('aria-current', 'page');
        }
        if (activeMobileLink) {
          activeMobileLink.classList.add('active');
        }
      }
    });
  }

  /* =========================================== */
  /* NAVIGATION: Intersection Observer Setup      */
  /* =========================================== */
  /**
   * Sets up an Intersection Observer to track
   * which section is currently in view.
   * More performant than scroll event listeners.
   */
  function setupIntersectionObserver() {
    const observerOptions = {
      root: null,
      rootMargin: `-${header.offsetHeight}px 0px -60% 0px`,
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.getAttribute('id');

          // Update desktop nav
          navLinks.forEach((link) => {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
              link.setAttribute('aria-current', 'page');
            }
          });

          // Update mobile nav
          mobileNavLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach((section) => observer.observe(section));
  }

  /* =========================================== */
  /* CONTACT FORM: Validation & Submission          */
  /* =========================================== */
  /**
   * Validates a single form field and displays
   * appropriate error messages.
   * @param {HTMLInputElement|HTMLTextAreaElement} field - The form field
   * @returns {boolean} Whether the field is valid
   */
  function validateField(field) {
    const errorElement = document.getElementById(`${field.id.replace('contact-', '')}-error`);
    let errorMessage = '';

    // Check validity using built-in HTML5 validation
    if (field.validity.valueMissing) {
      errorMessage = 'This field is required.';
    } else if (field.validity.typeMismatch && field.type === 'email') {
      errorMessage = 'Please enter a valid email address.';
    } else if (field.validity.tooShort) {
      errorMessage = `Please enter at least ${field.minLength} characters.`;
    }

    // Display or clear error
    if (errorElement) {
      errorElement.textContent = errorMessage;
    }

    // Toggle visual invalid state
    if (errorMessage) {
      field.setAttribute('aria-invalid', 'true');
      return false;
    } else {
      field.removeAttribute('aria-invalid');
      return true;
    }
  }

  /**
   * Handles contact form submission.
   * Validates all fields and shows success message.
   * @param {Event} event - The form submit event
   */
  function handleFormSubmit(event) {
    event.preventDefault();

    const formFields = contactForm.querySelectorAll('input, textarea');
    let isValid = true;

    // Validate all fields
    formFields.forEach((field) => {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    if (isValid) {
      // Show success message
      const successMessage = document.getElementById('form-success');
      successMessage.hidden = false;

      // Reset form
      contactForm.reset();

      // Clear any remaining error messages
      document.querySelectorAll('.form-error').forEach((el) => {
        el.textContent = '';
      });

      // Hide success message after 5 seconds
      setTimeout(() => {
        successMessage.hidden = true;
      }, 5000);

      // Scroll to success message for visibility
      successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      // Focus the first invalid field
      const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.focus();
      }
    }
  }

  /* =========================================== */
  /* CONTACT FORM: Real-time Validation             */
  /* =========================================== */
  /**
   * Adds real-time validation on blur events
   * for better UX without being intrusive.
   */
  function setupFormValidation() {
    const formFields = contactForm.querySelectorAll('input, textarea');

    formFields.forEach((field) => {
      // Validate on blur (when user leaves the field)
      field.addEventListener('blur', () => {
        if (field.value.trim() !== '') {
          validateField(field);
        }
      });

      // Clear error on input
      field.addEventListener('input', () => {
        const errorElement = document.getElementById(`${field.id.replace('contact-', '')}-error`);
        if (errorElement) {
          errorElement.textContent = '';
        }
        field.removeAttribute('aria-invalid');
      });
    });
  }

  /* =========================================== */
  /* UTILITY: Update Footer Year                    */
  /* =========================================== */
  /**
   * Updates the copyright year dynamically.
   */
  function updateFooterYear() {
    if (footerYear) {
      footerYear.textContent = new Date().getFullYear();
    }
  }

  /* =========================================== */
  /* UTILITY: Debounce Function                     */
  /* =========================================== */
  /**
   * Debounces a function to improve performance
   * on scroll/resize events.
   * @param {Function} func - The function to debounce
   * @param {number} wait - The debounce delay in ms
   * @returns {Function} The debounced function
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /* =========================================== */
  /* EVENT LISTENERS SETUP                          */
  /* =========================================== */

  /**
   * Initializes all event listeners for the application.
   */
  function initEventListeners() {
    // Scroll events - debounced for performance
    window.addEventListener('scroll', debounce(() => {
      handleScrollHeader();
      highlightActiveNav();
    }, 10));

    // Hamburger menu toggle
    if (hamburger) {
      hamburger.addEventListener('click', toggleMobileMenu);
    }

    // Mobile nav link clicks - close menu and smooth scroll
    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        closeMobileMenu();
        smoothScrollTo(targetId);
      });
    });

    // Desktop nav link clicks - smooth scroll
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        smoothScrollTo(targetId);
      });
    });

    // Keyboard: Close mobile menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMobileMenu();
      }
    });

    // Click outside mobile menu to close
    document.addEventListener('click', (e) => {
      if (
        mobileMenu.classList.contains('open') &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMobileMenu();
      }
    });

    // Contact form submission
    if (contactForm) {
      contactForm.addEventListener('submit', handleFormSubmit);
      setupFormValidation();
    }
  }

  /* =========================================== */
  /* INITIALIZATION                                 */
  /* =========================================== */

  /**
   * Main initialization function.
   * Called when DOM is fully loaded.
   */
  function init() {
    // Set initial header state
    handleScrollHeader();

    // Set up intersection observer for active nav
    if ('IntersectionObserver' in window) {
      setupIntersectionObserver();
    }

    // Update footer year
    updateFooterYear();

    // Bind all event listeners
    initEventListeners();

    // Log initialization (development only)
    console.log('%c Portfolio Website Initialized ', 
      'background: #4f46e5; color: #fff; padding: 4px 8px; border-radius: 4px;');
  }

  // Run initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
