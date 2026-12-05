/* ============================================================
   NERXPAY — Гарант (с поддержкой аукционов и stock)
   ============================================================ */

const Escrow = (() => {

  const startCheckout = (productId) => {
    if(!State.user){ toast('Войдите в аккаунт', 'error'); Router.go('auth'); return; }
    const p = State.getProduct(productId);
    if(!p){ toast('Товар не найден', 'error'); return; }
    if(p.status !== 'approved'){ toast('Товар недоступен', 'error'); return; }
    if(p.seller === State.user.login){ toast('Нельзя купить свой товар', 'error'); return; }
    
    // ПРОВЕРКА АУКЦИОНА
    if (p.isAuction && p.auctionEnds && p.auctionEnds <= Date.now()) {
      toast('Этот аукцион уже завершен', 'error');
      return;
    }

    let finalPrice = p.price;
    if (p.isAuction) {
      if (!p.buyout) { toast('Это аукцион. Делайте ставку!', 'error'); return; }
      finalPrice = p.buyout;
    }

    if(State.user.balance < finalPrice){
      Utils.openModal(`
        <h3 style="margin-bottom:12px">Недостаточно средств</h3>
        <p class="muted" style="margin-bottom:16px">На вашем балансе ${Utils.formatPrice(State.user.balance)}, а товар стоит ${Utils.formatPrice(finalPrice)}.</p>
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
        <div class="price" style="font-size:22px;margin-top:8px">${Utils.formatPrice(finalPrice)}</div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--green" onclick="Escrow.confirmPurchase('${p.id}', ${finalPrice})">Оплатить ${Utils.formatPrice(finalPrice)}</button>
      </div>
    `);
  };

  const confirmPurchase = (productId, finalPrice) => {
    Utils.closeModal();
    const p = State.getProduct(productId);
    if(!p) return;
    const buyer = State.user;
    if(!buyer || buyer.balance < finalPrice){ toast('Ошибка', 'error'); return; }

    if (p.isAuction && p.auctionEnds && p.auctionEnds <= Date.now()) {
      toast('Этот аукцион уже завершен', 'error');
      return;
    }

    State.updateUser(buyer.id, {balance: buyer.balance - finalPrice});

    const order = {
      id: Utils.uid('o_'),
      productId: p.id, // <-- ВАЖНО: сохраняем ID товара
      productTitle: p.title,
      gameId: p.gameId,
      price: finalPrice,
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

    State.addTransaction({
      userId: buyer.id, type: 'purchase', amount: -finalPrice,
      description: 'Покупка: ' + p.title, orderId: order.id,
    });

    if (p.isAuction) {
      State.updateProduct(p.id, {status: 'sold'});
    } else if (p.type === 'account' || p.type === 'item') {
      const currentStock = p.stock !== undefined ? p.stock : 1;
      if (currentStock > 1) {
        State.updateProduct(p.id, { stock: currentStock - 1 });
      } else {
        State.updateProduct(p.id, {status: 'sold'});
      }
    }

    if(window.Notifications) Notifications.pushToCurrent({ type: 'order', title: 'Заказ создан', text: `Товар «${p.title}» оплачен.` });

    const sellerUser = State.getUser(p.seller);
    if(sellerUser){
      Notifications.push(sellerUser.id, { type: 'order', title: 'Новый заказ', text: `${buyer.login} купил «${p.title}».` });
    }

    if(p.autoIssue && p.template){
      setTimeout(() => autoIssue(order.id), 800);
    }

    toast('Заказ создан! Деньги заморожены', 'success');
    Router.go('orders');
  };

  const autoIssue = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending') return;
    const p = State.getProduct(o.productId);
    if(!p) return;

    const text = issueTemplate(p, o);
    o.issueData = text;
    o.issuedAt = Date.now();
    State.updateOrder(orderId, o);

    const chatKey = [o.buyer, o.seller].sort().join('|');
    if(!State.chats[chatKey]) State.chats[chatKey] = [];
    State.chats[chatKey].push({
      from: o.seller,
      text: '🤖 Автовыдача по заказу #' + orderId.slice(-6) + ':\n\n' + text,
      date: Date.now(),
      system: true,
    });
    State.save();

    Notifications.push(o.buyerId, { type: 'order', title: 'Товар выдан', text: 'Проверьте чат — данные отправлены.' });
    toast('Товар выдан автоматически', 'success');
  };

  const issueTemplate = (product, order) => {
    const tpl = product.template || 'Спасибо за покупку! Товар выдан.';
    return tpl
      .replace(/{login}/g, 'player' + Utils.randomInt(10000, 99999))
      .replace(/{password}/g, 'pass' + Utils.randomInt(100000, 999999))
      .replace(/{email}/g, 'acc' + Utils.randomInt(1000, 9999) + '@mail.ru')
      .replace(/{emailpass}/g, 'pass' + Utils.randomInt(100000, 999999))
      .replace(/{key}/g, 'XXXX-XXXX-XXXX-XXXX')
      .replace(/{orderId}/g, order.id.slice(-8));
  };

  const confirmReceipt = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending'){ toast('Заказ недоступен', 'error'); return; }
    if(!State.user || State.user.id !== o.buyerId){ toast('Нет доступа', 'error'); return; }

    Utils.confirmModal('Подтвердить получение?', 'Деньги будут переведены продавцу.', () => {
      o.status = 'completed';
      o.completedAt = Date.now();
      State.updateOrder(orderId, o);

      const seller = State.getUser(o.seller);
      if(seller){
        const fee = Math.round(o.price * 0.05);
        const net = o.price - fee;
        State.updateUser(seller.id, { balance: seller.balance + net, dealsCount: (seller.dealsCount || 0) + 1 });
        State.addTransaction({ userId: seller.id, type: 'sale', amount: net, description: `Продажа: ${o.productTitle}`, orderId: o.id });
        Notifications.push(seller.id, { type: 'money', title: 'Деньги зачислены', text: `+${Utils.formatPrice(net)} за заказ.` });
      }

      // Уведомление покупателю с просьбой оставить отзыв (и указываем ID товара в тексте)
      Notifications.push(o.buyerId, { 
        type: 'review', 
        title: 'Оставьте отзыв', 
        text: `Поделитесь впечатлением о товаре «${o.productTitle}» и продавце ${o.seller}.` 
      });
      
      toast('Получение подтверждено. Спасибо!', 'success');
      Router.go('orders');
    });
  };

  const openDispute = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending'){ toast('Заказ недоступен', 'error'); return; }
    if(!State.user || State.user.id !== o.buyerId){ toast('Нет доступа', 'error'); return; }

    Utils.promptModal('Открыть спор', 'Опишите проблему', (reason) => {
      o.status = 'disputed';
      o.disputeReason = reason;
      o.disputeOpenedAt = Date.now();
      State.updateOrder(orderId, o);

      State.users.filter(u => u.role === 'admin').forEach(admin => {
        Notifications.push(admin.id, { type: 'warning', title: 'Открыт спор', text: `Заказ #${o.id.slice(-6)}: ${reason}` });
      });

      toast('Спор открыт. Модератор разберётся.', 'success');
      Router.go('orders');
    });
  };

  const cancelOrder = (orderId) => {
    const o = State.getOrder(orderId);
    if(!o || o.status !== 'pending'){ toast('Нельзя отменить', 'error'); return; }

    Utils.confirmModal('Отменить заказ?', 'Деньги будут возвращены на ваш баланс.', () => {
      const buyer = State.users.find(u => u.id === o.buyerId);
      if(buyer){
        State.updateUser(buyer.id, {balance: buyer.balance + o.price});
        State.addTransaction({ userId: buyer.id, type: 'refund', amount: o.price, description: `Возврат по заказу #${o.id.slice(-6)}`, orderId: o.id });
      }

      o.status = 'cancelled';
      State.updateOrder(orderId, o);

      const p = State.getProduct(o.productId);
      if(p) State.updateProduct(p.id, {status: 'approved'});

      toast('Заказ отменён. Средства возвращены.', 'success');
      Router.go('orders');
    });
  };

  return { startCheckout, confirmPurchase, autoIssue, issueTemplate, confirmReceipt, openDispute, cancelOrder };
})();