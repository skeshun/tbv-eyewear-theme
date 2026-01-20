/**
 * Smooth Scroll Animations
 * Adds scroll-reveal animations and smooth interactions
 * Shopify Online Store 2.0 compatible
 */

document.addEventListener('DOMContentLoaded', function() {
  try {
    // Scroll reveal animation using Intersection Observer
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('scroll-reveal-visible');
        }
      });
    }, observerOptions);

    // Observe all elements with scroll-reveal class
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if (revealElements.length > 0) {
      revealElements.forEach(el => {
        observer.observe(el);
      });
    }

    // Add hover scale effect to product cards
    const productCards = document.querySelectorAll('[data-product-card]');
    if (productCards.length > 0) {
      productCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
          this.style.transform = 'translateY(-8px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
          this.style.transform = 'translateY(0) scale(1)';
        });
      });
    }

    // Smooth scroll for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    if (anchorLinks.length > 0) {
      anchorLinks.forEach(anchor => {
        anchor.addEventListener('click', function(e) {
          const href = this.getAttribute('href');
          if (href && href !== '#' && href !== '#!' && typeof href === 'string') {
            try {
              e.preventDefault();
              const target = document.querySelector(href);
              if (target) {
                target.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }
            } catch (error) {
              console.warn('Smooth scroll error for href:', href, error);
            }
          }
        });
      });
    }
  } catch (error) {
    console.error('Animations module initialization error:', error);
  }
});
