// Success page functionality
class SuccessPage {
  constructor() {
    this.sessionId = null;
    this.pollInterval = null;
    this.maxPollAttempts = 60; // 5 minutes at 5-second intervals
    this.pollAttempts = 0;
    
    this.init();
  }

  init() {
    this.getSessionId();
    if (this.sessionId) {
      this.startPolling();
      this.setupEventListeners();
    } else {
      this.showError('No session ID found. Please try your purchase again.');
    }
  }

  getSessionId() {
    const urlParams = new URLSearchParams(window.location.search);
    this.sessionId = urlParams.get('session_id');
    console.log('Session ID:', this.sessionId);
  }

  setupEventListeners() {
    const copyButton = document.getElementById('copy-code');
    if (copyButton) {
      copyButton.addEventListener('click', () => {
        this.copyGiftCardCode();
      });
    }
  }

  async startPolling() {
    console.log('Starting order status polling...');
    
    // Initial status check
    await this.checkOrderStatus();
    
    // Set up polling interval
    this.pollInterval = setInterval(async () => {
      this.pollAttempts++;
      
      if (this.pollAttempts >= this.maxPollAttempts) {
        this.stopPolling();
        this.showTimeout();
        return;
      }
      
      await this.checkOrderStatus();
    }, 5000); // Poll every 5 seconds
  }

  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
      console.log('Stopped polling');
    }
  }

  async checkOrderStatus() {
    try {
      const response = await fetch(`/api/order-status?session_id=${this.sessionId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Order status:', data);
      
      this.updateOrderStatus(data);
      
      // Stop polling if order is fulfilled or failed
      if (data.status === 'fulfilled' || data.status === 'failed') {
        this.stopPolling();
      }

    } catch (error) {
      console.error('Error checking order status:', error);
      
      // Don't show error immediately, wait for a few failed attempts
      if (this.pollAttempts > 5) {
        this.showError('Unable to check order status. Please contact support if your gift card doesn\'t arrive.');
      }
    }
  }

  updateOrderStatus(data) {
    const statusContainer = document.getElementById('order-status');
    const giftCardSection = document.getElementById('gift-card-section');
    
    if (!statusContainer) return;

    let statusHTML = '';

    // Session info
    statusHTML += `
      <div class="status-item">
        <span class="status-label">Session ID</span>
        <span class="status-value">${data.session_id}</span>
      </div>
    `;

    // Order data
    if (data.order_data) {
      statusHTML += `
        <div class="status-item">
          <span class="status-label">Gift Card</span>
          <span class="status-value">${data.order_data.card_brand}</span>
        </div>
        <div class="status-item">
          <span class="status-label">Amount</span>
          <span class="status-value">$${data.order_data.amount_usd} USD</span>
        </div>
        <div class="status-item">
          <span class="status-label">Email</span>
          <span class="status-value">${data.order_data.buyer_email}</span>
        </div>
        <div class="status-item">
          <span class="status-label">Telegram</span>
          <span class="status-value">@${data.order_data.buyer_telegram}</span>
        </div>
      `;
    }

    // Status
    const statusDisplay = this.getStatusDisplay(data.status);
    statusHTML += `
      <div class="status-item">
        <span class="status-label">Status</span>
        <span class="status-value">${statusDisplay}</span>
      </div>
    `;

    // Transaction info
    if (data.order_data?.tx_signature) {
      statusHTML += `
        <div class="status-item">
          <span class="status-label">Transaction</span>
          <span class="status-value">
            <a href="https://solscan.io/tx/${data.order_data.tx_signature}" 
               target="_blank" 
               rel="noopener noreferrer"
               style="color: var(--accent-blue); text-decoration: underline;">
              View on Solscan
            </a>
          </span>
        </div>
      `;
    }

    statusContainer.innerHTML = statusHTML;

    // Show gift card code if available
    if (data.status === 'fulfilled' && data.gift_card_code) {
      this.showGiftCardCode(data.gift_card_code);
    }
  }

  getStatusDisplay(status) {
    switch (status) {
      case 'pending':
        return `
          <div class="processing-status">
            <div class="processing-spinner"></div>
            <span>Processing payment...</span>
          </div>
        `;
      case 'paid':
        return `
          <div class="processing-status">
            <div class="processing-spinner"></div>
            <span>Generating gift card...</span>
          </div>
        `;
      case 'fulfilled':
        return '<span style="color: var(--success);">✅ Complete</span>';
      case 'failed':
        return '<span style="color: var(--error);">❌ Failed</span>';
      default:
        return status;
    }
  }

  showGiftCardCode(code) {
    const giftCardSection = document.getElementById('gift-card-section');
    const giftCardCodeElement = document.getElementById('gift-card-code');
    
    if (giftCardSection && giftCardCodeElement) {
      giftCardCodeElement.textContent = code;
      giftCardSection.style.display = 'block';
      
      // Scroll to gift card section
      giftCardSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  copyGiftCardCode() {
    const giftCardCodeElement = document.getElementById('gift-card-code');
    const copyButton = document.getElementById('copy-code');
    
    if (giftCardCodeElement && copyButton) {
      const code = giftCardCodeElement.textContent;
      
      navigator.clipboard.writeText(code).then(() => {
        // Show success feedback
        const originalText = copyButton.textContent;
        copyButton.textContent = 'Copied!';
        copyButton.style.background = 'var(--success)';
        
        setTimeout(() => {
          copyButton.textContent = originalText;
          copyButton.style.background = '';
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy:', err);
        
        // Fallback: select the text
        const range = document.createRange();
        range.selectNode(giftCardCodeElement);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
      });
    }
  }

  showError(message) {
    const statusContainer = document.getElementById('order-status');
    if (statusContainer) {
      statusContainer.innerHTML = `
        <div class="status-item">
          <span class="status-label">Error</span>
          <span class="status-value" style="color: var(--error);">${message}</span>
        </div>
      `;
    }
  }

  showTimeout() {
    const statusContainer = document.getElementById('order-status');
    if (statusContainer) {
      statusContainer.innerHTML = `
        <div class="status-item">
          <span class="status-label">Status</span>
          <span class="status-value" style="color: var(--warning);">
            ⏱️ Processing is taking longer than expected
          </span>
        </div>
        <div class="status-item">
          <span class="status-label">Next Steps</span>
          <span class="status-value">
            Your gift card will be sent to your Telegram and email when ready.
            Contact support if you don't receive it within 30 minutes.
          </span>
        </div>
      `;
    }
  }
}

// Initialize success page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new SuccessPage();
}); 