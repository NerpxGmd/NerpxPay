/* ============================================================
   NERXPAY — Избранное
   ============================================================ */

const Favorites = (() => {

  const render = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    const ids = State.getFavorites();
    const list = ids.map(id => State.getProduct(id)).filter(p => p && p.status === 'approved');

    app.innerHTML = `
      <h1>⭐ Избранное</h1>
      <p class="muted" style="margin-bottom:24px">${list.length} ${Utils.pluralize(list.length,'товар','товара','товаров')}</p>

      ${list.length
        ? `<div class="grid grid--products">${list.map(p => Market.productCard(p)).join('')}</div>`
        : `<div class="empty"><div class="empty__icon">⭐</div>В избранном пусто<br><br><button class="btn btn--primary btn--sm" onclick="Router.go('market')">Перейти в маркет</button></div>`
      }
    `;
  };

  return { render };

})();

Router.register('favorites', {
  title: 'Избранное',
  render: (app) => Favorites.render(app),
});