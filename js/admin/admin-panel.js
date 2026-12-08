/* ============================================================
   NERXPAY — Админ-панель (с заявками на профиль)
   ============================================================ */

const AdminPanel = (() => {

  let activeTab = 'dashboard';

  const render = (app) => {
    if(!Auth.isAdmin()){ toast('Доступ запрещён', 'error'); Router.go('home'); return; }

    app.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px">
        <h1>🛡️ Админ-панель</h1>
        <span class="badge badge--red">ADMIN MODE</span>
      </div>

      <div class="tabs" style="margin-bottom:24px">
        <button class="tabs__btn ${activeTab==='dashboard'?'active':''}" onclick="AdminPanel.setTab('dashboard')">📊 Обзор</button>
        <button class="tabs__btn ${activeTab==='moderate'?'active':''}" onclick="AdminPanel.setTab('moderate')">🔍 Модерация ${renderPendingBadge()}</button>
        <button class="tabs__btn ${activeTab==='requests'?'active':''}" onclick="AdminPanel.setTab('requests')">📝 Заявки (Профиль)</button>
        <button class="tabs__btn ${activeTab==='games'?'active':''}" onclick="AdminPanel.setTab('games')">🎮 Игры</button>
        <button class="tabs__btn ${activeTab==='users'?'active':''}" onclick="AdminPanel.setTab('users')">👥 Пользователи</button>
        <button class="tabs__btn ${activeTab==='orders'?'active':''}" onclick="AdminPanel.setTab('orders')">📦 Заказы ${renderDisputeBadge()}</button>
        <button class="tabs__btn ${activeTab==='promo'?'active':''}" onclick="AdminPanel.setTab('promo')">🎁 Промокоды</button>
        <button class="tabs__btn ${activeTab==='stats'?'active':''}" onclick="AdminPanel.setTab('stats')">📈 Статистика</button>
      </div>

      <div id="adminContent"></div>
    `;

    renderTab();
  };

  const renderPendingBadge = () => {
    const count = State.pendingProducts().length;
    return count ? `<span style="background:var(--gold);color:#000;padding:1px 7px;border-radius:8px;font-size:11px;margin-left:6px">${count}</span>` : '';
  };

  const renderDisputeBadge = () => {
    const count = State.orders.filter(o => o.status === 'disputed').length;
    return count ? `<span style="background:var(--red);color:#fff;padding:1px 7px;border-radius:8px;font-size:11px;margin-left:6px">${count}</span>` : '';
  };

  const setTab = (t) => {
    activeTab = t;
    document.querySelectorAll('.tabs__btn').forEach(b => b.classList.remove('active'));
    const tabs = document.querySelectorAll('.tabs__btn');
    const idx = ['dashboard','moderate','requests','games','users','orders','promo','stats'].indexOf(t);
    if(tabs[idx]) tabs[idx].classList.add('active');
    renderTab();
  };

  const renderTab = () => {
    const c = document.getElementById('adminContent');
    if(!c) return;
    switch(activeTab){
      case 'dashboard': c.innerHTML = renderDashboard(); break;
      case 'moderate':  AdminModerate.render(c); break;
      case 'requests':  renderProfileRequests(c); break; // <--- НОВАЯ ВКЛАДКА
      case 'games':     AdminGames.render(c); break;
      case 'users':     AdminUsers.render(c); break;
      case 'orders':    AdminOrders.render(c); break;
      case 'promo':     AdminPromo.render(c); break;
      case 'stats':     AdminStats.render(c); break;
    }
  };

  const renderDashboard = () => {
    const totalUsers = State.users.length;
    const totalProducts = State.products.length;
    const approved = State.products.filter(p => p.status === 'approved').length;
    const pending = State.pendingProducts().length;
    const sold = State.products.filter(p => p.status === 'sold').length;
    const totalOrders = State.orders.length;
    const disputes = State.orders.filter(o => o.status === 'disputed').length;
    const revenue = State.orders.filter(o => o.status === 'completed').reduce((s, o) => s + o.price, 0);
    const commission = Math.round(revenue * 0.05);
    const avgOrder = totalOrders ? Math.round(revenue / Math.max(1, State.orders.filter(o=>o.status==='completed').length)) : 0;

    const recentOrders = State.orders.slice(0, 5);
    const recentUsers = [...State.users].sort((a,b) => b.createdAt - a.createdAt).slice(0, 5);

    return `
      <div class="admin-grid">
        ${statWidget('👥', 'Пользователи', totalUsers, 'accent')}
        ${statWidget('📦', 'Товары', totalProducts, 'blue')}
        ${statWidget('✅', 'Активные', approved, 'green')}
        ${statWidget('⏳', 'На модерации', pending, 'gold')}
        ${statWidget('💰', 'Продано', sold, 'teal')}
        ${statWidget('🛒', 'Заказы', totalOrders, 'accent')}
        ${statWidget('💵', 'Оборот', Utils.formatMoney(revenue) + '₽', 'green')}
        ${statWidget('📊', 'Комиссия 5%', Utils.formatMoney(commission) + '₽', 'gold')}
        ${statWidget('📈', 'Средний чек', Utils.formatMoney(avgOrder) + '₽', 'teal')}
        ${statWidget('⚠️', 'Споры', disputes, disputes ? 'red' : 'green')}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:24px">
        <div class="card">
          <div class="card__title">🛒 Последние заказы</div>
          ${recentOrders.length ? recentOrders.map(o => `
            <div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:8px">
              <div style="min-width:0">
                <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${Utils.esc(o.productTitle)}</div>
                <div class="muted" style="font-size:12px">${Utils.esc(o.buyer)} → ${Utils.esc(o.seller)}</div>
              </div>
              <div style="text-align:right;white-space:nowrap">
                <div style="font-weight:700;color:var(--teal);font-size:14px">${Utils.formatMoney(o.price)}₽</div>
                <span class="badge badge--${ORDER_STATUS[o.status]?.badge||'accent'}" style="font-size:10px">${ORDER_STATUS[o.status]?.name||o.status}</span>
              </div>
            </div>
          `).join('') : '<div class="empty" style="padding:20px">Нет заказов</div>'}
        </div>

        <div class="card">
          <div class="card__title">👥 Новые пользователи</div>
          ${recentUsers.map(u => `
            <div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px">
              <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px">${Utils.avatarLetter(u.login)}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:600;font-size:13px">${Utils.esc(u.login)}</div>
                <div class="muted" style="font-size:11px">${Utils.timeAgo(u.createdAt)}</div>
              </div>
              ${u.role === 'admin' ? '<span class="badge badge--red" style="font-size:10px">ADMIN</span>' : ''}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-top:16px;border-color:var(--accent)">
        <div class="card__title">⚡ Быстрые действия</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn--primary btn--sm" onclick="AdminPanel.setTab('moderate')">🔍 Модерация</button>
          <button class="btn btn--sm" onclick="AdminPanel.setTab('games')">+ Игра</button>
          <button class="btn btn--sm" onclick="AdminPanel.setTab('promo')">+ Промокод</button>
          <button class="btn btn--sm" onclick="AdminPanel.setTab('orders')">⚠️ Споры</button>
          <button class="btn btn--sm" onclick="AdminPanel.massNotify()">📢 Рассылка всем</button>
          <button class="btn btn--red btn--sm" onclick="AdminPanel.resetAll()">⚠️ Сброс данных</button>
        </div>
      </div>
    `;
  };

  // --- НОВАЯ ФУНКЦИЯ ДЛЯ ЗАЯВОК НА ПРОФИЛЬ ---
  const renderProfileRequests = (c) => {
    const requests = (State.profileRequests || []).filter(r => r.status === 'pending');
    
    if (!requests.length) {
      c.innerHTML = `<div class="empty"><div class="empty__icon">🎉</div>Нет активных заявок на изменение профиля</div>`;
      return;
    }

    c.innerHTML = requests.map(req => {
      const u = State.getUser(req.oldLogin);
      if (!u) return '';
      return `
        <div class="card" style="margin-bottom:12px; border-color:var(--gold)">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <div style="font-weight:700; font-size:16px;">Заявка от: ${Utils.esc(req.oldLogin)}</div>
              <div class="muted" style="font-size:12px;">${Utils.formatDate(req.date)}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn--green btn--sm" onclick="AdminPanel.approveProfileRequest('${req.id}')">✅ Одобрить</button>
              <button class="btn btn--red btn--sm" onclick="AdminPanel.rejectProfileRequest('${req.id}')">❌ Отклонить</button>
            </div>
          </div>
          
          <div style="display:flex; gap:20px; margin-top:16px; align-items:center; flex-wrap:wrap;">
            <div>
              <div class="muted" style="font-size:12px; margin-bottom:4px;">Текущий ник:</div>
              <div style="font-weight:600;">${Utils.esc(req.oldLogin)}</div>
            </div>
            ${req.newLogin ? `
              <div style="font-size:20px;">→</div>
              <div>
                <div class="muted" style="font-size:12px; margin-bottom:4px; color:var(--green)">Новый ник:</div>
                <div style="font-weight:600; color:var(--green);">${Utils.esc(req.newLogin)}</div>
              </div>
            ` : ''}
          </div>

          ${req.newAvatar ? `
            <div style="margin-top:16px;">
              <div class="muted" style="font-size:12px; margin-bottom:8px;">Новая аватарка:</div>
              <div style="width:80px; height:80px; border-radius:50%; background-image:url('${req.newAvatar}'); background-size:cover; border:2px solid var(--accent);"></div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  };

  const approveProfileRequest = (reqId) => {
    const req = State.profileRequests.find(r => r.id === reqId);
    if (!req) return;
    const u = State.getUser(req.oldLogin);
    if (!u) return;

    Utils.confirmModal(
      'Одобрить заявку?',
      `Изменения для ${req.oldLogin} будут применены.`,
      () => {
        // Применяем изменения
        if (req.newLogin) {
          // Проверка, не занят ли новый ник
          if (State.getUser(req.newLogin)) {
            toast('Новый ник уже занят!', 'error');
            return;
          }
          u.login = req.newLogin;
        }
        if (req.newAvatar) {
          u.customAvatar = req.newAvatar;
        }

        req.status = 'approved';
        State.save();

        Notifications.push(u.id, {
          type: 'success',
          title: 'Профиль обновлен',
          text: 'Ваша заявка на изменение профиля одобрена администратором.'
        });

        toast('Заявка одобрена', 'success');
        renderTab();
      }
    );
  };

  const rejectProfileRequest = (reqId) => {
    const req = State.profileRequests.find(r => r.id === reqId);
    if (!req) return;
    const u = State.getUser(req.oldLogin);

    Utils.confirmModal(
      'Отклонить заявку?',
      'Пользователь получит уведомление об отказе.',
      () => {
        req.status = 'rejected';
        State.save();

        if (u) {
          Notifications.push(u.id, {
            type: 'warning',
            title: 'Заявка отклонена',
            text: 'Ваша заявка на изменение профиля была отклонена администратором.'
          });
        }

        toast('Заявка отклонена', 'error');
        renderTab();
      },
      { danger: true, confirmText: 'Отклонить' }
    );
  };

  const statWidget = (icon, label, value, color) => {
    return `<div class="admin-widget" style="border-color:var(--${color === 'accent' ? 'accent' : color === 'blue' ? 'blue' : color === 'green' ? 'green' : color === 'gold' ? 'gold' : color === 'teal' ? 'teal' : 'red'})">
      <div class="admin-widget__icon">${icon}</div>
      <div class="admin-widget__value">${value}</div>
      <div class="admin-widget__label">${label}</div>
    </div>`;
  };

  const massNotify = () => {
    Utils.promptModal('Рассылка всем', 'Введите текст уведомления для всех пользователей', (text) => {
      if(!text) return;
      State.users.forEach(u => {
        Notifications.push(u.id, {
          type: 'system',
          title: '📢 Сообщение от администрации',
          text: text
        });
      });
      toast('Рассылка отправлена', 'success');
    });
  };

  const resetAll = () => {
    Utils.confirmModal(
      'Сбросить ВСЕ данные?',
      'Будут удалены все пользователи, товары, заказы и вернутся демо-данные. Это действие необратимо.',
      () => {
        DB.resetAll();
        State.load();
        toast('Данные сброшены', 'success');
        Router.go('home');
      },
      {danger: true, confirmText: 'Сбросить'}
    );
  };

  const deleteProductFromPage = (productId) => {
    Utils.confirmModal(
      'Удалить товар?',
      'Вы уверены, что хотите удалить этот товар? Действие необратимо.',
      () => {
        State.removeProduct(productId);
        toast('Товар удалён', 'success');
        if (State.lastPage === 'product') {
          Router.go('market');
        } else {
          Router.go(State.lastPage, State.lastParams, true);
        }
      },
      { danger: true, confirmText: 'Удалить' }
    );
  };

  return { render, setTab, resetAll, massNotify, deleteProductFromPage, approveProfileRequest, rejectProfileRequest };

})();

Router.register('admin', {
  title: 'Админ-панель',
  render: (app) => AdminPanel.render(app),
});