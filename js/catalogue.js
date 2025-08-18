// Heleket session creation is now handled by checkout.js

// Catalog page functionality
class CatalogueManager {
  constructor() {
    this.cards = [];
    this.filteredCards = [];
    this.currentCategory = 'all';
    this.searchQuery = '';
    
    this.elements = {
      grid: document.getElementById('catalog-grid'),
      loading: document.getElementById('catalog-loading'),
      empty: document.getElementById('catalog-empty'),
      searchInput: document.getElementById('search-input'),
      tabs: document.querySelectorAll('.catalog-tab'),
      clearFilters: document.getElementById('clear-filters')
    };
    
    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadCards();
    this.filterAndRender();
    this.setupDenominationListeners();
    this.setupBuyButtonListeners();
  }

  setupEventListeners() {
    // Search functionality
    this.elements.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.filterAndRender();
    });

    // Category tabs
    this.elements.tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        const category = e.target.dataset.category;
        this.setActiveCategory(category);
      });
    });

    // Clear filters
    this.elements.clearFilters.addEventListener('click', () => {
      this.clearFilters();
    });

    // Keyboard navigation for tabs
    this.elements.tabs.forEach(tab => {
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tab.click();
        }
      });
    });
  }

  async loadCards() {
    this.showLoading();
    
    try {
      const response = await fetch('/data/cards.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      this.cards = await response.json();
      this.hideLoading();
    } catch (error) {
      console.error('Failed to load cards:', error);
      this.showError('Failed to load gift cards. Please refresh the page.');
    }
  }

  filterAndRender() {
    // Filter by category
    let filtered = this.currentCategory === 'all' 
      ? [...this.cards]
      : this.cards.filter(card => card.category === this.currentCategory);

    // Filter by search query
    if (this.searchQuery) {
      filtered = filtered.filter(card => 
        card.brand.toLowerCase().includes(this.searchQuery) ||
        card.category.toLowerCase().includes(this.searchQuery)
      );
    }

    // Group by brand
    this.groupedCards = this.groupCardsByBrand(filtered);
    this.renderCards();
    this.updateEmptyState();
    this.announceResults();
    this.setupDenominationListeners();
  }

  groupCardsByBrand(cards) {
    const grouped = {};
    cards.forEach(card => {
      if (!grouped[card.brand]) {
        grouped[card.brand] = [];
      }
      grouped[card.brand].push(card);
    });
    
    // Sort denominations within each brand
    Object.keys(grouped).forEach(brand => {
      grouped[brand].sort((a, b) => a.priceUSD - b.priceUSD);
    });
    
    return grouped;
  }

  renderCards() {
    if (Object.keys(this.groupedCards).length === 0) {
      this.elements.grid.innerHTML = '';
      return;
    }

    const cardsHTML = Object.keys(this.groupedCards).map(brand => 
      this.createBrandCardHTML(brand, this.groupedCards[brand])
    ).join('');
    this.elements.grid.innerHTML = cardsHTML;

    // Surgence.io style scroll animation: Intersection Observer
    const cards = this.elements.grid.querySelectorAll('.gift-card');
    if ('IntersectionObserver' in window) {
      const observer = new window.IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.25
      });
      cards.forEach(card => {
        observer.observe(card);
      });
    } else {
      // Fallback: show all
      cards.forEach(card => card.classList.add('is-visible'));
    }
  }

  createBrandCardHTML(brand, cards) {
    const firstCard = cards[0];
    const placeholderImage = `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="360" height="216" viewBox="0 0 360 216">
        <rect width="360" height="216" fill="#1a1a1a"/>
        <text x="180" y="118" text-anchor="middle" fill="#666" font-family="Arial" font-size="14">
          ${brand}
        </text>
      </svg>
    `)}`;

    const denominationsHTML = cards.map((card, index) => `
      <button class="denomination-btn${index === 0 ? ' active' : ''}" data-card-id="${card.id}" data-price="${card.priceUSD}">
        $${card.priceUSD}
      </button>
    `).join('');

    return `
      <div class="gift-card brand-card" data-brand="${brand}">
        <div class="gift-card__image-container">
          <img 
            src="${firstCard.imgPath}" 
            alt="${brand} gift card"
            class="gift-card__image"
            loading="lazy"
            onerror="this.src='${placeholderImage}'"
          >
          <div class="gift-card__badge">Digital</div>
        </div>
        
        <div class="gift-card__content">
          <h3 class="gift-card__brand">${brand}</h3>
          <p class="gift-card__category">${firstCard.category}</p>
          
          <div class="gift-card__denominations">
            <label class="denominations-label">Choose amount:</label>
            <div class="denominations-grid">
              ${denominationsHTML}
            </div>
          </div>
          
          <div class="gift-card__footer">
            <span class="gift-card__price-range">
              $${Math.min(...cards.map(c => c.priceUSD))} - $${Math.max(...cards.map(c => c.priceUSD))}
            </span>
            <button class="gift-card__buy-btn btn">
              Buy for $${cards[0].priceUSD}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  setActiveCategory(category) {
    this.currentCategory = category;
    
    // Update tab states
    this.elements.tabs.forEach(tab => {
      const isActive = tab.dataset.category === category;
      tab.classList.toggle('catalog-tab--active', isActive);
      tab.setAttribute('aria-selected', isActive);
    });
    
    this.filterAndRender();
  }

  clearFilters() {
    this.searchQuery = '';
    this.currentCategory = 'all';
    this.elements.searchInput.value = '';
    this.setActiveCategory('all');
  }

  setupBuyButtonListeners() {
    // Buy button handling is now managed by checkout.js
    // This ensures the modal with email/telegram fields is shown before Heleket redirect
  }

  showLoading() {
    this.elements.loading.style.display = 'grid';
    this.elements.grid.style.display = 'none';
    this.elements.empty.style.display = 'none';
    
    // Generate skeleton cards
    const skeletonHTML = Array(12).fill(0).map(() => `
      <div class="gift-card-skeleton">
        <div class="gift-card-skeleton__image"></div>
        <div class="gift-card-skeleton__content">
          <div class="gift-card-skeleton__line gift-card-skeleton__line--long"></div>
          <div class="gift-card-skeleton__line gift-card-skeleton__line--short"></div>
          <div class="gift-card-skeleton__line gift-card-skeleton__line--long"></div>
        </div>
      </div>
    `).join('');
    
    this.elements.loading.innerHTML = skeletonHTML;
  }

  hideLoading() {
    this.elements.loading.style.display = 'none';
    this.elements.grid.style.display = 'grid';
  }

  updateEmptyState() {
    const isEmpty = Object.keys(this.groupedCards).length === 0;
    this.elements.empty.style.display = isEmpty ? 'block' : 'none';
    this.elements.grid.style.display = isEmpty ? 'none' : 'grid';
  }

  showError(message) {
    this.elements.grid.innerHTML = `
      <div class="catalog-empty" style="grid-column: 1 / -1;">
        <svg class="catalog-empty__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <h3 class="catalog-empty__title">Error Loading Cards</h3>
        <p class="catalog-empty__message">${message}</p>
        <button onclick="window.location.reload()" class="btn btn--primary">
          Retry
        </button>
      </div>
    `;
    this.hideLoading();
  }

  announceResults() {
    const announcements = document.getElementById('announcements');
    if (announcements) {
      const count = Object.keys(this.groupedCards).length;
      const message = count === 0 
        ? 'No gift cards found matching your criteria'
        : `${count} gift card${count === 1 ? '' : 's'} found`;
      
      announcements.textContent = message;
    }
  }

  setupDenominationListeners() {
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('denomination-btn')) {
        const cardElement = e.target.closest('.gift-card');
        const brand = cardElement.dataset.brand;
        const price = parseFloat(e.target.dataset.price);
        const cardId = e.target.dataset.cardId;
        
        // Update selected denomination
        cardElement.querySelectorAll('.denomination-btn').forEach(btn => {
          btn.classList.remove('active');
        });
        e.target.classList.add('active');
        
        // Update buy button
        const buyBtn = cardElement.querySelector('.gift-card__buy-btn');
        buyBtn.textContent = `Buy for $${price}`;
        
        // Store selected card data
        this.selectedCardId = cardId;
      }
    });
  }
}

// Initialize catalog when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new CatalogueManager();
});