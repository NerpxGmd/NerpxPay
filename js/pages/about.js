/* ============================================================
   NERXPAY — О проекте
   ============================================================ */

Router.register('about', {
  title: 'О проекте',
  render: (app) => {
    const totalUsers = State.users.length;
    const totalProducts = State.products.length;
    const totalOrders = State.orders.length;
    const totalGames = State.getGames().length;

    app.innerHTML = `
      <div style="max-width:860px;margin:0 auto">
        <div style="text-align:center;padding:40px 20px 20px">
          <div style="font-size:72px;margin-bottom:16px">🎮</div>
          <h1 style="font-size:36px;margin-bottom:12px">О <span style="color:var(--accent-2)">NerpxPay</span></h1>
          <p class="muted" style="font-size:16px;max-width:600px;margin:0 auto">
            Маркетплейс игровых аккаунтов, предметов и валюты с безопасными сделками и гарантом.
          </p>
        </div>

        <div class="admin-grid" style="margin-bottom:32px">
          <div class="admin-widget"><div class="admin-widget__icon">🎮</div><div class="admin-widget__value">${totalGames}</div><div class="admin-widget__label">Игр</div></div>
          <div class="admin-widget"><div class="admin-widget__icon">📦</div><div class="admin-widget__value">${totalProducts}</div><div class="admin-widget__label">Товаров</div></div>
          <div class="admin-widget"><div class="admin-widget__icon">👥</div><div class="admin-widget__value">${totalUsers}</div><div class="admin-widget__label">Пользователей</div></div>
          <div class="admin-widget"><div class="admin-widget__icon">🛒</div><div class="admin-widget__value">${totalOrders}</div><div class="admin-widget__label">Сделок</div></div>
        </div>

        <div class="card">
          <div class="card__title">🛡️ Наши принципы</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;margin-top:12px">
            <div>
              <div style="font-size:32px;margin-bottom:8px">🔒</div>
              <div style="font-weight:700;margin-bottom:6px">Безопасность</div>
              <p class="muted" style="font-size:13px">Гарант замораживает средства до подтверждения получения товара. Никаких рисков.</p>
            </div>
            <div>
              <div style="font-size:32px;margin-bottom:8px">⚡</div>
              <div style="font-weight:700;margin-bottom:6px">Скорость</div>
              <p class="muted" style="font-size:13px">Автовыдача товаров с шаблонами — покупатель получает всё за секунды.</p>
            </div>
            <div>
              <div style="font-size:32px;margin-bottom:8px">💬</div>
              <div style="font-weight:700;margin-bottom:6px">Поддержка</div>
              <p class="muted" style="font-size:13px">Споры разбираются модераторами в течение 24 часов. Всегда на стороне покупателя.</p>
            </div>
            <div>
              <div style="font-size:32px;margin-bottom:8px">💰</div>
              <div style="font-weight:700;margin-bottom:6px">Честные цены</div>
              <p class="muted" style="font-size:13px">0% для покупателей, 5% для продавцов. Никаких скрытых комиссий.</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card__title">📅 Как это работает</div>
          <div style="display:flex;flex-direction:column;gap:14px;margin-top:12px">
            ${[
              {n:'1', t:'Выбираете товар', d:'Находите нужный аккаунт, предмет или валюту в каталоге.'},
              {n:'2', t:'Оплачиваете', d:'Деньги замораживаются на счёте платформы — продавец их не получит.'},
              {n:'3', t:'Получаете товар', d:'Продавец выдаёт данные через чат или автовыдачей.'},
              {n:'4', t:'Подтверждаете', d:'После проверки подтверждаете получение — деньги идут продавцу.'},
            ].map(s => `
              <div style="display:flex;gap:14px;align-items:flex-start">
                <div style="width:36px;height:36px;border-radius:50%;background:var(--accent-soft);color:var(--accent-2);display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0">${s.n}</div>
                <div>
                  <div style="font-weight:700;margin-bottom:4px">${s.t}</div>
                  <div class="muted" style="font-size:13px">${s.d}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card" style="text-align:center;background:linear-gradient(135deg,rgba(124,92,255,.15),rgba(79,209,197,.08));border-color:var(--accent)">
          <div class="card__title">Готовы начать?</div>
          <p class="muted" style="margin-bottom:16px">Регистрация бесплатная, оплата мгновенная.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn--primary btn--lg" onclick="Router.go('market')">В маркет</button>
            ${!State.user ? `<button class="btn btn--lg" onclick="Router.go('auth')">Регистрация</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }
});