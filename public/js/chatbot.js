'use strict';

window.SoilChatbot = {
  history: [],
  isOpen: false,

  formatReplyHtml(text, esc) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/_(.+?)_/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  },

  init() {
    if (document.getElementById('soilChatWidget')) return;
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);

    const wrapper = document.createElement('div');
    wrapper.id = 'soilChatWidget';
    wrapper.className = 'chatbot-widget no-print';
    wrapper.innerHTML = `
      <div class="chatbot-panel hidden" id="chatbotPanel" aria-label="SoilCare AI Assistant">
        <div class="chatbot-header">
          <div>
            <strong id="chatHeaderTitle">${t('chat_title')}</strong>
            <div id="chatHeaderSub" style="font-size:0.74rem; opacity:0.9;">${t('chat_subtitle')}</div>
          </div>
          <button type="button" class="chatbot-close" id="chatbotCloseBtn" aria-label="Close AI Assistant">✕</button>
        </div>

        <div class="chatbot-messages" id="chatbotMessages"></div>

        <div class="chatbot-suggestions" id="chatbotSuggestions">
          <button type="button" class="chip-btn" id="chipAcid" data-prompt="pH 5.4, N 195, P 9, K 115 for sugarcane 2 acres">${t('chat_chip_acid')}</button>
          <button type="button" class="chip-btn" id="chipTrack" data-prompt="Track SC-2026-1042">${t('chat_chip_track')}</button>
          <button type="button" class="chip-btn" id="chipLabs" data-prompt="Labs in Mandya">${t('chat_chip_labs')}</button>
          <button type="button" class="chip-btn" id="chipGuide" data-prompt="How to collect a soil sample?">${t('chat_chip_guide')}</button>
        </div>

        <form class="chatbot-form" id="chatbotForm">
          <input id="chatbotInput" class="input" type="text" placeholder="${t('chat_placeholder')}" autocomplete="off" required />
          <button type="submit" class="btn btn-primary btn-sm" id="chatSendBtn">${t('chat_send')}</button>
        </form>
      </div>

      <button type="button" class="chatbot-fab" id="chatbotToggleBtn" aria-label="Open SoilCare AI Assistant">
        <span>🤖</span>
        <span id="chatFabLabel">${t('chat_fab')}</span>
      </button>
    `;
    document.body.appendChild(wrapper);

    const welcomeEl = this.appendBotMessage(
      t('chat_welcome'),
      [{ label: t('nav_calc'), href: '/calculator' }]
    );
    if (welcomeEl) welcomeEl.setAttribute('data-welcome-bubble', 'true');

    const panel = document.getElementById('chatbotPanel');
    const toggleBtn = document.getElementById('chatbotToggleBtn');
    const closeBtn = document.getElementById('chatbotCloseBtn');
    const form = document.getElementById('chatbotForm');
    const input = document.getElementById('chatbotInput');

    const toggle = (forceState) => {
      this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
      panel.classList.toggle('hidden', !this.isOpen);
      if (this.isOpen) input.focus();
    };

    toggleBtn.addEventListener('click', () => toggle());
    closeBtn.addEventListener('click', () => toggle(false));

    document.getElementById('chatbotSuggestions').addEventListener('click', (e) => {
      const chip = e.target.closest('.chip-btn');
      if (!chip) return;
      this.sendMessage(chip.getAttribute('data-prompt'));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      this.sendMessage(text);
    });
  },

  refreshLanguage() {
    if (!document.getElementById('soilChatWidget') || !window.SoilI18n) return;
    const t = (k) => window.SoilI18n.t(k);
    document.getElementById('chatHeaderTitle').textContent = t('chat_title');
    document.getElementById('chatHeaderSub').textContent = t('chat_subtitle');
    document.getElementById('chipAcid').textContent = t('chat_chip_acid');
    document.getElementById('chipTrack').textContent = t('chat_chip_track');
    document.getElementById('chipLabs').textContent = t('chat_chip_labs');
    document.getElementById('chipGuide').textContent = t('chat_chip_guide');
    document.getElementById('chatbotInput').placeholder = t('chat_placeholder');
    document.getElementById('chatSendBtn').textContent = t('chat_send');
    document.getElementById('chatFabLabel').textContent = t('chat_fab');
    const welcomeBubble = document.querySelector('[data-welcome-bubble="true"]');
    if (welcomeBubble) {
      const esc = window.SoilApp.esc;
      welcomeBubble.querySelector('div').innerHTML = this.formatReplyHtml(t('chat_welcome'), esc);
      const actBtn = welcomeBubble.querySelector('.chat-actions button');
      if (actBtn) actBtn.textContent = t('nav_calc');
    }
  },

  appendUserMessage(text) {
    const list = document.getElementById('chatbotMessages');
    const el = document.createElement('div');
    el.className = 'chat-msg chat-user';
    el.textContent = text;
    list.appendChild(el);
    list.scrollTop = list.scrollHeight;
    return el;
  },

  appendBotMessage(text, actions = []) {
    const list = document.getElementById('chatbotMessages');
    const esc = window.SoilApp.esc;
    const el = document.createElement('div');
    el.className = 'chat-msg chat-bot';
    el.innerHTML = `<div>${this.formatReplyHtml(text, esc)}</div>`;

    if (actions && actions.length) {
      const bar = document.createElement('div');
      bar.className = 'chat-actions';
      actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-soft btn-sm';
        btn.textContent = act.label;
        btn.addEventListener('click', () => {
          window.SoilApp.navigate(act.href);
        });
        bar.appendChild(btn);
      });
      el.appendChild(bar);
    }

    list.appendChild(el);
    list.scrollTop = list.scrollHeight;
    return el;
  },

  async sendMessage(text) {
    this.appendUserMessage(text);
    this.history.push({ role: 'user', text });

    const list = document.getElementById('chatbotMessages');
    const typing = document.createElement('div');
    typing.className = 'chat-msg chat-bot muted';
    typing.textContent = 'Analyzing...';
    list.appendChild(typing);
    list.scrollTop = list.scrollHeight;

    try {
      const data = await SoilApi.post('/api/chat', {
        message: text,
        history: this.history.slice(-8),
        language: window.SoilI18n ? window.SoilI18n.currentLang : 'en'
      });
      typing.remove();
      this.history.push({ role: 'assistant', text: data.reply });
      this.appendBotMessage(data.reply, data.actions || []);
    } catch (err) {
      typing.remove();
      this.appendBotMessage(`Sorry, I hit an error: ${err.message}`);
    }
  }
};
