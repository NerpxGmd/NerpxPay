/* ============================================================
   NERXPAY — Все заказы + разбор споров
   ============================================================ */

const AdminOrders = (() => {

  let filter = 'all';

  const render = (c) => {
    let list = filter === 'all' ? State.orders : State.orders.filter(o => o.status === filter);

    const counts = {
      all: State.orders.length,
      pending: State.orders.filter(o => o.status === 'pending').length,
      completed: State.orders.filter(o => o.status === 'completed').length,
      disputed: State.orders.filter(o => o.status === 'disputed').length,
      cancelled: State.orders.filter(o => o.status === 'cancelled').length,
    };

    c.innerHTML = `
      <div class="tabs" style="margin-bottom:16px">
        <button class="tabs__btn ${filter==='all'?'active':''}" onclick="AdminOrders.setFilter('all')">Все (${counts.all})</button>
        <button class="tabs__btn ${filter==='pending'?'active':''}" onclick="AdminOrders.setFilter('pending')">⏳ Ожидают (${counts.pending})</button>
        <button class="tabs__btn ${filter==='completed'?'active':''}" onclick="AdminOrders.setFilter('completed')">✅ Завершены (${counts.completed})</button>
        <button class="tabs__btn ${filter==='disputed'?'active':''}" onclick="AdminOrders.setFilter('disputed')">⚠️ Споры (${counts.disputed})</button>
        <button class="tabs__btn ${filter==='cancelled'?'active':''}" onclick="AdminOrders.setFilter('cancelled')">❌ Отменены (${counts.cancelled})</button>
      </div>

      ${list.length
        ? list.map(o => orderCard(o)).join('')
        : `<div class="empty">Заказов нет</div>`
      }
    `;
  };

  const orderCard = (o) => {
    const st = ORDER_STATUS[o.status] || {name: o.status, badge: 'accent'};
    const g = State.getGame(o.gameId) || {icon:'❓'};
    return `
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div style="flex:1;min-width:200px">
            <div style="font-weight:700;margin-bottom:4px">${g.icon} ${Utils.esc(o.productTitle)}</div>
            <div class="muted" style="font-size:13px">
              #${o.id.slice(-8)} · ${Utils.formatDate(o.createdAt)}
            </div>
            <div class="muted" style="font-size:13px;margin-top:6px">
              Покупатель: <b style="color:var(--text)">${Utils.esc(o.buyer)}</b> →
              Продавец: <b style="color:var(--text)">${Utils.esc(o.seller)}</b>
            </div>
          </div>
          <div style="text-align:right">
            <div class="price">${Utils.formatMoney(o.price)}₽</div>
            <span class="badge badge--${st.badge}" style="margin-top:6px">${st.name}</span>
          </div>
        </div>

        ${o.status === 'disputed' ? `
          <div class="order-issue" style="border-color:var(--red);margin-top:12px">
            <div class="order-issue__title" style="color:var(--red)">⚠️ СПОР: ${Utils.esc(o.disputeReason || 'не указана')}</div>
            <div class="muted" style="font-size:12px;margin-top:6px">Открыт ${Utils.timeAgo(o.disputeOpenedAt)}</div>
          </div>
        ` : ''}

        <div class="admin-row__actions" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
          ${o.status === 'disputed' ? `
            <button class="btn btn--green btn--sm" onclick="AdminOrders.resolveDispute('${o.id}','buyer')">↩️ В пользу покупателя</button>
            <button class="btn btn--primary btn--sm" onclick="AdminOrders.resolveDispute('${o.id}','seller')">✅ В пользу продавца</button>
          ` : ''}
          ${o.status === 'pending' ? `
            <button class="btn btn--red btn--sm" onclick="AdminOrders.cancel('${o.id}')">Отменить с возвратом</button>
          ` : ''}
          <button class="btn btn--ghost btn--sm" onclick="Router.go('chat',{user:'${Utils.esc(o.buyer)}'})">💬 Покупателю</button>
          <button class="btn btn--ghost btn--sm" onclick="Router.go('chat',{user:'${Utils.esc(o.seller)}'})">💬 Продавцу</button>
        </div>
      </div>
    `;
  };

  const setFilter = (f) => { filter = f; render(document.getElementById('adminContent')); };

  const resolveDispute = (id, side) => {
    const o = State.getOrder(id);
    if(!o) return;
    Utils.confirmModal(
      'Разрешить спор?',
      side === 'buyer'
        ? `Деньги (${Utils.formatPrice(o.price)}) вернутся покупателю ${o.buyer}.`
        : `Деньги (${Utils.formatPrice(o.price)}) перейдут продавцу ${o.seller} с комиссией 5%.`,
      () => {
        if(side === 'buyer'){
          const buyer = State.users.find(u => u.id === o.buyerId);
          if(buyer){
            State.updateUser(buyer.id, {balance: buyer.balance + o.price});
            State.addTransaction({
              userId: buyer.id, type: 'refund', amount: o.price,
              description: `Спор разрешён в вашу пользу`,
              orderId: o.id,
            });
          }
          o.status = 'refunded';
        } else {
          const seller = State.getUser(o.seller);
          if(seller){
            const fee = Math.round(o.price * 0.05);
            const net = o.price - fee;
            State.updateUser(seller.id, {balance: seller.balance + net, dealsCount: (seller.dealsCount||0)+1});
            State.addTransaction({
              userId: seller.id, type: 'sale', amount: net,
              description: `Спор решён в вашу пользу (комиссия ${fee}₽)`,
              orderId: o.id,
            });
          }
          o.status = 'completed';
        }
        o.resolvedAt = Date.now();
        State.updateOrder(id, o);

        Notifications.push(o.buyerId, {
          type: 'warning',
          title: 'Спор разрешён',
          text: side === 'buyer' ? 'Возврат средств выполнен.' : 'Спор решён в пользу продавца.',
        });

        toast('Спор разрешён', 'success');
        render(document.getElementById('adminContent'));
      },
      {confirmText: 'Разрешить'}
    );
  };

  const cancel = (id) => {
    const o = State.getOrder(id);
    if(!o) return;
    Utils.confirmModal('Отменить заказ?', 'Средства вернутся покупателю.', () => {
      const buyer = State.users.find(u => u.id === o.buyerId);
      if(buyer){
        State.updateUser(buyer.id, {balance: buyer.balance + o.price});
        State.addTransaction({
          userId: buyer.id, type: 'refund', amount: o.price,
          description: `Отмена заказа админом`,
          orderId: o.id,
        });
      }
      o.status = 'cancelled';
      State.updateOrder(id, o);
      const p = State.getProduct(o.productId);
      if(p) State.updateProduct(p.id, {status: 'approved'});
      toast('Заказ отменён', 'success');
      render(document.getElementById('adminContent'));
    }, {danger:true, confirmText:'Отменить'});
  };

  return { render, setFilter, resolveDispute, cancel };

})();