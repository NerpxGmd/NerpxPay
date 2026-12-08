/* ============================================================
   NERXPAY — Глобальный поиск (Простая версия)
   ============================================================ */

const Search = (() => {

  const handleGlobalInput = (rawQuery) => {
    console.log("Поиск: введено '", rawQuery, "'"); // Проверка в консоли

    const q = (rawQuery || '').trim().toLowerCase();
    const dropdown = document.getElementById('searchDropdown');
    
    if (!dropdown) {
      console.error("Ошибка: не найден searchDropdown в HTML");
      return;
    }

    // Если ввели 1 букву или меньше — скрываем
    if (q.length < 2) {
      dropdown.style.display = 'none';
      return;
    }

    // 1. Ищем игры
    const games = State.getGames().filter(g => g.name.toLowerCase().includes(q)).slice(0, 5);

    // 2. Ищем товары (по названию товара, игры или продавцу)
    const products = State.products.filter(p => {
      if (p.status !== 'approved') return false;
      const game = State.getGame(p.gameId);
      const gameName = game ? game.name.toLowerCase() : '';
      return p.title.toLowerCase().includes(q) || 
             (p.seller || '').toLowerCase().includes(q) || 
             gameName.includes(q);
    }).slice(0, 5);

    // Если ничего нет
    if (!games.length && !products.length) {
      dropdown.innerHTML = `<div style="padding:16px; text-align:center; color:var(--text-3);">Ничего не найдено</div>`;
      dropdown.style.display = 'block';
      return;
    }

    // Формируем HTML
    let html = '';

    if (games.length) {
      html += `<div style="padding:8px 14px 4px; font-size:11px; font-weight:700; color:var(--text-3); text-transform:uppercase;">Игры</div>`;
      html += games.map(g => {
        let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
        return `
        <div onclick="Search.select('game',{id:'${g.id}'})" style="padding:10px 14px; cursor:pointer; display:flex; align-items:center; gap:10px; border-bottom:1px solid var(--border);">
          <div style="width:24px; height:24px; border-radius:4px; overflow:hidden; display:flex; align-items:center; justify-content:center; background:var(--bg-3);">
            ${imgUrl ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;">` : '🎮'}
          </div>
          <span style="font-weight:500; font-size:14px;">${Utils.esc(g.name)}</span>
        </div>`;
      }).join('');
    }

    if (products.length) {
      html += `<div style="padding:8px 14px 4px; font-size:11px; font-weight:700; color:var(--text-3); text-transform:uppercase;">Товары</div>`;
      html += products.map(p => {
        const g = State.getGame(p.gameId) || {icon:'🎮'};
        let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
        return `
        <div onclick="Search.select('product',{id:'${p.id}'})" style="padding:10px 14px; cursor:pointer; display:flex; align-items:center; gap:10px; border-bottom:1px solid var(--border);">
          <div style="width:24px; height:24px; border-radius:4px; overflow:hidden; display:flex; align-items:center; justify-content:center; background:var(--bg-3);">
            ${imgUrl ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;">` : '📦'}
          </div>
          <span style="flex:1; font-size:13px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${Utils.esc(p.title)}</span>
          <span style="color:var(--teal); font-weight:700; font-size:13px;">${Utils.formatMoney(p.price)}₽</span>
        </div>`;
      }).join('');
    }

    dropdown.innerHTML = html;

    // ПРИНУДИТЕЛЬНЫЙ ПОКАЗ
    dropdown.style.display = 'block';
    dropdown.style.position = 'absolute';
    dropdown.style.top = 'calc(100% + 6px)';
    dropdown.style.left = '0';
    dropdown.style.right = '0';
    dropdown.style.zIndex = '9999';
    dropdown.style.background = 'var(--bg-2)';
    dropdown.style.border = '1px solid var(--border)';
    dropdown.style.borderRadius = '12px';
    dropdown.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
    dropdown.style.maxHeight = '400px';
    dropdown.style.overflowY = 'auto';
  };

  const select = (page, params) => {
    const dropdown = document.getElementById('searchDropdown');
    const input = document.getElementById('globalSearch');
    if (dropdown) dropdown.style.display = 'none';
    if (input) input.value = '';
    Router.go(page, params);
  };

  // Закрытие при клике вне
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('searchDropdown');
    const input = document.getElementById('globalSearch');
    if (dropdown && input && !dropdown.contains(e.target) && !input.contains(e.target)) {
      dropdown.style.display = 'none';
    }
  });

  return { handleGlobalInput, select };

})();