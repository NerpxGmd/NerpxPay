/* ============================================================
   NERXPAY — Глобальный поиск (игры + товары + продавцы)
   ============================================================ */

const Search = (() => {

  const MIN_LEN = 2;
  const MAX_GAMES = 6;
  const MAX_PRODUCTS = 5;
  const MAX_SELLERS = 3;

  const handleGlobalInput = (rawQuery) => {
    const q = (rawQuery || '').trim().toLowerCase();
    const dropdown = document.getElementById('searchDropdown');
    if(!dropdown) return;

    if(window.SearchHistory && q.length >= 2){
      SearchHistory.addToHistory(rawQuery);
    }

    if(q.length < MIN_LEN){
      dropdown.classList.remove('open');
      return;
    }

    const games = State.getGames()
      .filter(g => g.name.toLowerCase().includes(q))
      .slice(0, MAX_GAMES);

    const products = State.products
      .filter(p =>
        p.status === 'approved' &&
        (p.title.toLowerCase().includes(q) ||
         (p.seller || '').toLowerCase().includes(q))
      )
      .slice(0, MAX_PRODUCTS);

    const sellerSet = new Set();
    State.products.forEach(p => {
      if(p.seller && p.seller.toLowerCase().includes(q)){
        sellerSet.add(p.seller);
      }
    });
    const sellers = [...sellerSet].slice(0, MAX_SELLERS);

    if(!games.length && !products.length && !sellers.length){
      dropdown.innerHTML = `<div class="search__empty">Ничего не найдено</div>`;
      dropdown.classList.add('open');
      return;
    }

    let html = '';

    if(games.length){
      html += `<div class="search__group-title">Игры</div>`;
      html += games.map(g => `
        <div class="search__item" onclick="Search.select('game',{id:'${g.id}'})">
          <span class="search__item-icon">${g.icon}</span>
          <span>${Utils.esc(g.name)}</span>
        </div>
      `).join('');
    }

    if(products.length){
      html += `<div class="search__group-title">Товары</div>`;
      html += products.map(p => {
        const g = State.getGame(p.gameId) || {icon:'❓'};
        return `<div class="search__item" onclick="Search.select('product',{id:'${p.id}'})">
          <span class="search__item-icon">${g.icon}</span>
          <span>${Utils.esc(p.title)}</span>
          <span class="search__item-price">${Utils.formatMoney(p.price)}₽</span>
        </div>`;
      }).join('');
    }

    if(sellers.length){
      html += `<div class="search__group-title">Продавцы</div>`;
      html += sellers.map(s => `
        <div class="search__item" onclick="Search.select('profile',{login:'${Utils.esc(s)}'})">
          <span class="search__item-icon">👤</span>
          <span>${Utils.esc(s)}</span>
        </div>
      `).join('');
    }

    dropdown.innerHTML = html;
    dropdown.classList.add('open');
  };

  const select = (page, params) => {
    const dropdown = document.getElementById('searchDropdown');
    const input = document.getElementById('globalSearch');
    if(dropdown) dropdown.classList.remove('open');
    if(input) input.value = '';
    Router.go(page, params);
  };

  const fullSearch = (q) => {
    State.filters.query = q;
    State.filters.cat = 'all';
    State.filters.type = 'all';
    Router.go('market');
  };

  return { handleGlobalInput, select, fullSearch };

})();