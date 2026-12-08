/* ============================================================
   NERXPAY — Маркет (с аватарками продавцов)
   ============================================================ */

const Market = (() => {

  const productCard = (p) => {
    const g = State.getGame(p.gameId) || {name:'Game'};
    const type = PRODUCT_TYPES_MAP[p.type] || {icon:'📦', name:'Товар'};
    const cat = CATEGORIES_MAP[g.cat]?.name || 'Игра';
    const isFav = State.isFavorite(p.id);
    const sellerUser = State.getUser(p.seller);
    const verified = sellerUser?.verified;
    const online = isSellerOnline(p.seller);

    // Рейтинг продавца
    const allReviews = State.getReviews(p.seller);
    const sellerReviews = allReviews.filter(r => !r.productId);
    const sellerRating = sellerReviews.length
      ? (sellerReviews.reduce((s, r) => s + r.rating, 0) / sellerReviews.length).toFixed(1)
      : '0.0';

    // Рейтинг товара
    const productReviews = allReviews.filter(r => r.productId === p.id);
    const productRating = productReviews.length
      ? (productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length).toFixed(1)
      : '0.0';

    let imgUrl = g.img;
    if (!imgUrl && g.appid) {
      imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
    }

    // АВАТАРКА ПРОДАВЦА
    const sellerAvatarHtml = sellerUser?.customAvatar 
      ? `<div style="width:20px; height:20px; border-radius:50%; background-image:url('${sellerUser.customAvatar}'); background-size:cover; flex-shrink:0;"></div>`
      : `<div style="width:20px; height:20px; border-radius:50%; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:bold; flex-shrink:0;">${Utils.avatarLetter(p.seller)}</div>`;

    return `
      <div class="product" onclick="Router.go('product',{id:'${p.id}'})" style="cursor:pointer; display:flex; flex-direction:column; padding:12px;">
        
        <div style="display:flex; gap:10px; align-items:flex-start;">
          <div style="width:40px; height:40px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:bold; color:var(--accent-2);">
            ${imgUrl 
              ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
              : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
            }
          </div>
          <div style="flex:1; min-width:0;">
            <div style="font-weight:700; font-size:13px; line-height:1.3; margin-bottom:4px; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">${Utils.esc(p.title)}</div>
            
            <div style="display:flex; align-items:center; gap:6px; font-size:11px; color:var(--text-3);">
              <span>${cat} · ${type.name}</span>
              <span style="color:var(--gold);">★ ${productRating}</span>
            </div>
          </div>
          ${State.user ? `<button class="icon-btn" style="width:24px;height:24px;font-size:14px;background:transparent; flex-shrink:0;" onclick="event.stopPropagation();Market.toggleFav('${p.id}')">${isFav ? '★' : '☆'}</button>` : ''}
        </div>

        <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:8px;">
          ${p.autoIssue ? '<span class="badge badge--green" style="padding:1px 6px;font-size:9px;">⚡ Автовыдача</span>' : ''}
          ${p.stock && p.stock < 999999 ? `<span class="badge badge--accent" style="padding:1px 6px;font-size:9px;">В наличии: ${p.stock}</span>` : ''}
          ${p.isAuction ? '<span class="badge badge--red" style="padding:1px 6px;font-size:9px;">🔨 Аукцион</span>' : ''}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:8px;">
          <div style="font-size:11px; color:var(--text-2); display:flex; align-items:center; gap:4px;">
            ${online ? '<span style="width:6px;height:6px;border-radius:50%;background:var(--green)"></span>' : '<span style="width:6px;height:6px;border-radius:50%;background:var(--text-3)"></span>'}
            ${sellerAvatarHtml}
            <b style="color:var(--text);">${Utils.esc(p.seller)}</b>
            ${verified ? '<span style="color:var(--gold); font-size:10px;">✓</span>' : ''}
            <span style="color:var(--gold); font-size:10px; margin-left:4px;">★ ${sellerRating}</span>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px; gap:8px;">
          <div style="font-size:16px; font-weight:800; color:var(--teal);">${Utils.formatMoney(p.price)} ₽</div>
          <button class="btn btn--primary btn--sm" style="padding:6px 10px; font-size:11px; border-radius:6px;" onclick="event.stopPropagation();Router.go('product',{id:'${p.id}'})">${p.isAuction ? 'Ставка' : 'Купить'}</button>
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
      result = result.filter(p => {
        const game = State.getGame(p.gameId);
        const gameName = game ? game.name.toLowerCase() : '';
        return p.title.toLowerCase().includes(q) || 
               (p.seller || '').toLowerCase().includes(q) ||
               gameName.includes(q);
      });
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
      case 'rating':     result.sort((a,b) => {
        const aRev = State.getReviews(a.seller).filter(r => !r.productId);
        const bRev = State.getReviews(b.seller).filter(r => !r.productId);
        const aR = aRev.length ? aRev.reduce((s, r) => s + r.rating, 0) / aRev.length : 0;
        const bR = bRev.length ? bRev.reduce((s, r) => s + r.rating, 0) / bRev.length : 0;
        return bR - aR;
      }); break;
      case 'new':
      default:           
        result.sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
    }
    return result;
  };

  const renderMarket = (app) => {
    const allApproved = State.products.filter(p => 
      p.status === 'approved' && 
      (p.stock === undefined || p.stock === 999999 || p.stock > 0)
    );
    
    const f = State.filters;
    const filtered = applyFilters(allApproved, f);

    app.innerHTML = `
      <h1>Маркет</h1>
      <p class="muted" style="margin-bottom:24px" id="marketCount">Всего ${allApproved.length} товаров · найдено ${filtered.length}</p>

      <div class="market-layout">
        <aside class="market-filters">
          ${renderFilters(f)}
        </aside>
        <div class="market-main">
          ${renderSortBar(f, filtered.length)}
          <div id="marketProductsGrid" class="grid grid--products">
            ${filtered.map(productCard).join('')}
          </div>
        </div>
      </div>
    `;
  };

  const renderFilters = (f) => {
    const catCounts = {};
    CATEGORIES.forEach(c => catCounts[c.id] = 0);
    State.products.filter(p => p.status === 'approved' && (p.stock === undefined || p.stock === 999999 || p.stock > 0)).forEach(p => {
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
          <input class="filter-input" type="number" placeholder="от" value="${f.minPrice}" oninput="Market.onFilterChange('minPrice', this.value)">
          <input class="filter-input" type="number" placeholder="до" value="${f.maxPrice}" oninput="Market.onFilterChange('maxPrice', this.value)">
        </div>
      </div>
      <div class="filter-block">
        <div class="filter-block__title">Опции</div>
        <label class="filter-check">
          <input type="checkbox" ${f.onlyAuto ? 'checked' : ''} onchange="Market.onFilterChange('onlyAuto', this.checked)">
          ⚡ Автовыдача
        </label>
        <label class="filter-check">
          <input type="checkbox" ${f.onlyOnline ? 'checked' : ''} onchange="Market.onFilterChange('onlyOnline', this.checked)">
          🟢 Продавец онлайн
        </label>
      </div>
      <button class="btn btn--block" onclick="Market.resetFilters()">Сбросить</button>
    `;
  };

  const renderSortBar = (f, count) => {
    return `
      <div class="sort-bar">
        <input id="marketSearch" class="sort-bar__search" placeholder="Поиск в маркете..." value="${Utils.esc(f.query || '')}" 
               oninput="Market.onSearchInput(this.value)">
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

  const updateGrid = () => {
    const allApproved = State.products.filter(p => 
      p.status === 'approved' && 
      (p.stock === undefined || p.stock === 999999 || p.stock > 0)
    );
    const filtered = applyFilters(allApproved, State.filters);
    
    const grid = document.getElementById('marketProductsGrid');
    const count = document.getElementById('marketCount');
    
    if (grid) grid.innerHTML = filtered.map(productCard).join('');
    if (count) count.innerText = `Всего ${allApproved.length} товаров · найдено ${filtered.length}`;
  };

  const onSearchInput = Utils.debounce((value) => {
    State.filters.query = value;
    updateGrid();
  }, 300);

  const setFilter = (key, value) => {
    State.filters[key] = value;
    updateGrid();
  };

  const onFilterChange = Utils.debounce((key, value) => {
    State.filters[key] = value;
    updateGrid();
  }, 500);

  const resetFilters = () => {
    State.resetFilters();
    const app = document.getElementById('app');
    if (app) renderMarket(app);
  };

  const toggleFav = (pid) => {
    if(!State.user){ toast('Войдите', 'error'); Router.go('auth'); return; }
    const added = State.toggleFavorite(pid);
    toast(added ? 'Добавлено в избранное' : 'Удалено из избранного', 'success');
    Router.go(State.lastPage, State.lastParams, true);
  };

  return { productCard, renderMarket, applyFilters, setFilter, onSearchInput, onFilterChange, resetFilters, toggleFav };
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