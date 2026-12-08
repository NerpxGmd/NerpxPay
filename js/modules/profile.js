/* ============================================================
   NERXPAY — Профиль (с кастомизацией и заявками)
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

    // Проверяем, есть ли активная заявка у пользователя
    const pendingRequest = State.profileRequests?.find(r => r.userId === user.id && r.status === 'pending');

    app.innerHTML = `
      <div class="profile-head">
        <div class="profile-head__avatar" style="background-image: url('${user.customAvatar || 'none'}'); background-size: cover; background-position: center;">
          ${!user.customAvatar ? Utils.avatarLetter(login) : ''}
        </div>
        <div style="flex:1;min-width:0">
          <h1 style="margin-bottom:6px">
            ${Utils.esc(login)}
            ${user.verified ? '<span class="badge badge--gold" style="margin-left:6px">✓ Проверен</span>' : ''}
            ${user.role === 'admin' ? '<span class="badge badge--red" style="margin-left:6px">ADMIN</span>' : ''}
            ${user.banned ? '<span class="badge badge--red" style="margin-left:6px">BANNED</span>' : ''}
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
          ${isOwn ? `<button class="btn btn--ghost" onclick="Profile.openEditModal()">✏️ Редактировать</button>` : ''}
        </div>
      </div>

      ${pendingRequest ? `
        <div class="card" style="border-color:var(--gold); margin-bottom:16px;">
          <div class="card__title" style="color:var(--gold)">⏳ Заявка на рассмотрении</div>
          <p class="muted">Ваша заявка на изменение профиля находится на проверке у администратора.</p>
        </div>
      ` : ''}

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

  const openEditModal = () => {
    const u = State.user;
    if(!u) return;

    Utils.openModal(`
      <h3 style="margin-bottom:14px">✏️ Редактирование профиля</h3>
      <p class="muted" style="font-size:13px; margin-bottom:16px;">Изменения вступят в силу после проверки администратором.</p>

      <div class="form-row">
        <label>Новый ник (оставьте пустым, чтобы не менять)</label>
        <input id="editNickname" value="${Utils.esc(u.login)}" placeholder="Новый ник">
      </div>

      <div class="form-row">
        <label>Аватарка (загрузить фото)</label>
        <input type="file" id="editAvatarFile" accept="image/*" onchange="Profile.handleAvatarUpload(this)" style="display:none;">
        <div onclick="document.getElementById('editAvatarFile').click()" style="border: 2px dashed var(--border); border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; background: var(--bg-3);">
          <div style="font-size:24px; margin-bottom:8px;">📸</div>
          <div style="font-weight:600; font-size:13px;">Нажмите, чтобы выбрать фото</div>
        </div>
        <div id="avatarPreview" style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
           ${u.pendingAvatar ? `<div style="width:60px; height:60px; border-radius:50%; background-image:url('${u.pendingAvatar}'); background-size:cover; border:2px solid var(--gold);" title="Ожидает проверки"></div>` : ''}
           ${u.customAvatar ? `<div style="width:60px; height:60px; border-radius:50%; background-image:url('${u.customAvatar}'); background-size:cover;"></div>` : ''}
        </div>
      </div>

      <div style="display:flex;gap:8px;justify-content:flex-end; margin-top:20px;">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--primary" onclick="Profile.submitRequest()">Отправить на проверку</button>
      </div>
    `);
  };

  let pendingAvatarBase64 = null;

  const handleAvatarUpload = (input) => {
    const file = input.files[0];
    if(!file) return;

    if(file.size > 2 * 1024 * 1024) {
      toast('Файл слишком большой (макс 2 МБ)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      pendingAvatarBase64 = e.target.result;
      const preview = document.getElementById('avatarPreview');
      if(preview) {
        preview.innerHTML = `<div style="width:60px; height:60px; border-radius:50%; background-image:url('${pendingAvatarBase64}'); background-size:cover; border:2px solid var(--accent);"></div>`;
      }
    };
    reader.readAsDataURL(file);
  };

  const submitRequest = () => {
    const u = State.user;
    if(!u) return;

    const newNickname = document.getElementById('editNickname')?.value.trim();
    const hasNewAvatar = pendingAvatarBase64 !== null;

    if (!newNickname && !hasNewAvatar) {
      toast('Вы ничего не изменили', 'error');
      return;
    }
    if (newNickname === u.login && !hasNewAvatar) {
      toast('Ник не изменился', 'error');
      return;
    }

    // Создаем заявку
    if(!State.profileRequests) State.profileRequests = [];
    
    State.profileRequests.push({
      id: Utils.uid('req_'),
      userId: u.id,
      oldLogin: u.login,
      newLogin: newNickname !== u.login ? newNickname : null,
      newAvatar: pendingAvatarBase64,
      status: 'pending',
      date: Date.now()
    });

    // Уведомление админу
    State.users.filter(x => x.role === 'admin').forEach(admin => {
      Notifications.push(admin.id, {
        type: 'system',
        title: 'Новая заявка на профиль',
        text: `Пользователь ${u.login} запросил изменение профиля.`
      });
    });

    State.save();
    Utils.closeModal();
    toast('Заявка отправлена на проверку', 'success');
    Router.go('profile', { login: u.login });
  };

  return { render, openEditModal, handleAvatarUpload, submitRequest };

})();

Router.register('profile', {
  title: 'Профиль',
  render: (app, params) => Profile.render(app, params),
});