/* ============================================================
   NERXPAY — Промо-услуги (Поднятие товара в топ)
   ============================================================ */

const Promotion = (() => {
  
  const PROMO_COST = 100; // Стоимость поднятия в рублях

  const promoteProduct = (productId) => {
    const u = State.user;
    if(!u) return;

    const p = State.getProduct(productId);
    if(!p || p.seller !== u.login) { toast('Товар не найден', 'error'); return; }

    if(u.balance < PROMO_COST){
      toast(`Недостаточно средств. Нужно ${Utils.formatPrice(PROMO_COST)}`, 'error');
      return;
    }

    Utils.confirmModal(
      'Поднять товар в топ?',
      `Товар «${p.title}» будет закреплен в начале маркета. Стоимость: ${Utils.formatPrice(PROMO_COST)}.`,
      () => {
        State.updateUser(u.id, {balance: u.balance - PROMO_COST});
        State.addTransaction({
          userId: u.id,
          type: 'withdraw',
          amount: -PROMO_COST,
          description: `Поднятие товара: ${p.title}`
        });

        State.updateProduct(p.id, { promotedAt: Date.now() });
        
        toast('Товар успешно поднят в топ!', 'success');
        Router.updateHeader();
        Router.go('my-products');
      }
    );
  };

  // Функция для сортировки (добавляем её в Market.applyFilters)
  const sortProductsWithPromo = (list) => {
    return list.sort((a, b) => {
      // Если оба товара продвинутые, сортируем по времени продвижения
      if (a.promotedAt && b.promotedAt) return b.promotedAt - a.promotedAt;
      // Если только один продвинутый — он выше
      if (a.promotedAt) return -1;
      if (b.promotedAt) return 1;
      // Иначе обычная сортировка по дате
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  };

  return { promoteProduct, sortProductsWithPromo, PROMO_COST };
})();