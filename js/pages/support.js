/* ============================================================
   NERXPAY — Поддержка (Красивый дизайн)
   ============================================================ */

Router.register('support', {
  title: 'Поддержка',
  render: (app) => {
    app.innerHTML = `
      <div style="max-width:800px; margin:0 auto; padding-top:20px;">
        
        <!-- Заголовок -->
        <div style="text-align:center; margin-bottom:40px;">
          <div style="font-size:48px; margin-bottom:12px;">💬</div>
          <h1 style="font-size:32px; font-weight:800; margin-bottom:8px;">Поддержка</h1>
          <p class="muted" style="font-size:16px;">Свяжитесь с нами по любому вопросу. Отвечаем в течение 24 часов.</p>
        </div>

        <!-- Карточки контактов -->
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px; margin-bottom:32px;">
          
          <div class="card" style="text-align:center; padding:24px; margin:0; display:flex; flex-direction:column; align-items:center;">
            <div style="width:56px; height:56px; background:rgba(34,158,217,0.15); color:#229ed9; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:28px; margin-bottom:12px;">✈️</div>
            <div style="font-weight:700; font-size:16px; margin-bottom:4px;">Telegram</div>
            <div class="muted" style="font-size:13px; margin-bottom:16px;">@nerpxpay_support</div>
            <button class="btn btn--sm btn--ghost" style="border:1px solid var(--border);" onclick="Utils.copyToClipboard('@nerpxpay_support')">Копировать</button>
          </div>

          <div class="card" style="text-align:center; padding:24px; margin:0; display:flex; flex-direction:column; align-items:center;">
            <div style="width:56px; height:56px; background:rgba(255,92,108,0.15); color:var(--red); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:28px; margin-bottom:12px;">📧</div>
            <div style="font-weight:700; font-size:16px; margin-bottom:4px;">Email</div>
            <div class="muted" style="font-size:13px; margin-bottom:16px;">support@nerpxpay.ru</div>
            <button class="btn btn--sm btn--ghost" style="border:1px solid var(--border);" onclick="Utils.copyToClipboard('support@nerpxpay.ru')">Копировать</button>
          </div>

          <div class="card" style="text-align:center; padding:24px; margin:0; display:flex; flex-direction:column; align-items:center;">
            <div style="width:56px; height:56px; background:var(--accent-soft); color:var(--accent-2); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:28px; margin-bottom:12px;">💬</div>
            <div style="font-weight:700; font-size:16px; margin-bottom:4px;">Чат</div>
            <div class="muted" style="font-size:13px; margin-bottom:16px;">Напишите админу</div>
            <button class="btn btn--sm btn--primary" onclick="Support.openChat()">Открыть</button>
          </div>

        </div>

        <!-- Форма обратной связи -->
        <div class="card" style="padding:32px;">
          <h2 style="font-size:20px; font-weight:700; margin-bottom:20px; display:flex; align-items:center; gap:8px;">
            <span style="font-size:24px;">📝</span> Написать в поддержку
          </h2>
          
          <div class="form-row">
            <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Тема обращения</label>
            <select id="supTopic" style="width:100%; padding:12px 14px; background:var(--bg-3); border:1px solid var(--border); border-radius:10px; color:var(--text); font-size:14px;">
              <option>Проблема с заказом</option>
              <option>Вопрос по оплате</option>
              <option>Проблема с товаром</option>
              <option>Жалоба на продавца/покупателя</option>
              <option>Другое</option>
            </select>
          </div>

          <div class="form-row" style="margin-top:16px;">
            <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Сообщение</label>
            <textarea id="supMsg" rows="5" placeholder="Опишите ситуацию подробно..." style="width:100%; padding:12px 14px; background:var(--bg-3); border:1px solid var(--border); border-radius:10px; color:var(--text); font-size:14px; resize:vertical;"></textarea>
          </div>

          <button class="btn btn--primary btn--block btn--lg" style="margin-top:20px;" onclick="Support.send()">Отправить</button>
        </div>

        <!-- Ссылка на FAQ -->
        <div class="card" style="padding:20px; text-align:center; background:var(--bg-3); border-color:transparent;">
          <div style="font-size:15px; margin-bottom:10px;">❓ Возможно, ответ уже есть в нашем FAQ</div>
          <button class="btn btn--ghost" style="border:1px solid var(--border);" onclick="Router.go('faq')">Перейти к FAQ →</button>
        </div>

      </div>
    `;
  }
});

const Support = (() => {
  const openChat = () => {
    const admin = State.users.find(u => u.role === 'admin');
    if(!admin){ toast('Админ не найден', 'error'); return; }
    if(!State.user){ toast('Войдите', 'error'); Router.go('auth'); return; }
    Router.go('chat', {user: admin.login});
  };

  const send = () => {
    if(!State.user){ toast('Войдите', 'error'); Router.go('auth'); return; }
    const topic = document.getElementById('supTopic').value;
    const msg = document.getElementById('supMsg').value.trim();
    
    if(!msg || msg.length < 10){ toast('Опишите подробнее (от 10 символов)', 'error'); return; }

    State.users.filter(u => u.role === 'admin').forEach(admin => {
      Notifications.push(admin.id, {
        type: 'system',
        title: '🆘 Обращение в поддержку',
        text: `${State.user.login} (${topic}): ${msg.slice(0, 120)}`,
      });

      const key = [State.user.login, admin.login].sort().join('|');
      if(!State.chats[key]) State.chats[key] = [];
      State.chats[key].push({
        from: State.user.login,
        text: `[${topic}] ${msg}`,
        date: Date.now(),
      });
    });
    State.save();

    document.getElementById('supMsg').value = '';
    toast('Обращение отправлено. Ответим в течение 24 часов.', 'success');
  };

  return { openChat, send };
})();