// Navbar component functionality
export class Navbar {
  constructor() {
    this.navbar = document.querySelector('.navbar');
    this.mobileToggle = document.querySelector('.navbar__mobile-toggle');
    this.mobileMenu = document.querySelector('.navbar__mobile-menu');
    this.navLinks = document.querySelectorAll('.navbar__nav-link');
    
    this.init();
  }

  init() {
    this.setupScrollEffect();
    this.setupMobileMenu();
    this.setupActiveLink();
  }

  setupScrollEffect() {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateNavbar = () => {
      if (window.scrollY > 50) {
        this.navbar.classList.add('navbar--scrolled');
      } else {
        this.navbar.classList.remove('navbar--scrolled');
      }
      ticking = false;
    };

    const onScroll = () => {
      lastScrollY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  setupMobileMenu() {
    if (!this.mobileToggle || !this.mobileMenu) return;

    this.mobileToggle.addEventListener('click', () => {
      this.toggleMobileMenu();
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!this.navbar.contains(e.target) && this.mobileMenu.classList.contains('is-open')) {
        this.closeMobileMenu();
      }
    });

    // Close mobile menu when pressing escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.mobileMenu.classList.contains('is-open')) {
        this.closeMobileMenu();
      }
    });

    // Close mobile menu when clicking nav links
    const mobileNavLinks = this.mobileMenu.querySelectorAll('.navbar__nav-link');
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        this.closeMobileMenu();
      });
    });
  }

  toggleMobileMenu() {
    this.mobileMenu.classList.toggle('is-open');
    this.mobileToggle.setAttribute('aria-expanded', 
      this.mobileMenu.classList.contains('is-open')
    );
  }

  closeMobileMenu() {
    this.mobileMenu.classList.remove('is-open');
    this.mobileToggle.setAttribute('aria-expanded', 'false');
  }

  setupActiveLink() {
    const currentPath = window.location.pathname;
    
    this.navLinks.forEach(link => {
      const linkPath = new URL(link.href).pathname;
      
      if (linkPath === currentPath || 
          (currentPath === '/' && linkPath === '/index.html') ||
          (currentPath === '/index.html' && linkPath === '/')) {
        link.classList.add('navbar__nav-link--active');
      } else {
        link.classList.remove('navbar__nav-link--active');
      }
    });
  }
}

// Auto-initialize navbar when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new Navbar();
}); 