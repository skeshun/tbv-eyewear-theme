/**
 * Product Configurator Module
 * Handles eyewear product configuration (frames, lenses, prescription)
 * ES6 module for Shopify Online Store 2.0 theme
 */

class ProductConfigurator {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    if (!this.container) return;
    
    this.purchaseFlow = 'frames-only'; // 'frames-only', 'lenses-only', 'complete'
    this.selectedFrame = null;
    this.selectedLens = null;
    this.prescriptionData = null;
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.updateUI();
  }

  bindEvents() {
    // Purchase flow selection
    const flowOptions = this.container.querySelectorAll('.flow-option');
    flowOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        this.setPurchaseFlow(e.currentTarget.dataset.flow);
      });
    });

    // Frame selection (if applicable)
    const frameSelectors = this.container.querySelectorAll('[data-frame-variant]');
    frameSelectors.forEach(selector => {
      selector.addEventListener('change', (e) => {
        this.selectedFrame = e.target.value;
        this.updateUI();
      });
    });

    // Lens selection
    const lensSelectors = this.container.querySelectorAll('[data-lens-type]');
    lensSelectors.forEach(selector => {
      selector.addEventListener('change', (e) => {
        this.selectedLens = {
          type: e.target.dataset.lensType,
          requiresPrescription: e.target.dataset.requiresPrescription === 'true'
        };
        this.updateUI();
        this.validatePrescriptionRequirement();
      });
    });

    // Add to cart
    const addToCartBtn = this.container.querySelector('[data-add-to-cart]');
    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', () => this.handleAddToCart());
    }
  }

  setPurchaseFlow(flow) {
    this.purchaseFlow = flow;
    
    // Update active state
    this.container.querySelectorAll('.flow-option').forEach(opt => {
      opt.classList.remove('active');
      if (opt.dataset.flow === flow) {
        opt.classList.add('active');
      }
    });

    this.updateUI();
  }

  updateUI() {
    // Show/hide sections based on purchase flow with smooth animations
    const lensSection = this.container.querySelector('.lens-selector');
    const prescriptionSection = this.container.querySelector('.prescription-section');

    if (this.purchaseFlow === 'frames-only') {
      this.fadeOutElement(lensSection);
      this.fadeOutElement(prescriptionSection);
    } else if (this.purchaseFlow === 'lenses-only') {
      this.fadeInElement(lensSection);
      this.fadeInElement(prescriptionSection);
    } else if (this.purchaseFlow === 'complete') {
      this.fadeInElement(lensSection);
      this.fadeInElement(prescriptionSection);
    }
  }

  fadeOutElement(element) {
    if (!element) return;
    element.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => {
      element.style.display = 'none';
      element.style.animation = '';
    }, 300);
  }

  fadeInElement(element) {
    if (!element) return;
    if (element.style.display === 'none' || !element.style.display) {
      element.style.display = 'block';
      element.style.animation = 'fadeInUp 0.4s ease forwards';
      setTimeout(() => {
        element.style.animation = '';
      }, 400);
    }
  }

  validatePrescriptionRequirement() {
    // Check if selected lens requires prescription
    if (this.selectedLens && this.selectedLens.requiresPrescription) {
      // Validation will be handled by validation.js module
      // This method triggers the check
      const event = new CustomEvent('lens-prescription-required', {
        detail: { lensType: this.selectedLens.type }
      });
      document.dispatchEvent(event);
    }
  }

  getCartProperties() {
    const properties = {};
    
    // Add purchase flow
    properties['_Purchase Flow'] = this.purchaseFlow;
    
    // Add lens selection if applicable
    if (this.selectedLens && (this.purchaseFlow === 'lenses-only' || this.purchaseFlow === 'complete')) {
      properties['_Lens Type'] = this.selectedLens.type;
    }
    
    // Add prescription data if available (handled by prescription-handler.js)
    if (this.prescriptionData) {
      Object.assign(properties, this.prescriptionData);
    }
    
    return properties;
  }

  async handleAddToCart() {
    const addToCartBtn = this.container.querySelector('[data-add-to-cart]');
    if (!addToCartBtn) return;
    
    // Disable button during request
    addToCartBtn.disabled = true;
    addToCartBtn.textContent = 'Adding...';

    try {
      // Get product variant ID
      const variantId = this.getSelectedVariantId();
      if (!variantId) {
        throw new Error('Please select a variant');
      }

      // Get cart properties
      const properties = this.getCartProperties();
      
      // Get quantity
      const quantityInput = this.container.querySelector('[name="quantity"]');
      const quantity = quantityInput ? parseInt(quantityInput.value) : 1;

      // Add to cart via Shopify Cart API
      const response = await fetch('/cart/add.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: variantId,
          quantity: quantity,
          properties: properties
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Failed to add to cart');
      }

      // Emit event for cart update
      document.dispatchEvent(new CustomEvent('cart:updated'));
      
      // Show success message
      this.showCartSuccess();
      
    } catch (error) {
      console.error('Add to cart error:', error);
      alert('Failed to add item to cart: ' + error.message);
    } finally {
      addToCartBtn.disabled = false;
      addToCartBtn.textContent = 'Add to Cart';
    }
  }

  getSelectedVariantId() {
    // Get variant based on purchase flow
    if (this.purchaseFlow === 'frames-only') {
      const frameSelector = this.container.querySelector('[data-frame-variant]:checked, select[name="id"]');
      return frameSelector ? frameSelector.value : null;
    } else if (this.purchaseFlow === 'lenses-only') {
      const lensSelector = this.container.querySelector('[data-lens-variant]:checked, select[name="id"]');
      return lensSelector ? lensSelector.value : null;
    } else if (this.purchaseFlow === 'complete') {
      // For complete, we need both frame and lens
      // This might require a bundle variant or multiple line items
      // For now, assume frame variant is primary
      const frameSelector = this.container.querySelector('[data-frame-variant]:checked, select[name="id"]');
      return frameSelector ? frameSelector.value : null;
    }
    
    // Fallback to standard variant selector
    const variantSelector = this.container.querySelector('select[name="id"]');
    return variantSelector ? variantSelector.value : null;
  }

  showCartSuccess() {
    // Create or show success notification with smooth animation
    const notification = document.createElement('div');
    notification.className = 'cart-success-notification';
    notification.textContent = '✓ Added to cart!';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
      color: white;
      padding: 1rem 2rem;
      border-radius: var(--border-radius-lg);
      box-shadow: var(--shadow-xl);
      z-index: 10000;
      animation: slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      font-weight: 600;
      letter-spacing: 0.5px;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease forwards';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Method to set prescription data from prescription handler
  setPrescriptionData(data) {
    this.prescriptionData = data;
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProductConfigurator;
}

// Make available globally for inline scripts
if (typeof window !== 'undefined') {
  window.ProductConfigurator = ProductConfigurator;
}
