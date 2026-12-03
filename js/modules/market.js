/* ============================================================
   NERXPAY — Маркет
   ============================================================ */

const Market = (() => {

  const productCard = (p) => {
    const g = State.getGame(p.gameId) || {name:'Game', icon:'🎮'};
    const type = PRODUCT_TYPES_MAP[p.type] || {icon:'📦', name:'Товар'};
    const rating = State.avgRating(p.seller);
    const isFav = State.isFavorite(p.id);
    const sellerUser = State.getUser(p.seller);
    const verified = sellerUser?.verified;
    const online = isSellerOnline(p.seller);

    let imgUrl = g.img;
    if (!imgUrl && g.appid) {
      imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
    }

    return `
      <div class="product">
        <div class="product__head">
          <div class="product__icon" style="width:40px; height:40px; border-radius:10px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:bold; color:var(--accent-2)">
            ${imgUrl 
              ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
              : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
            }
          </div>
          <div style="flex:1;min-width:0">
            <div class="product__title">${Utils.esc(p.title)}</div>
            <div class="product__meta">
              <span>${type.icon} ${type.name}</span>
              ${p.autoIssue ? '<span class="badge badge--green" style="padding:1px 6px;font-size:10px">⚡ Авто</span>' : ''}
              ${p.promotedAt ? '<span class="badge badge--gold" style="padding:1px 6px;font-size:10px">🚀 В ТОПЕ</span>' : ''}
            </div>
          </div>
          ${State.user ? `<button class="icon-btn" style="width:32px;height:32px;font-size:16px;background:transparent" onclick="event.stopPropagation();Market.toggleFav('${p.id}')" title="В избранное">${isFav ? '★' : '☆'}</button>` : ''}
        </div>

        <div class="product__meta" style="justify-content:space-between;">
          <span style="display:inline-flex;align-items:center;gap:5px">
            ${online ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--green)"></span>' : '<span style="width:7px;height:7px;border-radius:50%;background:var(--text-3)"></span>'}
            <b style="color:var(--text)">${Utils.esc(p.seller)}</b>
            ${verified ? '<span class="badge badge--gold" style="padding:1px 4px;font-size:9px;">✓ Проверен</span>' : ''}
          </span>
          ${rating ? `<span class="badge badge--gold" style="padding:1px 6px;font-size:10px">⭐ ${rating}</span>` : ''}
        </div>

        <div class="product__price">${Utils.formatMoney(p.price)} ₽</div>

        <div class="product__actions" style="margin-top:auto; padding-top:10px; display:flex;">
          <button class="btn btn--primary" style="flex:1;" onclick="Router.go('product',{id:'${p.id}'})">Купить</button>
        </div>
      </div>
    `;
  };

  const applyFilters = (list, filters) => {
    let result = [...list];
    
    if(filters.cat && filters.cat !== 'all'){
      result = result.filter(p => {
        const g = State.getGame(p.gameId);
        return g && g.cat === filters.cat;
      });
    }
    if(filters.type && filters.type !== 'all'){
      result = result.filter(p => p.type === filters.type);
    }
    if(filters.minPrice !== '' && filters.minPrice !== undefined){
      const min = Number(filters.minPrice);
      if(!isNaN(min)) result = result.filter(p => p.price >= min);
    }
    if(filters.maxPrice !== '' && filters.maxPrice !== undefined){
      const max = Number(filters.maxPrice);
      if(!isNaN(max)) result = result.filter(p => p.price <= max);
    }
    if(filters.query){
      const q = filters.query.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        (p.seller || '').toLowerCase().includes(q) ||
        (p.desc || '').toLowerCase().includes(q)
      );
    }
    if(filters.onlyOnline){
      result = result.filter(p => isSellerOnline(p.seller));
    }
    if(filters.onlyAuto){
      result = result.filter(p => p.autoIssue);
    }

    switch(filters.sort){
      case 'price_asc':  result.sort((a,b) => a.price - b.price); break;
      case 'price_desc': result.sort((a,b) => b.price - a.price); break;
      case 'popular':    result.sort((a,b) => (b.views||0) - (a.views||0)); break;
      case 'rating':     result.sort((a,b) => State.avgRating(b.seller) - State.avgRating(a.seller)); break;
      case 'new':
      default:           
        if (window.Promotion) {
          result = Promotion.sortProductsWithPromo(result);
        } else {
          result.sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
        }
    }
    return result;
  };

  const renderMarket = (app) => {
    app.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
        <h1>Маркет</h1>
        <div class="skeleton skeleton-text" style="width:150px; height:20px;"></div>
      </div>
      <div class="market-layout">
        <aside class="market-filters" style="opacity:0.5;">
           <div class="skeleton skeleton-text" style="width:100%; margin-bottom:20px;"></div>
           <div class="skeleton skeleton-text" style="width:80%; margin-bottom:20px;"></div>
           <div class="skeleton skeleton-text" style="width:90%; margin-bottom:20px;"></div>
        </aside>
        <div class="market-main">
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:16px;">
            <div class="card"><div class="skeleton skeleton-img"></div><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div></div>
            <div class="card"><div class="skeleton skeleton-img"></div><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div></div>
            <div class="card"><div class="skeleton skeleton-img"></div><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div></div>
            <div class="card"><div class="skeleton skeleton-img"></div><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div></div>
          </div>
        </div>
      </div>
    `;

    setTimeout(() => {
      const f = State.filters;
      const allApproved = State.products.filter(p => p.status === 'approved');
      const filtered = applyFilters(allApproved, f);

      app.innerHTML = `
        <h1>Маркет</h1>
        <p class="muted" style="margin-bottom:24px">Всего ${allApproved.length} товаров · найдено ${filtered.length}</p>

        <div class="market-layout">
          <aside class="market-filters">
            ${renderFilters(f)}
          </aside>
          <div class="market-main">
            ${renderSortBar(f, filtered.length)}
            ${filtered.length
              ? `<div class="grid grid--products">${filtered.map(productCard).join('')}</div>`
              : `<div class="empty"><div class="empty__icon">🔍</div>Ничего не найдено<div style="margin-top:14px"><button class="btn btn--sm" onclick="Market.resetFilters()">Сбросить фильтры</button></div></div>`
            }
          </div>
        </div>
      `;
    }, 150);
  };

  const renderFilters = (f) => {
    const catCounts = {};
    CATEGORIES.forEach(c => catCounts[c.id] = 0);
    State.products.filter(p => p.status === 'approved').forEach(p => {
      const g = State.getGame(p.gameId);
      if(g) catCounts[g.cat] = (catCounts[g.cat] || 0) + 1;
    });

    return `
      <div class="filter-block">
        <div class="filter-block__title">Категории</div>
        <div class="filter-list">
          ${CATEGORIES.map(c => `
            <button class="filter-item ${f.cat === c.id ? 'active' : ''}" onclick="Market.setFilter('cat','${c.id}')">
              <span>${c.icon} ${c.name}</span>
              ${catCounts[c.id] ? `<span class="filter-item__count">${catCounts[c.id]}</span>` : ''}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="filter-block">
        <div class="filter-block__title">Тип товара</div>
        <div class="filter-list">
          <button class="filter-item ${f.type === 'all' ? 'active' : ''}" onclick="Market.setFilter('type','all')">Все</button>
          ${PRODUCT_TYPES.map(t => `
            <button class="filter-item ${f.type === t.id ? 'active' : ''}" onclick="Market.setFilter('type','${t.id}')">
              <span>${t.icon} ${t.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="filter-block">
        <div class="filter-block__title">Цена, ₽</div>
        <div style="display:flex;gap:6px">
          <input class="filter-input" type="number" placeholder="от" value="${f.minPrice}" oninput="Market.setFilter('minPrice', this.value)">
          <input class="filter-input" type="number" placeholder="до" value="${f.maxPrice}" oninput="Market.setFilter('maxPrice', this.value)">
        </div>
      </div>
      <div class="filter-block">
        <div class="filter-block__title">Опции</div>
        <label class="filter-check">
          <input type="checkbox" ${f.onlyAuto ? 'checked' : ''} onchange="Market.setFilter('onlyAuto', this.checked)">
          ⚡ Автовыдача
        </label>
        <label class="filter-check">
          <input type="checkbox" ${f.onlyOnline ? 'checked' : ''} onchange="Market.setFilter('onlyOnline', this.checked)">
          🟢 Продавец онлайн
        </label>
      </div>
      <button class="btn btn--block" onclick="Market.resetFilters()">Сбросить</button>
    `;
  };

  const renderSortBar = (f, count) => {
    return `
      <div class="sort-bar">
        <input class="sort-bar__search" placeholder="Поиск в маркете..." value="${Utils.esc(f.query || '')}" oninput="Market.setFilterDebounced('query', this.value)">
        <select class="sort-bar__select" onchange="Market.setFilter('sort', this.value)">
          <option value="new" ${f.sort==='new'?'selected':''}>Сначала новые</option>
          <option value="price_asc" ${f.sort==='price_asc'?'selected':''}>Цена ↑</option>
          <option value="price_desc" ${f.sort==='price_desc'?'selected':''}>Цена ↓</option>
          <option value="popular" ${f.sort==='popular'?'selected':''}>Популярные</option>
          <option value="rating" ${f.sort==='rating'?'selected':''}>По рейтингу</option>
        </select>
      </div>
    `;
  };

  const setFilter = (key, value) => {
    State.filters[key] = value;
    rerender();
  };

  const setFilterDebounced = Utils.debounce((key, value) => {
    State.filters[key] = value;
    rerender();
  }, 300);

  const resetFilters = () => {
    State.resetFilters();
    rerender();
  };

  const rerender = () => {
    const app = document.getElementById('app');
    if(app && State.lastPage === 'market') renderMarket(app);
  };

  const toggleFav = (pid) => {
    if(!State.user){ toast('Войдите', 'error'); Router.go('auth'); return; }
    
    const added = State.toggleFavorite(pid);
    toast(added ? 'Добавлено в избранное' : 'Удалено из избранного', 'success');
    
    Router.updateHeader();

    if (State.lastPage === 'favorites') {
      const app = document.getElementById('app');
      if (app && window.Favorites) Favorites.render(app);
    } else if (State.lastPage === 'history') {
      const app = document.getElementById('app');
      if (app && window.History) History.render(app);
    } else {
      Router.go(State.lastPage, State.lastParams, true);
    }
  };

  return { productCard, renderMarket, applyFilters, setFilter, setFilterDebounced, resetFilters, toggleFav };
})();

function isSellerOnline(login){
  let hash = 0;
  for(let i = 0; i < login.length; i++){
    hash = ((hash << 5) - hash) + login.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash) % 3 !== 0;
}

Router.register('market', {
  title: 'Маркет',
  render: (app) => Market.renderMarket(app),
});