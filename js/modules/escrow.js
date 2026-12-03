/* ============================================================
   NERXPAY — Гарант (Escrow)
   Деньги замораживаются до подтверждения получения товара
   ============================================================ */

const Escrow = (() => {

  /* ---------- Создание чекаута ---------- */
  const startCheckout = (productId) => {
    if(!State.user){ toast('Войдите в аккаунт', 'error'); Router.go('auth'); return; }
    const p = State.getProduct(productId);
    if(!p){ toast('Товар не найден', 'error'); return; }
    if(p.status !== 'approved'){ toast('Товар недоступен', 'error'); return; }
    if(p.seller === State.user.login){ toast('Нельзя купить свой товар', 'error'); return; }
    if(State.user.balance < p.price){
      Utils.openModal(`
        <h3 style="margin-bottom:12px">Недостаточно средств</h3>
        <p class="muted" style="margin-bottom:16px">На вашем балансе ${Utils.formatPrice(State.user.balance)}, а товар стоит ${Utils.formatPrice(p.price)}. Пополните кошелёк.</p>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn" onclick="Utils.closeModal()">Отмена</button>
          <button class="btn btn--primary" onclick="Utils.closeModal();Router.go('wallet')">Пополнить</button>
        </div>
      `);
      return;
    }

    Utils.openModal(`
      <h3 style="margin-bottom:16px">🛡️ Безопасная покупка</h3>
      <div class="card card--flat" style="margin-bottom:14px">
        <div style="font-weight:700;margin-bottom:6px">${Utils.esc(p.title)}</div>
        <div class="muted" style="font-size:13px">Продавец: ${Utils.esc(p.seller)}</div>
        <div class="price" style="font-size:22px;margin-top:8px">${Utils.formatPrice(p.price)}</div>
      </div>
      <div class="muted" style="font-size:13px;line-height:1.6;margin-bottom:16px">
        <b style="color:var(--text)">Как это работает:</b><br>
        1. Деньги замораживаются на счёте NerpxPay<br>
        2. Продавец получает доступ к выдаче товара<br>
        3. Вы подтверждаете получение<br>
        4. Деньги переводятся продавцу
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--green" onclick="Escrow.confirmPurchase('${p.id}')">Оплатить ${Utils.formatPrice(p.price)}</button>
      </div>
    `);
  };

  /* ---------- Подтверждение покупки ---------- */
  const confirmPurchase = (productId) => {
    Utils.closeModal();
    const p = State.getProduct(productId);
    if(!p) return;
    const buyer = State.user;
    if(!buyer || buyer.balance < p.price){ toast('Ошибка', 'error'); return; }

    // Заморозка средств
    State.updateUser(buyer.id, {balance: buyer.balance - p.price});

    // Создание заказа
    const order = {
      id: Utils.uid('o_'),
      productId: p.id,
      productTitle: p.title,
      gameId: p.gameId,
      price: p.price,
      buyerId: buyer.id,
      buyer: buyer.login,
      seller: p.seller,
      status: 'pending',
      escrow: true,
      createdAt: Date.now(),
      issuedAt: null,
      completedAt: null,
      template: p.template || '',
      issueData: null,
    };
    State.addOrder(order);

    // Транзакция
    State.addTransaction({
      userId: buyer.id,
      type: 'purchase',
      amount: -p.price,
      description: 'Покупка: ' + p.title,
      orderId: order.id,
    });

    // Товар → "продан" (снимаем с маркета)
    State.updateProduct(p.id, {status: 'sold'});

    // Уведомления
    Notifications.pushToCurrent({
      type: 'order',
      title: 'Заказ создан',
      text: `Товар «${p.title}» оплачен. Ожидайте выдачу от продавца.`,
    });

    const sellerUser = State.getUser(p.seller);
    if(sellerUser){
      Notifications.push(sellerUser.id, {
        type: 'order',
        title: 'Новый заказ',
        text: `${buyer.login} купил «${p.title}» за ${Utils.formatPrice(p.price)}. Выдайте товар.`,
      });
    }

    // Автовыдача, если включена
    if(p.autoIssue && p.template){
      setTimeout(() => autoIssue(order.id), 800);
    }

    toast('Заказ создан! Деньги заморожены', 'success');
    Router.go('orders');
  };

  /* ---------- Автовыдача ---------- */
  const autoIssue = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending') return;
    const p = State.getProduct(o.productId);
    if(!p) return;

    const text = issueTemplate(p, o);
    o.issueData = text;
    o.issuedAt = Date.now();
    State.updateOrder(orderId, o);

    // В чат
    const chatKey = [o.buyer, o.seller].sort().join('|');
    if(!State.chats[chatKey]) State.chats[chatKey] = [];
    State.chats[chatKey].push({
      from: o.seller,
      text: '🤖 Автовыдача по заказу #' + orderId.slice(-6) + ':\n\n' + text,
      date: Date.now(),
      system: true,
    });
    State.save();

    Notifications.push(o.buyerId, {
      type: 'order',
      title: 'Товар выдан',
      text: 'Проверьте чат — данные для получения товара отправлены.',
    });

    toast('Товар выдан автоматически', 'success');
  };

  /* ---------- Шаблон выдачи ---------- */
  const issueTemplate = (product, order) => {
    const tpl = product.template || 'Спасибо за покупку! Товар выдан.';
    return tpl
      .replace(/{login}/g, generateFakeLogin())
      .replace(/{password}/g, generateFakePassword())
      .replace(/{email}/g, generateFakeEmail())
      .replace(/{emailpass}/g, generateFakePassword())
      .replace(/{key}/g, generateFakeKey())
      .replace(/{orderId}/g, order.id.slice(-8));
  };

  const generateFakeLogin = () => 'player' + Utils.randomInt(10000, 99999);
  const generateFakePassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let out = '';
    for(let i = 0; i < 12; i++) out += chars[Utils.randomInt(0, chars.length - 1)];
    return out;
  };
  const generateFakeEmail = () => 'acc' + Utils.randomInt(1000, 9999) + '@mail.ru';
  const generateFakeKey = () => {
    const seg = () => {
      let s = '';
      for(let i = 0; i < 4; i++) s += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Utils.randomInt(0, 35)];
      return s;
    };
    return `${seg()}-${seg()}-${seg()}-${seg()}`;
  };

  /* ---------- Подтверждение получения ---------- */
  const confirmReceipt = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending'){ toast('Заказ недоступен', 'error'); return; }
    if(!State.user || State.user.id !== o.buyerId){ toast('Нет доступа', 'error'); return; }

    Utils.confirmModal(
      'Подтвердить получение?',
      'Деньги будут переведены продавцу. Подтверждайте только если товар получен и работает.',
      () => {
        o.status = 'completed';
        o.completedAt = Date.now();
        State.updateOrder(orderId, o);

        // Перевод продавцу (с комиссией 5%)
        const seller = State.getUser(o.seller);
        if(seller){
          const fee = Math.round(o.price * 0.05);
          const net = o.price - fee;
          State.updateUser(seller.id, {
            balance: seller.balance + net,
            dealsCount: (seller.dealsCount || 0) + 1,
          });
          State.addTransaction({
            userId: seller.id,
            type: 'sale',
            amount: net,
            description: `Продажа: ${o.productTitle} (комиссия ${fee}₽)`,
            orderId: o.id,
          });
          Notifications.push(seller.id, {
            type: 'money',
            title: 'Деньги зачислены',
            text: `+${Utils.formatPrice(net)} за заказ «${o.productTitle}».`,
          });
        }

        // Покупателю — возможность оставить отзыв
        Notifications.push(o.buyerId, {
          type: 'review',
          title: 'Оставьте отзыв',
          text: `Поделитесь впечатлением о продавце ${o.seller}.`,
        });

        toast('Получение подтверждено. Спасибо!', 'success');
        Router.go('orders');
      }
    );
  };

  /* ---------- Открыть спор ---------- */
  const openDispute = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending'){ toast('Заказ недоступен', 'error'); return; }
    if(!State.user || State.user.id !== o.buyerId){ toast('Нет доступа', 'error'); return; }

    Utils.promptModal(
      'Открыть спор',
      'Опишите проблему (товар не соответствует, не получен и т.д.)',
      (reason) => {
        o.status = 'disputed';
        o.disputeReason = reason;
        o.disputeOpenedAt = Date.now();
        State.updateOrder(orderId, o);

        // Уведомление админам
        State.users.filter(u => u.role === 'admin').forEach(admin => {
          Notifications.push(admin.id, {
            type: 'warning',
            title: 'Открыт спор',
            text: `Заказ #${o.id.slice(-6)}: ${reason}`,
          });
        });

        toast('Спор открыт. Модератор разберётся.', 'success');
        Router.go('orders');
      }
    );
  };

  /* ---------- Отмена заказа ---------- */
  const cancelOrder = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending'){ toast('Нельзя отменить', 'error'); return; }

    Utils.confirmModal(
      'Отменить заказ?',
      'Деньги будут возвращены на ваш баланс.',
      () => {
        // Возврат покупателю
        const buyer = State.users.find(u => u.id === o.buyerId);
        if(buyer){
          State.updateUser(buyer.id, {balance: buyer.balance + o.price});
          State.addTransaction({
            userId: buyer.id,
            type: 'refund',
            amount: o.price,
            description: `Возврат по заказу #${o.id.slice(-6)}`,
            orderId: o.id,
          });
        }

        o.status = 'cancelled';
        State.updateOrder(orderId, o);

        // Товар обратно
        const p = State.getProduct(o.productId);
        if(p) State.updateProduct(p.id, {status: 'approved'});

        toast('Заказ отменён. Средства возвращены.', 'success');
        Router.go('orders');
      }
    );
  };

  return {
    startCheckout,
    confirmPurchase,
    autoIssue,
    issueTemplate,
    confirmReceipt,
    openDispute,
    cancelOrder,
  };

})();