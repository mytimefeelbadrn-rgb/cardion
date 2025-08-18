// Payment modal functionality
import { modalManager } from './components/modal.js';
import { verifyTransaction, sendTelegram, validateEmail, validateTelegramUsername, validateTxHash } from './utils/api.js';
import { MERCHANT_ADDRESS } from './config.js';

export class PaymentModal {
  constructor() {
    this.modal = null;
    this.currentCard = null;
    this.currentStep = 1;
    this.init();
  }

  init() {
    this.createModal();
    this.setupEventListeners();
  }

  createModal() {
    // Create modal HTML
    const modalHTML = `
      <div id="payment-modal" class="modal">
        <div class="modal__content">
          <div class="modal__header">
            <h2 class="modal__title">Complete Purchase</h2>
            <button class="modal__close" aria-label="Close modal">&times;</button>
          </div>
          <div class="modal__body">
            <div id="payment-content"></div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.modal = modalManager.register('payment-modal');
  }

  setupEventListeners() {
    // Listen for buy button clicks
    document.addEventListener('click', (e) => {
      if (e.target.matches('.gift-card__buy-btn, .gift-card')) {
        e.preventDefault();
        const cardElement = e.target.closest('.gift-card');
        if (cardElement) {
          this.openForCard(cardElement);
        }
      }
    });
  }

  openForCard(cardElement) {
    // Extract card data
    this.currentCard = {
      id: cardElement.dataset.cardId,
      brand: cardElement.querySelector('.gift-card__brand').textContent,
      category: cardElement.querySelector('.gift-card__category').textContent,
      priceUSD: parseFloat(cardElement.querySelector('.gift-card__price').textContent.replace('$', '')),
      imgPath: cardElement.querySelector('.gift-card__image').src
    };

    this.currentStep = 1;
    this.renderStep1();
    this.modal.open();
  }

  renderStep1() {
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
          <h3>Send USDC Payment</h3>
        </div>
        
        <p>Send exactly <strong>${this.currentCard.priceUSD} USDC</strong> to this address:</p>
        
        <div class="payment-modal__merchant-address">
          ${MERCHANT_ADDRESS}
        </div>
        
        <div class="payment-modal__form-group">
          <label for="tx-hash">Transaction Hash</label>
          <input 
            type="text" 
            id="tx-hash" 
            placeholder="Paste your transaction hash here..."
            aria-describedby="tx-hash-help"
          >
          <div id="tx-hash-help" class="text-sm text-muted">
            After sending USDC, paste the transaction hash from your wallet
          </div>
          <div id="tx-hash-error" class="error" style="display: none;"></div>
        </div>

        <button id="verify-payment" class="btn btn--primary" style="width: 100%;">
          Verify Payment
        </button>
      </div>
    `;

    document.getElementById('payment-content').innerHTML = content;
    this.setupStep1Listeners();
  }

  setupStep1Listeners() {
    const verifyBtn = document.getElementById('verify-payment');
    const txHashInput = document.getElementById('tx-hash');
    const errorDiv = document.getElementById('tx-hash-error');

    verifyBtn.addEventListener('click', async () => {
      const txHash = txHashInput.value.trim();
      
      // Clear previous errors
      errorDiv.style.display = 'none';
      
      // Validate transaction hash
      if (!validateTxHash(txHash)) {
        this.showError(errorDiv, 'Please enter a valid transaction hash');
        return;
      }

      // Show loading state
      verifyBtn.classList.add('loading');
      verifyBtn.disabled = true;

      try {
        const result = await verifyTransaction(txHash, this.currentCard.priceUSD);
        
        if (result.success) {
          this.currentCard.txHash = txHash;
          this.renderStep2();
        } else {
          this.showError(errorDiv, result.error);
        }
      } catch (error) {
        this.showError(errorDiv, 'Failed to verify transaction. Please try again.');
      } finally {
        verifyBtn.classList.remove('loading');
        verifyBtn.disabled = false;
      }
    });

    // Real-time validation
    txHashInput.addEventListener('input', () => {
      errorDiv.style.display = 'none';
    });
  }

  renderStep2() {
    const content = `
      <div class="payment-modal__card-info">
        <img src="${this.currentCard.imgPath}" alt="${this.currentCard.brand}" class="payment-modal__card-image">
        <div class="payment-modal__card-details">
          <h3>${this.currentCard.brand}</h3>
          <p class="payment-modal__card-price">$${this.currentCard.priceUSD} USD</p>
        </div>
      </div>

      <div class="payment-modal__step">
        <div class="payment-modal__step-title">
          <span class="payment-modal__step-number">2</span>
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
          >
          <div id="telegram-help" class="text-sm text-muted">
            Your Telegram username (without @)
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
          >
          <div id="email-help" class="text-sm text-muted">
            Backup delivery method for your gift card
          </div>
          <div id="email-error" class="error" style="display: none;"></div>
        </div>

        <button id="complete-order" class="btn btn--primary" style="width: 100%;">
          Complete Order
        </button>
      </div>
    `;

    document.getElementById('payment-content').innerHTML = content;
    this.setupStep2Listeners();
  }

  setupStep2Listeners() {
    const completeBtn = document.getElementById('complete-order');
    const telegramInput = document.getElementById('telegram-username');
    const emailInput = document.getElementById('email');
    const telegramError = document.getElementById('telegram-error');
    const emailError = document.getElementById('email-error');

    completeBtn.addEventListener('click', async () => {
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
      completeBtn.classList.add('loading');
      completeBtn.disabled = true;

      try {
        const orderData = {
          brand: this.currentCard.brand,
          priceUSD: this.currentCard.priceUSD,
          telegramUsername: telegramUsername.replace(/^@/, ''),
          email: email,
          txHash: this.currentCard.txHash
        };

        const result = await sendTelegram(orderData);
        
        if (result.success) {
          this.renderSuccess();
        } else {
          this.showError(emailError, 'Failed to process order. Please contact support.');
        }
      } catch (error) {
        this.showError(emailError, 'Failed to process order. Please try again.');
      } finally {
        completeBtn.classList.remove('loading');
        completeBtn.disabled = false;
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

  renderSuccess() {
    const content = `
      <div class="payment-modal__success">
        <div class="payment-modal__success-icon">✅</div>
        <h3>Order Complete!</h3>
        <p>Kód pošleme do pár minút na Telegram a e-mail.</p>
        <p class="text-muted">Your gift card code will be delivered within minutes to your Telegram and email.</p>
        
        <button id="close-modal" class="btn btn--primary" style="margin-top: var(--spacing-lg);">
          Close
        </button>
      </div>
    `;

    document.getElementById('payment-content').innerHTML = content;
    
    document.getElementById('close-modal').addEventListener('click', () => {
      this.modal.close();
    });
  }

  showError(errorElement, message) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}

// Auto-initialize payment modal when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PaymentModal();
}); 