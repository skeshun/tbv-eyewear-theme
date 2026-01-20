/**
 * Validation Module
 * Handles form validation for prescription and product configuration
 * Ensures checkout is never blocked for non-prescription items
 */

class ValidationModule {
  constructor() {
    this.errors = [];
    this.init();
  }

  init() {
    // Listen for add to cart attempts
    document.addEventListener('cart:before-add', (e) => {
      const isValid = this.validateBeforeAddToCart(e.detail);
      if (!isValid.valid) {
        e.preventDefault();
        e.detail.cancel = true;
        this.showValidationErrors(isValid.errors);
      }
    });
  }

  /**
   * Validate before adding to cart
   * Critical: Non-prescription items should NEVER be blocked
   */
  validateBeforeAddToCart(cartData) {
    this.errors = [];
    
    const { purchaseFlow, lensType, requiresPrescription, prescriptionData } = cartData;

    // Validation Rule 1: Prescription is ONLY required for prescription lenses
    if (requiresPrescription === true || requiresPrescription === 'true') {
      if (!prescriptionData || Object.keys(prescriptionData).length === 0) {
        // Check if prescription file was uploaded
        const hasFile = prescriptionData && prescriptionData['_Prescription File'];
        const hasFormData = prescriptionData && Object.keys(prescriptionData).some(key => 
          key.startsWith('_Prescription') && !key.includes('File')
        );

        if (!hasFile && !hasFormData) {
          // Warning, not error - allow checkout with note
          console.warn('Prescription lens selected but no prescription data provided');
          // Show optional message to user, but don't block
        }
      }
    }

    // Validation Rule 2: Non-prescription items must NEVER be blocked
    if (!requiresPrescription || requiresPrescription === false || requiresPrescription === 'false') {
      // Always allow non-prescription checkout
      return { valid: true };
    }

    // Validation Rule 3: Frames-only purchases don't need prescription
    if (purchaseFlow === 'frames-only') {
      return { valid: true };
    }

    // Validation Rule 4: If prescription is required, check minimum fields
    if (requiresPrescription && purchaseFlow !== 'frames-only') {
      // Only validate if prescription was started (some fields filled)
      if (prescriptionData && Object.keys(prescriptionData).length > 0) {
        const requiredFields = ['SPH', 'CYL', 'AXIS']; // Adjust based on your needs
        const hasMinimumData = requiredFields.some(field => 
          Object.keys(prescriptionData).some(key => key.includes(field))
        );

        if (!hasMinimumData) {
          // Still don't block - just warn
          this.showOptionalPrescriptionNote();
        }
      }
    }

    return { valid: true, errors: this.errors };
  }

  /**
   * Show optional prescription note (doesn't block checkout)
   */
  showOptionalPrescriptionNote() {
    const noteElement = document.querySelector('.prescription-optional-note');
    if (noteElement) {
      noteElement.style.display = 'block';
      noteElement.style.animation = 'fadeIn 0.3s ease';
    }
  }

  /**
   * Show validation errors (only for critical issues)
   */
  showValidationErrors(errors) {
    if (errors.length === 0) return;

    const errorContainer = document.querySelector('.validation-errors') || this.createErrorContainer();
    
    errorContainer.innerHTML = errors.map(error => 
      `<div class="validation-error">${error}</div>`
    ).join('');

    errorContainer.style.display = 'block';
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Auto-hide after 5 seconds
    setTimeout(() => {
      errorContainer.style.display = 'none';
    }, 5000);
  }

  createErrorContainer() {
    const container = document.createElement('div');
    container.className = 'validation-errors';
    container.style.cssText = `
      padding: var(--spacing-sm);
      margin: var(--spacing-md) 0;
      background-color: #fee;
      border: 1px solid #e74c3c;
      border-radius: var(--border-radius);
      color: #c0392b;
    `;
    
    const configurator = document.querySelector('.product-configurator');
    if (configurator) {
      configurator.insertBefore(container, configurator.firstChild);
    } else {
      document.body.appendChild(container);
    }
    
    return container;
  }

  /**
   * Validate prescription form fields (real-time)
   */
  validatePrescriptionField(field) {
    const value = field.value.trim();
    const isRequired = field.hasAttribute('required') || field.hasAttribute('data-rx-required');
    
    // Clear previous error state
    field.classList.remove('error');
    const errorMsg = field.parentNode.querySelector('.field-error');
    if (errorMsg) errorMsg.remove();

    // Required field validation
    if (isRequired && !value) {
      this.setFieldError(field, 'This field is required');
      return false;
    }

    // Number field validation
    if (field.type === 'number' && value) {
      const num = parseFloat(value);
      if (isNaN(num)) {
        this.setFieldError(field, 'Please enter a valid number');
        return false;
      }
    }

    // Email validation
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        this.setFieldError(field, 'Please enter a valid email address');
        return false;
      }
    }

    return true;
  }

  setFieldError(field, message) {
    field.classList.add('error');
    field.style.borderColor = '#e74c3c';
    
    const errorMsg = document.createElement('span');
    errorMsg.className = 'field-error';
    errorMsg.textContent = message;
    errorMsg.style.cssText = `
      display: block;
      color: #e74c3c;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    `;
    
    field.parentNode.appendChild(errorMsg);
  }

  /**
   * Clear all validation errors
   */
  clearErrors() {
    this.errors = [];
    const errorContainer = document.querySelector('.validation-errors');
    if (errorContainer) {
      errorContainer.style.display = 'none';
    }

    // Clear field errors
    document.querySelectorAll('.error').forEach(field => {
      field.classList.remove('error');
      field.style.borderColor = '';
      const errorMsg = field.parentNode.querySelector('.field-error');
      if (errorMsg) errorMsg.remove();
    });
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ValidationModule;
}

// Initialize validation module
if (typeof window !== 'undefined') {
  window.ValidationModule = ValidationModule;
}
