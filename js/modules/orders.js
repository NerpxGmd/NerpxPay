/* ============================================================
   NERXPAY — Заказы (покупателя и продавца)
   ============================================================ */

const Orders = (() => {

  let activeTab = 'buying';
  let statusFilter = 'all';

  const render = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    app.innerHTML = `
      <h1>Заказы</h1>

      <div class="tabs" style="margin-bottom:18px">
        <button class="tabs__btn ${activeTab==='buying'?'active':''}" onclick="Orders.setTab('buying')">
          🛒 Мои покупки (${State.getUserOrders(u.id).length})
        </button>
        <button class="tabs__btn ${activeTab==='selling'?'active':''}" onclick="Orders.setTab('selling')">
          💰 Мои продажи (${State.getSellerOrders(u.login).length})
        </button>
      </div>

      <div id="ordersContent"></div>
    `;

    renderList();
  };

  const setTab = (t) => {
    activeTab = t;
    renderList();
    document.querySelectorAll('.tabs__btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tabs__btn')[t === 'buying' ? 0 : 1]?.classList.add('active');
  };

  const setStatus = (s) => { statusFilter = s; renderList(); };

  const renderList = () => {
    const content = document.getElementById('ordersContent');
    if(!content) return;

    const u = State.user;
    let list = activeTab === 'buying'
      ? State.getUserOrders(u.id)
      : State.getSellerOrders(u.login);

    if(statusFilter !== 'all'){
      list = list.filter(o => o.status === statusFilter);
    }

    content.innerHTML = `
      <div class="tabs" style="margin-bottom:16px">
        <button class="tabs__btn ${statusFilter==='all'?'active':''}" onclick="Orders.setStatus('all')">Все</button>
        <button class="tabs__btn ${statusFilter==='pending'?'active':''}" onclick="Orders.setStatus('pending')">⏳ Ожидают</button>
        <button class="tabs__btn ${statusFilter==='completed'?'active':''}" onclick="Orders.setStatus('completed')">✅ Завершённые</button>
        <button class="tabs__btn ${statusFilter==='disputed'?'active':''}" onclick="Orders.setStatus('disputed')">⚠️ Споры</button>
      </div>

      ${list.length
        ? list.map(o => orderCard(o)).join('')
        : `<div class="empty"><div class="empty__icon">📦</div>Заказов нет</div>`
      }
    `;
  };

  const orderCard = (o) => {
    const g = State.getGame(o.gameId) || {name:'Game', icon:'🎮'};
    const isBuyer = activeTab === 'buying';
    const status = ORDER_STATUS[o.status] || {name: o.status, badge: 'accent'};

    // Формируем картинку игры
    let imgUrl = g.img;
    if (!imgUrl && g.appid) {
      imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
    }

    return `
      <div class="order-card">
        <div class="order-head">
          
          <!-- ВЫВОДИМ КАРТИНКУ ИЛИ БУКВЫ, ЕСЛИ КАРТИНКИ НЕТ -->
          <div style="width:48px; height:48px; border-radius:12px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:16px; font-weight:bold; color:var(--accent-2);">
            ${imgUrl 
              ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
              : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
            }
          </div>

          <div style="flex:1;min-width:0">
            <div style="font-weight:700;margin-bottom:4px">${Utils.esc(o.productTitle)}</div>
            <div class="muted" style="font-size:13px">
              ${isBuyer ? 'Продавец:' : 'Покупатель:'} <b style="color:var(--text)">${Utils.esc(isBuyer ? o.seller : o.buyer)}</b>
              · ${Utils.formatDate(o.createdAt)}
            </div>
          </div>
          <div style="text-align:right">
            <div class="price" style="font-size:20px">${Utils.formatMoney(o.price)} ₽</div>
            <span class="badge badge--${status.badge}">${status.name}</span>
          </div>
        </div>

        ${o.status === 'pending' && o.issueData ? `
          <div class="order-issue">
            <div class="order-issue__title">🤖 Данные от продавца:</div>
            <pre class="order-issue__data">${Utils.esc(o.issueData)}</pre>
          </div>
        ` : ''}

        ${o.status === 'disputed' ? `
          <div class="order-issue" style="border-color:var(--red)">
            <div class="order-issue__title" style="color:var(--red)">⚠️ Открыт спор</div>
            <div class="muted" style="font-size:13px">Причина: ${Utils.esc(o.disputeReason || 'не указана')}</div>
            <div class="muted" style="font-size:12px;margin-top:6px">Модератор рассмотрит обращение в течение 24 часов.</div>
          </div>
        ` : ''}

        <div class="order-actions">
          ${isBuyer && o.status === 'pending' ? `
            <button class="btn btn--green btn--sm" onclick="Escrow.confirmReceipt('${o.id}')">✅ Подтвердить получение</button>
            <button class="btn btn--red btn--sm" onclick="Escrow.openDispute('${o.id}')">⚠️ Открыть спор</button>
            <button class="btn btn--ghost btn--sm" onclick="Escrow.cancelOrder('${o.id}')">Отменить</button>
          ` : ''}
          ${!isBuyer && o.status === 'pending' ? `
            <button class="btn btn--primary btn--sm" onclick="Orders.issueManually('${o.id}')">📦 Выдать товар</button>
          ` : ''}
          <button class="btn btn--ghost btn--sm" onclick="Router.go('chat',{user:'${Utils.esc(isBuyer?o.seller:o.buyer)}'})">💬 Чат</button>
          ${isBuyer && o.status === 'completed' ? `
            <button class="btn btn--gold btn--sm" onclick="Reviews.leaveFor('${o.id}')">⭐ Оставить отзыв</button>
          ` : ''}
          <button class="btn btn--ghost btn--sm" onclick="Router.go('product',{id:'${o.productId}'})">Товар</button>
        </div>
      </div>
    `;
  };

  const issueManually = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o) return;

    Utils.promptModal(
      'Выдать товар',
      'Введите данные для покупателя (логин/пароль/ключ)',
      (data) => {
        o.issueData = data;
        o.issuedAt = Date.now();
        State.updateOrder(orderId, o);

        const chatKey = [o.buyer, o.seller].sort().join('|');
        if(!State.chats[chatKey]) State.chats[chatKey] = [];
        State.chats[chatKey].push({
          from: o.seller,
          text: '📦 Выдача по заказу:\n\n' + data,
          date: Date.now(),
        });
        State.save();

        Notifications.push(o.buyerId, {
          type: 'order',
          title: 'Товар выдан',
          text: 'Продавец выдал товар. Проверьте и подтвердите получение.',
        });

        toast('Товар выдан', 'success');
        renderList();
      }
    );
  };

  return { render, setTab, setStatus, issueManually };

})();

Router.register('orders', {
  title: 'Заказы',
  render: (app) => Orders.render(app),
});