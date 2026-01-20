/**
 * Cart Drawer Module
 * Manages the slide-out cart drawer functionality
 */

class CartDrawer {
  constructor() {
    this.drawer = document.querySelector('.cart-drawer');
    this.triggerButtons = document.querySelectorAll('[data-cart-drawer-toggle]');
    this.overlay = null;
    
    this.init();
  }

  init() {
    if (!this.drawer) return;
    
    this.createOverlay();
    this.bindEvents();
    this.setupCartUpdateListener();
  }

  createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'cart-drawer-overlay';
    this.overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 999;
      display: none;
      opacity: 0;
      transition: opacity 0.3s ease;
      pointer-events: none;
    `;

    this.overlay.addEventListener('click', () => this.close());
    document.body.appendChild(this.overlay);
  }

  bindEvents() {
    // Toggle buttons
    this.triggerButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.open();
      });
    });

    // Close button
    const closeBtn = this.drawer.querySelector('.cart-drawer__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // ESC key to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });
  }

  open() {
    this.drawer.classList.add('open');
    this.overlay.style.display = 'block';
    this.overlay.style.pointerEvents = 'auto';

    setTimeout(() => {
      this.overlay.style.opacity = '1';
    }, 10);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    // Load cart contents
    this.loadCart();
  }

  close() {
    this.drawer.classList.remove('open');
    this.overlay.style.opacity = '0';
    this.overlay.style.pointerEvents = 'none';

    setTimeout(() => {
      this.overlay.style.display = 'none';
      document.body.style.overflow = '';
    }, 300);
  }

  isOpen() {
    return this.drawer.classList.contains('open');
  }

  async loadCart() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      this.renderCart(cart);
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  }

  renderCart(cart) {
    const container = this.drawer.querySelector('.cart-drawer__items') ||
                     this.drawer.querySelector('.cart-items') ||
                     this.createCartContainer();

    if (cart.items.length === 0) {
      container.innerHTML = '<p class="text-center empty-cart-message" style="padding: 2rem; color: var(--color-text-light);">Your cart is empty</p>';
      return;
    }

    container.innerHTML = cart.items.map((item, index) => this.renderCartItem(item, index)).join('');

    // Update cart totals
    this.updateCartTotals(cart);

    // Bind item events
    this.bindCartItemEvents();
  }

  createCartContainer() {
    const container = document.createElement('div');
    container.className = 'cart-drawer__items';
    const header = this.drawer.querySelector('.cart-drawer__header');
    if (header) {
      header.insertAdjacentElement('afterend', container);
    } else {
      this.drawer.appendChild(container);
    }
    return container;
  }

  renderCartItem(item, index = 0) {
    const properties = this.renderItemProperties(item.properties);
    const delay = Math.min(index * 0.08, 0.3);

    return `
      <div class="cart-item" data-variant-id="${item.variant_id}" style="animation: slideInLeft 0.4s cubic-bezier(0.4, 0, 0.2, 1) ${delay}s both;">
        <div class="cart-item__image">
          <img src="${item.image}" alt="${item.title}" loading="lazy" style="border-radius: var(--border-radius-lg);">
        </div>
        <div class="cart-item__details">
          <h4 style="font-size: 1rem; margin-bottom: 0.25rem;">${item.product_title}</h4>
          ${item.variant_title ? `<p style="font-size: 0.875rem; color: var(--color-text-light);">${item.variant_title}</p>` : ''}
          ${properties}
          <div class="cart-item__quantity" style="display: flex; gap: 0.5rem; align-items: center; margin: 0.75rem 0;">
            <button data-cart-decrease="${item.key}" style="padding: 0.25rem 0.5rem; border: 1px solid var(--color-border); border-radius: 4px; cursor: pointer; transition: all 0.2s ease;">-</button>
            <span style="min-width: 2rem; text-align: center;">${item.quantity}</span>
            <button data-cart-increase="${item.key}" style="padding: 0.25rem 0.5rem; border: 1px solid var(--color-border); border-radius: 4px; cursor: pointer; transition: all 0.2s ease;">+</button>
          </div>
          <div class="cart-item__price" style="font-weight: 600; font-size: 1.1rem; color: var(--color-primary); margin-bottom: 0.75rem;">${this.formatMoney(item.line_price)}</div>
          <button data-cart-remove="${item.key}" class="cart-item__remove" style="font-size: 0.875rem; color: var(--color-text-light); background: none; border: none; cursor: pointer; text-decoration: underline; padding: 0; transition: all 0.2s ease;">Remove</button>
        </div>
      </div>
    `;
  }

  renderItemProperties(properties) {
    if (!properties || Object.keys(properties).length === 0) return '';
    
    const filtered = Object.entries(properties)
      .filter(([key]) => !key.startsWith('_')) // Don't show internal properties
      .map(([key, value]) => `<div><strong>${key}:</strong> ${value}</div>`)
      .join('');
    
    return filtered ? `<div class="cart-item__properties">${filtered}</div>` : '';
  }

  updateCartTotals(cart) {
    const totalsContainer = this.drawer.querySelector('.cart-drawer__totals');
    if (!totalsContainer) return;

    totalsContainer.innerHTML = `
      <div class="cart-totals">
        <div class="cart-totals__subtotal">
          <span>Subtotal</span>
          <span>${this.formatMoney(cart.total_price)}</span>
        </div>
        <a href="/checkout" class="btn btn--large" style="width: 100%; margin-top: var(--spacing-md);">
          Checkout
        </a>
      </div>
    `;
  }

  bindCartItemEvents() {
    // Quantity controls
    this.drawer.querySelectorAll('[data-cart-increase]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.cartIncrease;
        await this.updateItemQuantity(key, 1);
      });
    });

    this.drawer.querySelectorAll('[data-cart-decrease]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.cartDecrease;
        const item = this.drawer.querySelector(`[data-variant-id]`);
        const currentQty = parseInt(item.querySelector('.cart-item__quantity span').textContent);
        if (currentQty > 1) {
          await this.updateItemQuantity(key, -1);
        } else {
          await this.removeItem(key);
        }
      });
    });

    // Remove buttons
    this.drawer.querySelectorAll('[data-cart-remove]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.cartRemove;
        await this.removeItem(key);
      });
    });
  }

  async updateItemQuantity(key, change) {
    try {
      // Get current quantity
      const item = this.drawer.querySelector(`[data-cart-increase="${key}"]`)
        .closest('.cart-item');
      const currentQty = parseInt(item.querySelector('.cart-item__quantity span').textContent);
      const newQty = Math.max(1, currentQty + change);

      const response = await fetch('/cart/change.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: key, quantity: newQty })
      });

      if (response.ok) {
        document.dispatchEvent(new CustomEvent('cart:updated'));
        await this.loadCart();
      }
    } catch (error) {
      console.error('Failed to update cart:', error);
      alert('Failed to update cart. Please try again.');
    }
  }

  async removeItem(key) {
    try {
      const response = await fetch('/cart/change.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: key, quantity: 0 })
      });

      if (response.ok) {
        document.dispatchEvent(new CustomEvent('cart:updated'));
        await this.loadCart();
      }
    } catch (error) {
      console.error('Failed to remove item:', error);
      alert('Failed to remove item. Please try again.');
    }
  }

  setupCartUpdateListener() {
    document.addEventListener('cart:updated', () => {
      this.loadCart();
    });
  }

  formatMoney(cents) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(cents / 100);
  }
}

// Initialize cart drawer safely
if (typeof window !== 'undefined') {
  try {
    const initCartDrawer = () => {
      const drawerElement = document.querySelector('.cart-drawer');
      if (drawerElement) {
        new CartDrawer();
      } else {
        console.warn('CartDrawer: .cart-drawer element not found in DOM');
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initCartDrawer);
    } else {
      initCartDrawer();
    }
  } catch (error) {
    console.error('CartDrawer: Initialization error', error);
  }
}
