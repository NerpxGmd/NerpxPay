/* ============================================================
   NERXPAY — История поиска + подсказки
   ============================================================ */

const SearchHistory = (() => {

  const KEY = 'np_search_history';
  const MAX = 10;

  /* ---------- Чтение / запись ---------- */
  const getHistory = () => Utils.storage.get(KEY, []);

  const addToHistory = (query) => {
    query = (query || '').trim();
    if(query.length < 2) return;
    let hist = getHistory().filter(h => h.toLowerCase() !== query.toLowerCase());
    hist.unshift(query);
    if(hist.length > MAX) hist = hist.slice(0, MAX);
    Utils.storage.set(KEY, hist);
  };

  const removeFromHistory = (query) => {
    const hist = getHistory().filter(h => h !== query);
    Utils.storage.set(KEY, hist);
  };

  const clearHistory = () => {
    Utils.storage.set(KEY, []);
  };

  /* ---------- Популярные запросы (из игр) ---------- */
  const getPopularQueries = (limit = 5) => {
    return GAMES_TOP.slice(0, limit).map(g => g.name);
  };

  /* ---------- Быстрые подсказки ---------- */
  const getSuggestions = (query) => {
    query = (query || '').trim().toLowerCase();
    if(!query) return [];

    const results = [];

    // Игры
    State.getGames()
      .filter(g => g.name.toLowerCase().includes(query))
      .slice(0, 4)
      .forEach(g => results.push({
        type: 'game',
        label: g.name,
        icon: g.icon,
        query: g.name,
      }));

    // Товары
    State.products
      .filter(p => p.status === 'approved' && p.title.toLowerCase().includes(query))
      .slice(0, 3)
      .forEach(p => results.push({
        type: 'product',
        label: p.title,
        icon: '📦',
        query: p.title,
        productId: p.id,
      }));

    // Продавцы
    const sellers = new Set();
    State.products.forEach(p => {
      if(p.seller.toLowerCase().includes(query)) sellers.add(p.seller);
    });
    [...sellers].slice(0, 2).forEach(s => results.push({
      type: 'seller',
      label: s,
      icon: '👤',
      query: s,
    }));

    return results;
  };

  /* ---------- Отображение истории в поиске ---------- */
  const renderHistorySuggestions = () => {
    const hist = getHistory();
    if(!hist.length) return '';

    return `
      <div class="search__group-title" style="display:flex;justify-content:space-between;align-items:center">
        <span>История поиска</span>
        <button style="color:var(--accent-2);font-size:11px" onclick="SearchHistory.clearHistory();Search.handleGlobalInput('')">Очистить</button>
      </div>
      ${hist.map(h => `
        <div class="search__item" onclick="Search.select('market',{});State.filters.query='${Utils.esc(h)}'">
          <span class="search__item-icon">🕐</span>
          <span>${Utils.esc(h)}</span>
        </div>
      `).join('')}
    `;
  };

  return {
    getHistory, addToHistory, removeFromHistory, clearHistory,
    getPopularQueries, getSuggestions, renderHistorySuggestions,
  };

})();