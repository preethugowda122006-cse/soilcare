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

    const wrapper = document.createElement('div');
    wrapper.id = 'soilChatWidget';
    wrapper.className = 'chatbot-widget no-print';
    wrapper.innerHTML = `
      <div class="chatbot-panel hidden" id="chatbotPanel" aria-label="SoilCare AI Assistant">
        <div class="chatbot-header">
          <div>
            <strong>🌱 SoilCare AI Assistant</strong>
            <div style="font-size:0.74rem; opacity:0.9;">Soil Analysis • Lab Finder • Sample Tracker</div>
          </div>
          <button type="button" class="chatbot-close" id="chatbotCloseBtn" aria-label="Close AI Assistant">✕</button>
        </div>

        <div class="chatbot-messages" id="chatbotMessages"></div>

        <div class="chatbot-suggestions" id="chatbotSuggestions">
          <button type="button" class="chip-btn" data-prompt="pH 5.4, N 195, P 9, K 115 for sugarcane 2 acres">Analyze acidic soil</button>
          <button type="button" class="chip-btn" data-prompt="Track SC-2026-1042">Track SC-2026-1042</button>
          <button type="button" class="chip-btn" data-prompt="Labs in Mandya">Mandya labs</button>
          <button type="button" class="chip-btn" data-prompt="How to collect a soil sample?">Sampling steps</button>
        </div>

        <form class="chatbot-form" id="chatbotForm">
          <input id="chatbotInput" class="input" type="text" placeholder="Ask about soil pH, NPK, labs, or tracking ID..." autocomplete="off" required />
          <button type="submit" class="btn btn-primary btn-sm">Send</button>
        </form>
      </div>

      <button type="button" class="chatbot-fab" id="chatbotToggleBtn" aria-label="Open SoilCare AI Assistant">
        <span>🤖</span>
        <span>Ask SoilCare AI</span>
      </button>
    `;
    document.body.appendChild(wrapper);

    this.appendBotMessage(
      'Hi! I am the **SoilCare AI Assistant** 🌱. Ask me about your soil pH/NPK readings, fertilizer dosages, district labs, sampling steps, or sample tracking IDs.',
      [{ label: 'Open Calculator', href: '/calculator' }]
    );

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

  appendUserMessage(text) {
    const list = document.getElementById('chatbotMessages');
    const el = document.createElement('div');
    el.className = 'chat-msg chat-user';
    el.textContent = text;
    list.appendChild(el);
    list.scrollTop = list.scrollHeight;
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
        history: this.history.slice(-8)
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
