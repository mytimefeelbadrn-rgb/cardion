// Heleket checkout functionality
import { modalManager } from './components/modal.js';
import { validateEmail, validateTelegramUsername } from './utils/api.js';

export class HeleketkCheckout {
  constructor() {
    this.modal = null;
    this.currentCard = null;
    this.init();
  }

  init() {
    this.createModal();
    this.setupEventListeners();
  }

  createModal() {
    // Create modal HTML
    const modalHTML = `
      <div id="checkout-modal" class="modal">
        <div class="modal__content">
          <div class="modal__header">
            <h2 class="modal__title">Complete Purchase</h2>
            <button class="modal__close" aria-label="Close modal">&times;</button>
          </div>
          <div class="modal__body">
            <div id="checkout-content"></div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.modal = modalManager.register('checkout-modal');
  }

  setupEventListeners() {
    // Listen for buy button clicks
    document.addEventListener('click', (e) => {
      if (e.target.matches('.gift-card__buy-btn')) {
        e.preventDefault();
        const cardElement = e.target.closest('.brand-card');
        if (cardElement && !e.target.disabled) {
          this.openForCard(cardElement);
        }
      }
    });
  }

  openForCard(cardElement) {
    // Extract card data from selected denomination
    const selectedDenomination = cardElement.querySelector('.denomination-btn.active');
    
    if (!selectedDenomination) {
      console.error('No denomination selected');
      return;
    }

    this.currentCard = {
      id: selectedDenomination.dataset.cardId,
      brand: cardElement.querySelector('.gift-card__brand').textContent,
      category: cardElement.querySelector('.gift-card__category').textContent,
      priceUSD: parseFloat(selectedDenomination.dataset.price),
      imgPath: cardElement.querySelector('.gift-card__image').src
    };

    this.renderCheckoutForm();
    this.modal.open();
  }

  renderCheckoutForm() {
    const content = `
      <div class="payment-modal__card-info">
        <img src="${this.currentCard.imgPath}" alt="${this.currentCard.brand}" class="payment-modal__card-image">
        <div class="payment-modal__card-details">
          <h3>${this.currentCard.brand}</h3>
          <p class="payment-modal__card-price">$${this.currentCard.priceUSD} USD</p>
        </div>
      </div>

      <div class="payment-modal__usdc-info">
        <div class="payment-modal__usdc-icon">💰</div>
        <div>
          <strong>Payment:</strong> ${this.currentCard.priceUSD} USDC (1 USDC = 1 USD)
        </div>
      </div>

      <div class="payment-modal__step">
        <div class="payment-modal__step-title">
          <span class="payment-modal__step-number">1</span>
          <h3>Contact Information</h3>
        </div>
        
        <p>We'll send your gift card code to these contacts:</p>
        
        <div class="payment-modal__form-group">
          <label for="telegram-username">Telegram Username</label>
          <input 
            type="text" 
            id="telegram-username" 
            placeholder="@yourusername"
            aria-describedby="telegram-help"
            required
          >
          <div id="telegram-help" class="text-sm text-muted">
            Your Telegram username (with @)
          </div>
          <div id="telegram-error" class="error" style="display: none;"></div>
        </div>

        <div class="payment-modal__form-group">
          <label for="email">Email Address</label>
          <input 
            type="email" 
            id="email" 
            placeholder="your@email.com"
            aria-describedby="email-help"
            required
          >
          <div id="email-help" class="text-sm text-muted">
            Backup delivery method for your gift card
          </div>
          <div id="email-error" class="error" style="display: none;"></div>
        </div>

        <div class="payment-modal__step">
          <div class="payment-modal__step-title">
            <span class="payment-modal__step-number">2</span>
            <h3>Pay with Crypto</h3>
          </div>
          
          <p>Click below to pay securely with your Solana wallet:</p>
          
          <button id="pay-with-heleket" class="btn btn--primary" style="width: 100%;">
            Pay $${this.currentCard.priceUSD} with USDC
          </button>
          
          <div class="text-sm text-muted mt-md text-center">
            Secure blockchain payments • Fast delivery
          </div>
        </div>
      </div>
    `;

    document.getElementById('checkout-content').innerHTML = content;
    this.setupFormListeners();
  }

  setupFormListeners() {
    const payButton = document.getElementById('pay-with-heleket');
    const telegramInput = document.getElementById('telegram-username');
    const emailInput = document.getElementById('email');
    const telegramError = document.getElementById('telegram-error');
    const emailError = document.getElementById('email-error');

    payButton.addEventListener('click', async () => {
      const telegramUsername = telegramInput.value.trim();
      const email = emailInput.value.trim();
      
      // Clear previous errors
      telegramError.style.display = 'none';
      emailError.style.display = 'none';
      
      let hasErrors = false;

      // Validate telegram username
      if (!validateTelegramUsername(telegramUsername)) {
        this.showError(telegramError, 'Please enter a valid Telegram username (5-32 characters, alphanumeric + underscore)');
        hasErrors = true;
      }

      // Validate email
      if (!validateEmail(email)) {
        this.showError(emailError, 'Please enter a valid email address');
        hasErrors = true;
      }

      if (hasErrors) return;

      // Show loading state
      payButton.classList.add('loading');
      payButton.disabled = true;
      payButton.textContent = 'Creating checkout session...';

      try {
                 await this.createHeleket_Session(telegramUsername, email);
      } catch (error) {
        this.showError(emailError, 'Failed to create checkout session. Please try again.');
        console.error('Checkout error:', error);
      } finally {
        payButton.classList.remove('loading');
        payButton.disabled = false;
        payButton.textContent = `Pay $${this.currentCard.priceUSD} with USDC`;
      }
    });

    // Real-time validation
    telegramInput.addEventListener('input', () => {
      telegramError.style.display = 'none';
    });

    emailInput.addEventListener('input', () => {
      emailError.style.display = 'none';
    });
  }

  async createHeleket_Session(telegramUsername, email) {
    try {
      const sessionData = {
        card_brand: this.currentCard.brand,
        amount_usd: this.currentCard.priceUSD,
        buyer_email: email,
        buyer_telegram: telegramUsername.startsWith('@') ? telegramUsername : `@${telegramUsername}`
      };

      console.log('Creating Heleket session:', sessionData);

      const response = await fetch('/api/create-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sessionData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const result = await response.json();
      
      if (result.success && result.checkout_url) {
        // Redirect to Heleket checkout
        console.log('Redirecting to Heleket checkout:', result.checkout_url);
        window.location.href = result.checkout_url;
      } else {
        throw new Error('Invalid response from server');
      }

    } catch (error) {
      console.error('Create session error:', error);
      throw error;
    }
  }

  showError(errorElement, message) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}

// Auto-initialize checkout when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new HeleketkCheckout();
});