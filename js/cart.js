// Cart functionality
class Cart {
  constructor() {
    this.items = this.loadFromStorage();
    this.init();
  }

  init() {
    this.updateCartIcon();
    this.bindEvents();
  }

  bindEvents() {
    // Add to cart buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('.add-to-cart, .add-to-cart *')) {
        const button = e.target.closest('.add-to-cart');
        if (button) {
          e.preventDefault();
          this.addItem(button.dataset);
        }
      }
    });

    // Cart icon click
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
      cartIcon.addEventListener('click', () => this.toggleCart());
    }

    // Remove item buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('.remove-item, .remove-item *')) {
        const button = e.target.closest('.remove-item');
        if (button) {
          this.removeItem(button.dataset.id);
        }
      }
    });

    // Clear cart button
    document.addEventListener('click', (e) => {
      if (e.target.matches('.clear-cart')) {
        this.clearCart();
      }
    });
  }

  addItem(itemData) {
    const item = {
      id: itemData.id,
      name: itemData.name,
      price: parseFloat(itemData.price),
      image: itemData.image,
      brand: itemData.brand,
      category: itemData.category
    };

    const existingItem = this.items.find(i => i.id === item.id);
    if (existingItem) {
      existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
      item.quantity = 1;
      this.items.push(item);
    }

    this.saveToStorage();
    this.updateCartIcon();
    this.showAddedNotification(item.name);
  }

  removeItem(itemId) {
    this.items = this.items.filter(item => item.id !== itemId);
    this.saveToStorage();
    this.updateCartIcon();
    this.updateCartDisplay();
  }

  clearCart() {
    this.items = [];
    this.saveToStorage();
    this.updateCartIcon();
    this.updateCartDisplay();
  }

  updateQuantity(itemId, quantity) {
    const item = this.items.find(i => i.id === itemId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(itemId);
      } else {
        item.quantity = quantity;
        this.saveToStorage();
        this.updateCartIcon();
        this.updateCartDisplay();
      }
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getItemCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem('cardion_cart');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading cart from storage:', error);
      return [];
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('cardion_cart', JSON.stringify(this.items));
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  }

  updateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    const cartCount = document.querySelector('.cart-count');
    
    if (cartIcon && cartCount) {
      const count = this.getItemCount();
      cartCount.textContent = count;
      cartCount.style.display = count > 0 ? 'block' : 'none';
    }
  }

  toggleCart() {
    const cartModal = document.querySelector('.cart-modal');
    if (cartModal) {
      cartModal.classList.toggle('active');
      this.updateCartDisplay();
    }
  }

  updateCartDisplay() {
    const cartItems = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total');
    const emptyMessage = document.querySelector('.cart-empty');
    const cartFooter = document.querySelector('.cart-footer');

    if (!cartItems) return;

    if (this.items.length === 0) {
      cartItems.innerHTML = '';
      if (emptyMessage) emptyMessage.style.display = 'block';
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    if (emptyMessage) emptyMessage.style.display = 'none';
    if (cartFooter) cartFooter.style.display = 'block';

    cartItems.innerHTML = this.items.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item__image">
        <div class="cart-item__details">
          <h4 class="cart-item__name">${item.name}</h4>
          <p class="cart-item__brand">${item.brand}</p>
          <p class="cart-item__price">$${item.price.toFixed(2)}</p>
        </div>
        <div class="cart-item__controls">
          <button class="quantity-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
          <span class="quantity">${item.quantity}</span>
          <button class="quantity-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
        </div>
        <button class="remove-item" data-id="${item.id}">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
      </div>
    `).join('');

    if (cartTotal) {
      cartTotal.textContent = `$${this.getTotal().toFixed(2)}`;
    }
  }

  showAddedNotification(itemName) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
      <div class="cart-notification__content">
        <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
        <span>Added "${itemName}" to cart</span>
      </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 100);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  }
}

// Initialize cart
const cart = new Cart();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Cart;
}