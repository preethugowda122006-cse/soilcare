'use strict';

window.SoilApp = {
  user: null,

  esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  toast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  },

  openModal(html) {
    const backdrop = document.getElementById('modalBackdrop');
    const card = document.getElementById('modalCard');
    card.innerHTML = html;
    backdrop.classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
    document.getElementById('modalCard').innerHTML = '';
  },

  setUser(user) {
    this.user = user;
    this.renderNavActions();
  },

  renderNavActions() {
    const el = document.getElementById('navActions');
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    if (this.user) {
      const dashHref = this.user.role === 'lab_staff' ? '/lab-portal' : '/dashboard';
      const dashLabel = this.user.role === 'lab_staff' ? t('btn_lab_portal') : t('btn_dashboard');
      el.innerHTML = `
        <a href="${dashHref}" class="btn btn-primary btn-sm" data-link>${dashLabel}</a>
        <button class="btn btn-soft btn-sm" id="logoutBtn">${t('btn_logout')}</button>
      `;
      document.getElementById('logoutBtn').addEventListener('click', async () => {
        await SoilApi.post('/api/auth/logout');
        this.setUser(null);
        this.toast('Logged out.');
        this.navigate('/');
      });
    } else {
      el.innerHTML = `
        <a href="/login" class="btn btn-outline btn-sm" data-link>${t('btn_login')}</a>
        <a href="/register" class="btn btn-primary btn-sm" data-link>${t('btn_register')}</a>
      `;
    }
  },

  navigate(path) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    this.renderRoute();
  },

  renderRoute() {
    const path = window.location.pathname;
    const app = document.getElementById('app');

    // Close mobile nav & highlight active link
    document.getElementById('navLinks').classList.remove('open');
    document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
    document.querySelectorAll('#navLinks a').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === path);
    });

    const ctx = {
      user: this.user,
      esc: this.esc,
      toast: this.toast.bind(this),
      openModal: this.openModal.bind(this),
      closeModal: this.closeModal.bind(this),
      setUser: this.setUser.bind(this),
      navigate: this.navigate.bind(this)
    };

    window.scrollTo(0, 0);
    app.classList.remove('view-enter');
    void app.offsetWidth;
    app.classList.add('view-enter');

    if (path === '/' || path === '') {
      return window.SoilViewsPublic.renderHome(app, ctx);
    }
    if (path === '/labs') {
      return window.SoilViewsPublic.renderLabs(app, ctx);
    }
    if (path === '/calculator') {
      if (this.user && this.user.role === 'lab_staff') {
        return window.SoilViewsPortals.renderLabPortal(app, ctx, 'calculator');
      }
      return window.SoilViewsPublic.renderCalculator(app, ctx);
    }
    if (path === '/guide') {
      return window.SoilViewsPublic.renderGuide(app, ctx);
    }
    if (path === '/community') {
      return window.SoilViewsCommunity.renderCommunity(app, ctx);
    }
    if (path === '/login' || path === '/farmer-login') {
      return window.SoilViewsPortals.renderLogin(app, ctx, 'farmer');
    }
    if (path === '/lab-login') {
      return window.SoilViewsPortals.renderLogin(app, ctx, 'lab_staff');
    }
    if (path === '/register') {
      return window.SoilViewsPortals.renderRegister(app, ctx);
    }
    if (path === '/forgot-password') {
      return window.SoilViewsPortals.renderForgotPassword(app, ctx);
    }
    if (path === '/dashboard') {
      return window.SoilViewsPortals.renderDashboard(app, ctx);
    }
    if (path === '/lab-portal') {
      return window.SoilViewsPortals.renderLabPortal(app, ctx);
    }

    return window.SoilViewsPublic.renderHome(app, ctx);
  },

  async init() {
    // Intercept internal [data-link] clicks
    document.addEventListener('click', (e) => {
      const rippleTarget = e.target.closest('.btn, .tab-btn, .chip-btn, .upvote-btn, .card-hover');
      if (rippleTarget) {
        const rect = rippleTarget.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'click-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${(e.clientX || rect.left + rect.width / 2) - rect.left - size / 2}px`;
        ripple.style.top = `${(e.clientY || rect.top + rect.height / 2) - rect.top - size / 2}px`;
        rippleTarget.appendChild(ripple);
        setTimeout(() => ripple.remove(), 500);
      }

      const link = e.target.closest('a[data-link]');
      if (link) {
        e.preventDefault();
        this.navigate(link.getAttribute('href'));
      }
    });

    document.getElementById('navToggle').addEventListener('click', () => {
      const nav = document.getElementById('navLinks');
      const open = nav.classList.toggle('open');
      document.getElementById('navToggle').setAttribute('aria-expanded', String(open));
    });

    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') {
        this.closeModal();
      }
    });

    window.addEventListener('popstate', () => this.renderRoute());

    const langSel = document.getElementById('langSwitcher');
    if (langSel && window.SoilI18n) {
      langSel.value = window.SoilI18n.currentLang;
      langSel.addEventListener('change', (e) => {
        window.SoilI18n.setLang(e.target.value);
      });
      window.SoilI18n.applyStaticTranslations();
    }

    try {
      const { user } = await SoilApi.get('/api/auth/me');
      this.setUser(user);
    } catch {
      this.setUser(null);
    }

    this.renderRoute();
    if (window.SoilChatbot) {
      window.SoilChatbot.init();
    }
  }
};

window.addEventListener('DOMContentLoaded', () => window.SoilApp.init());
