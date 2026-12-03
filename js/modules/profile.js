/* ============================================================
   NERXPAY — Профиль продавца (с партнёрской программой)
   ============================================================ */

const Profile = (() => {

  const render = (app, params) => {
    const login = params.login || State.user?.login;
    if(!login){ Router.go('home'); return; }

    const user = State.getUser(login);
    if(!user){ app.innerHTML = `<div class="empty"><div class="empty__icon">❓</div>Пользователь не найден</div>`; return; }

    const isOwn = State.user && State.user.id === user.id;
    const products = State.productsBySeller(login).filter(p => p.status === 'approved');
    const reviews = State.getReviews(login);
    const avg = State.avgRating(login);
    const online = isSellerOnline(login);
    const orders = State.getSellerOrders(login).filter(o => o.status === 'completed').length;

    // Реферальная ссылка
    const refLink = `https://nerpxpay.ru/?ref=${login}`;

    app.innerHTML = `
      <div class="profile-head">
        <div class="profile-head__avatar">${Utils.avatarLetter(login)}</div>
        <div style="flex:1;min-width:0">
          <h1 style="margin-bottom:6px">
            ${Utils.esc(login)}
            ${user.verified ? '<span class="badge badge--gold" style="margin-left:6px">✓ Проверен</span>' : ''}
            ${user.role === 'admin' ? '<span class="badge badge--red" style="margin-left:6px">ADMIN</span>' : ''}
          </h1>
          <div class="muted" style="margin-bottom:8px">
            ${online ? '🟢 Онлайн' : '⚫ Оффлайн'}
            · На сайте ${Utils.formatDate(user.createdAt, false)}
          </div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:12px">
            <div class="stat-mini">
              <div class="stat-mini__value">⭐ ${avg || '—'}</div>
              <div class="stat-mini__label">рейтинг</div>
            </div>
            <div class="stat-mini">
              <div class="stat-mini__value">${reviews.length}</div>
              <div class="stat-mini__label">отзывов</div>
            </div>
            <div class="stat-mini">
              <div class="stat-mini__value">${orders}</div>
              <div class="stat-mini__label">сделок</div>
            </div>
            <div class="stat-mini">
              <div class="stat-mini__value">${products.length}</div>
              <div class="stat-mini__label">товаров</div>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${!isOwn ? `<button class="btn btn--primary" onclick="Router.go('chat',{user:'${Utils.esc(login)}'})">💬 Написать</button>` : ''}
          <button class="btn btn--ghost" onclick="Router.go('reviews',{seller:'${Utils.esc(login)}'})">⭐ Отзывы</button>
        </div>
      </div>

      ${isOwn ? `
        <div class="card">
          <div class="card__title">Мои данные</div>
          <div class="muted" style="font-size:13px">Баланс: <b style="color:var(--teal)">${Utils.formatMoney(user.balance)} ₽</b></div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
            <button class="btn btn--sm" onclick="Router.go('wallet')">Кошелёк</button>
            <button class="btn btn--sm" onclick="Router.go('add')">Выложить товар</button>
            <button class="btn btn--sm" onclick="Router.go('settings')">Настройки</button>
          </div>
        </div>

        <div class="card" style="border-color:var(--accent); margin-top:16px;">
          <div class="card__title">🤝 Партнёрская программа</div>
          <p class="muted" style="font-size:13px; margin-bottom:12px;">Приглашайте друзей и получайте 10% с их пополнений!</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <input readonly value="${refLink}" style="flex:1; min-width:200px; padding:10px; background:var(--bg-3); border:1px solid var(--border); border-radius:8px; color:var(--text-3); font-size:12px;">
            <button class="btn btn--primary btn--sm" onclick="Utils.copyToClipboard('${refLink}')">Копировать</button>
          </div>
        </div>
      ` : ''}

      <h2 style="margin-top:24px;margin-bottom:14px">Товары продавца (${products.length})</h2>
      ${products.length
        ? `<div class="grid grid--products">${products.map(p => Market.productCard(p)).join('')}</div>`
        : `<div class="empty"><div class="empty__icon">📦</div>Нет активных товаров</div>`
      }

      ${reviews.length ? `
        <h2 style="margin-top:24px;margin-bottom:14px">Последние отзывы</h2>
        ${reviews.slice(0, 3).map(r => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <b>${Utils.esc(r.author)}</b>
              <span class="badge badge--gold">${'⭐'.repeat(r.rating)}</span>
            </div>
            <p style="font-size:14px">${Utils.esc(r.text)}</p>
            <div class="muted" style="font-size:12px;margin-top:6px">${Utils.timeAgo(r.date)}</div>
          </div>
        `).join('')}
        <button class="btn btn--ghost btn--block" onclick="Router.go('reviews',{seller:'${Utils.esc(login)}'})">Все отзывы →</button>
      ` : ''}
    `;
  };

  return { render };

})();

Router.register('profile', {
  title: 'Профиль',
  render: (app, params) => Profile.render(app, params),
});