/* ============================================================
   NERXPAY — FAQ
   ============================================================ */

Router.register('faq', {
  title: 'FAQ',
  render: (app) => {
    app.innerHTML = `
      <h1>Часто задаваемые вопросы</h1>
      <p class="muted" style="margin-bottom:24px">Не нашли ответ? <a onclick="Router.go('support')" style="color:var(--accent-2);cursor:pointer">Напишите в поддержку</a></p>

      <div style="max-width:800px">
        ${FAQ_ITEMS.map((item, i) => `
          <div class="faq-item">
            <button class="faq-q" onclick="FAQ.toggle(${i})">
              <span>${Utils.esc(item.q)}</span>
              <span class="faq-arrow" id="faqArrow${i}">▾</span>
            </button>
            <div class="faq-a" id="faqA${i}" style="display:none">
              ${Utils.esc(item.a)}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card" style="margin-top:32px;border-color:var(--accent);max-width:800px">
        <div class="card__title">🛡️ Безопасность сделок</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;margin-top:12px">
          <div>
            <div style="font-size:28px;margin-bottom:6px">🔒</div>
            <div style="font-weight:700;margin-bottom:4px">Гарант</div>
            <p class="muted" style="font-size:13px">Деньги замораживаются до подтверждения получения товара.</p>
          </div>
          <div>
            <div style="font-size:28px;margin-bottom:6px">⚡</div>
            <div style="font-weight:700;margin-bottom:4px">Автовыдача</div>
            <p class="muted" style="font-size:13px">Мгновенная выдача данных от продавца.</p>
          </div>
          <div>
            <div style="font-size:28px;margin-bottom:6px">⚠️</div>
            <div style="font-weight:700;margin-bottom:4px">Споры</div>
            <p class="muted" style="font-size:13px">Модератор разберёт проблему за 24 часа.</p>
          </div>
        </div>
      </div>
    `;
  }
});

const FAQ = {
  toggle(i){
    const a = document.getElementById('faqA' + i);
    const arr = document.getElementById('faqArrow' + i);
    if(!a) return;
    const opened = a.style.display !== 'none';
    a.style.display = opened ? 'none' : 'block';
    if(arr) arr.textContent = opened ? '▾' : '▴';
  }
};