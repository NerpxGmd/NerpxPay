/* ============================================================
   NERXPAY — История просмотров
   ============================================================ */

const History = (() => {

  const render = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    const historyKey = 'np_viewed_' + u.id;
    const viewedIds = Utils.storage.get(historyKey, []);
    const products = viewedIds.map(id => State.getProduct(id)).filter(p => p && p.status === 'approved');

    app.innerHTML = `
      <h1>🕐 История просмотров</h1>
      <p class="muted" style="margin-bottom:24px">Товары, которые вы недавно смотрели</p>
      
      ${products.length 
        ? `<div class="grid grid--products">${products.map(p => Market.productCard(p)).join('')}</div>`
        : `<div class="empty"><div class="empty__icon">🕐</div>Вы пока не смотрели товары</div>`
      }
    `;
  };

  return { render };

})();

Router.register('history', {
  title: 'История просмотров',
  render: (app) => History.render(app),
});