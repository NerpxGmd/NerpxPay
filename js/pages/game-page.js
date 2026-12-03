/* ============================================================
   NERXPAY — Страница игры
   ============================================================ */

Router.register('game', {
  title: 'Игра',
  render: (app, params) => {
    const game = State.getGame(params.id);
    if(!game){
      app.innerHTML = `<div class="empty"><div class="empty__icon">❓</div>Игра не найдена</div>`;
      return;
    }

    const products = State.productsByGame(game.id);
    const sort = params.sort || 'new';
    const sorted = sortProducts(products, sort);
    const typeFilter = params.type || 'all';
    const filtered = typeFilter === 'all' ? sorted : sorted.filter(p => p.type === typeFilter);

    const typesCount = {};
    PRODUCT_TYPES.forEach(t => {
      typesCount[t.id] = products.filter(p => p.type === t.id).length;
    });

    const sellers = new Set(products.map(p => p.seller));
    const prices = products.map(p => p.price);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;

    app.innerHTML = `
      <button class="btn btn--sm btn--ghost" onclick="Router.go('home')">← Все игры</button>

      <div class="game-header" style="margin-top:16px">
        <div class="game-header__icon" style="display:flex; align-items:center; justify-content:center; background: #10141d; border-radius:20px; width:80px; height:80px; overflow:hidden; flex-shrink:0;">
          <img src="${game.img || `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/library_600x900.jpg`}" style="width:100%; height:100%; object-fit:cover;">
        </div>
        <div style="flex:1;min-width:200px">
          <h1>${Utils.esc(game.name)}</h1>
          <p class="muted">${CATEGORIES_MAP[game.cat]?.name || ''} · ${products.length} ${Utils.pluralize(products.length,'товар','товара','товаров')} · ${sellers.size} ${Utils.pluralize(sellers.size,'продавец','продавца','продавцов')}</p>
        </div>
        <div class="game-header__stats">
          <div class="game-header__stat"><b>${minPrice ? Utils.formatMoney(minPrice) : 0}₽</b><span>от</span></div>
          <div class="game-header__stat"><b>${maxPrice ? Utils.formatMoney(maxPrice) : 0}₽</b><span>до</span></div>
        </div>
        ${State.user ? `<button class="btn btn--green btn--lg" onclick="Router.go('add',{gameId:'${game.id}'})">+ Выложить товар</button>` : ''}
      </div>

      <div class="tabs">
        <button class="tabs__btn ${typeFilter === 'all' ? 'active' : ''}" onclick="GamePage.setType('${game.id}','all')">Все (${products.length})</button>
        ${PRODUCT_TYPES.map(t => `
          <button class="tabs__btn ${typeFilter === t.id ? 'active' : ''}" onclick="GamePage.setType('${game.id}','${t.id}')">
            ${t.icon} ${t.name} (${typesCount[t.id] || 0})
          </button>
        `).join('')}
      </div>

      <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px;flex-wrap:wrap">
        <span class="muted">Сортировка:</span>
        <select class="form-row" style="margin:0;padding:8px 12px;background:var(--bg-3);border:1px solid var(--border);border-radius:10px;color:var(--text)" onchange="GamePage.setSort('${game.id}', this.value)">
          <option value="new" ${sort==='new'?'selected':''}>Сначала новые</option>
          <option value="price_asc" ${sort==='price_asc'?'selected':''}>Цена ↑</option>
          <option value="price_desc" ${sort==='price_desc'?'selected':''}>Цена ↓</option>
          <option value="popular" ${sort==='popular'?'selected':''}>Популярные</option>
        </select>
        <span class="muted" style="margin-left:auto">Найдено: ${filtered.length}</span>
      </div>

      ${filtered.length
        ? `<div class="grid grid--products">${filtered.map(p => Market.productCard(p)).join('')}</div>`
        : `<div class="empty"><div class="empty__icon">📦</div>Нет товаров в этой категории</div>`
      }
    `;
  }
});

function sortProducts(list, sort){
  const arr = [...list];
  switch(sort){
    case 'price_asc':   return arr.sort((a,b) => a.price - b.price);
    case 'price_desc':  return arr.sort((a,b) => b.price - a.price);
    case 'popular':     return arr.sort((a,b) => (b.views||0) - (a.views||0));
    case 'new':
    default:            return arr.sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
  }
}

const GamePage = {
  setType(gameId, type){
    Router.go('game', {id: gameId, type: type === 'all' ? undefined : type});
  },
  setSort(gameId, sort){
    Router.go('game', {id: gameId, sort: sort === 'new' ? undefined : sort});
  }
};