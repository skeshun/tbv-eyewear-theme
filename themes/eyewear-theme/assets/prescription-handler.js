/**
 * Prescription Handler Module
 * Manages prescription input, file uploads, and data storage
 * Integrates with Shopify line item properties
 */

class PrescriptionHandler {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    if (!this.container) return;
    
    this.prescriptionData = {};
    this.uploadedFile = null;
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.setupFileUpload();
  }

  bindEvents() {
    // Form inputs
    const inputs = this.container.querySelectorAll('input[type="text"], input[type="number"], select');
    inputs.forEach(input => {
      input.addEventListener('change', (e) => {
        this.updatePrescriptionData();
      });
      
      input.addEventListener('input', (e) => {
        // Debounce validation
        clearTimeout(this.validationTimeout);
        this.validationTimeout = setTimeout(() => {
          this.validatePrescriptionField(e.target);
        }, 300);
      });
    });

    // File upload
    const fileInput = this.container.querySelector('input[type="file"]');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        this.handleFileUpload(e.target.files[0]);
      });
    }

    // Listen for prescription requirement events
    document.addEventListener('lens-prescription-required', (e) => {
      this.handlePrescriptionRequired(e.detail);
    });
  }

  setupFileUpload() {
    const fileInput = this.container.querySelector('input[type="file"][name*="prescription"]');
    if (!fileInput) return;

    // Store original accept attribute if present
    const acceptTypes = fileInput.accept || 'image/*,.pdf';
    
    // Add visual feedback
    const uploadArea = fileInput.closest('.file-upload-area') || this.createUploadArea(fileInput);
    
    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        this.updateUploadDisplay(uploadArea, fileInput.files[0]);
      }
    });
  }

  createUploadArea(fileInput) {
    const wrapper = document.createElement('div');
    wrapper.className = 'file-upload-area';

    wrapper.innerHTML = `
      <div style="animation: fadeInUp 0.4s ease-out;">
        <svg style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--color-primary); opacity: 0.8;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"></path>
        </svg>
        <p style="font-weight: 600; color: var(--color-text); margin-bottom: 0.5rem;">Click to upload or drag and drop</p>
        <p style="font-size: 0.875rem; color: var(--color-text-light);">
          JPG, PNG, PDF (Max 10MB)
        </p>
      </div>
    `;

    fileInput.parentNode.insertBefore(wrapper, fileInput);
    wrapper.appendChild(fileInput);
    fileInput.style.display = 'none';

    wrapper.addEventListener('click', () => fileInput.click());

    wrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.add('dragover');
      wrapper.style.animation = 'pulse 0.6s ease-in-out infinite';
    });

    wrapper.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.remove('dragover');
      wrapper.style.animation = '';
    });

    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.remove('dragover');
      wrapper.style.animation = '';
      if (e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    return wrapper;
  }

  async handleFileUpload(file) {
    if (!file) return;

    // Validate file
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    
    if (file.size > maxSize) {
      alert('File size must be less than 10MB');
      return;
    }
    
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a JPG, PNG, or PDF file');
      return;
    }

    try {
      // For production, you would upload to Shopify Files API or a CDN
      // For now, we'll store file metadata in line item properties
      this.uploadedFile = {
        name: file.name,
        size: file.size,
        type: file.type,
        // In production, this would be the uploaded file URL
        // For now, we'll indicate file was uploaded and customer should attach later
        uploaded: false
      };

      // Store in prescription data
      this.prescriptionData['_Prescription File'] = file.name;
      this.prescriptionData['_Prescription File Size'] = `${(file.size / 1024).toFixed(2)} KB`;
      
      // Update display
      const uploadArea = this.container.querySelector('.file-upload-area');
      if (uploadArea) {
        this.updateUploadDisplay(uploadArea, file);
      }

      // Emit event
      this.emitPrescriptionUpdate();
      
    } catch (error) {
      console.error('File upload error:', error);
      alert('Failed to process file. Please try again.');
    }
  }

  updateUploadDisplay(uploadArea, file) {
    uploadArea.innerHTML = `
      <p style="color: var(--color-primary); font-weight: 500;">✓ ${file.name}</p>
      <p style="font-size: 0.875rem; color: var(--color-text-light); margin-top: var(--spacing-xs);">
        ${(file.size / 1024).toFixed(2)} KB
      </p>
    `;
  }

  updatePrescriptionData() {
    const formData = new FormData(this.container.querySelector('form') || this.container);
    const data = {};
    
    // Extract prescription fields
    for (const [key, value] of formData.entries()) {
      if (key.includes('prescription') || key.includes('rx')) {
        if (value && value.trim()) {
          // Clean up key name for line item property
          const cleanKey = key.replace(/^prescription[_-]?|^rx[_-]?/i, '');
          data[`_Prescription ${this.capitalizeFirst(cleanKey)}`] = value.trim();
        }
      }
    }

    this.prescriptionData = { ...this.prescriptionData, ...data };
    this.emitPrescriptionUpdate();
  }

  validatePrescriptionField(field) {
    const value = field.value.trim();
    const fieldType = field.type || field.tagName.toLowerCase();
    
    // Remove previous error styling
    field.style.borderColor = '';
    
    if (!value && field.hasAttribute('required')) {
      field.style.borderColor = '#e74c3c';
      return false;
    }

    // Validate numeric fields (SPH, CYL, ADD, etc.)
    if (fieldType === 'number' && value) {
      const num = parseFloat(value);
      if (isNaN(num)) {
        field.style.borderColor = '#e74c3c';
        return false;
      }
    }

    return true;
  }

  handlePrescriptionRequired(detail) {
    // Show prescription section if hidden
    const prescriptionSection = this.container.closest('.prescription-section') || 
                                document.querySelector('.prescription-section');
    
    if (prescriptionSection) {
      prescriptionSection.style.display = 'block';
      prescriptionSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      // Highlight prescription section
      prescriptionSection.style.borderColor = 'var(--color-primary)';
      setTimeout(() => {
        prescriptionSection.style.borderColor = '';
      }, 2000);
    }
  }

  getPrescriptionData() {
    return this.prescriptionData;
  }

  emitPrescriptionUpdate() {
    // Emit event for product configurator
    const event = new CustomEvent('prescription:updated', {
      detail: this.prescriptionData
    });
    document.dispatchEvent(event);
  }

  capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).replace(/[_-]/g, ' ');
  }

  // Validate complete prescription (called before checkout)
  validateCompletePrescription() {
    const requiredFields = this.container.querySelectorAll('[data-rx-required]');
    const missingFields = [];
    
    requiredFields.forEach(field => {
      if (!field.value || !field.value.trim()) {
        missingFields.push(field.getAttribute('data-rx-required') || field.name);
      }
    });

    if (missingFields.length > 0) {
      return {
        valid: false,
        message: `Please complete all required prescription fields: ${missingFields.join(', ')}`
      };
    }

    return { valid: true };
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PrescriptionHandler;
}

// Make available globally for inline scripts
if (typeof window !== 'undefined') {
  window.PrescriptionHandler = PrescriptionHandler;
}
