// Modal component functionality
export class Modal {
  constructor(modalId) {
    this.modal = document.getElementById(modalId);
    this.isOpen = false;
    this.previouslyFocused = null;
    
    if (this.modal) {
      this.init();
    }
  }

  init() {
    this.setupEventListeners();
    this.setupFocusTrap();
  }

  setupEventListeners() {
    // Close button
    const closeBtn = this.modal.querySelector('.modal__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Backdrop click
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    // Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  setupFocusTrap() {
    this.modal.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && this.isOpen) {
        this.trapFocus(e);
      }
    });
  }

  trapFocus(e) {
    const focusableElements = this.modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        lastFocusable.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastFocusable) {
        firstFocusable.focus();
        e.preventDefault();
      }
    }
  }

  open() {
    if (this.isOpen) return;

    this.previouslyFocused = document.activeElement;
    this.modal.classList.add('is-open');
    this.isOpen = true;
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Focus first focusable element
    setTimeout(() => {
      const firstFocusable = this.modal.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }, 100);

    // Dispatch custom event
    this.modal.dispatchEvent(new CustomEvent('modal:open'));
  }

  close() {
    if (!this.isOpen) return;

    this.modal.classList.remove('is-open');
    this.isOpen = false;
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Restore focus
    if (this.previouslyFocused) {
      this.previouslyFocused.focus();
    }

    // Dispatch custom event
    this.modal.dispatchEvent(new CustomEvent('modal:close'));
  }

  setContent(content) {
    const modalBody = this.modal.querySelector('.modal__body');
    if (modalBody) {
      modalBody.innerHTML = content;
    }
  }

  setTitle(title) {
    const modalTitle = this.modal.querySelector('.modal__title');
    if (modalTitle) {
      modalTitle.textContent = title;
    }
  }
}

// Modal manager for handling multiple modals
export class ModalManager {
  constructor() {
    this.modals = new Map();
  }

  register(modalId) {
    if (!this.modals.has(modalId)) {
      const modal = new Modal(modalId);
      this.modals.set(modalId, modal);
      return modal;
    }
    return this.modals.get(modalId);
  }

  open(modalId) {
    const modal = this.modals.get(modalId);
    if (modal) {
      modal.open();
    }
  }

  close(modalId) {
    const modal = this.modals.get(modalId);
    if (modal) {
      modal.close();
    }
  }

  closeAll() {
    this.modals.forEach(modal => modal.close());
  }
}

// Global modal manager instance
export const modalManager = new ModalManager(); 