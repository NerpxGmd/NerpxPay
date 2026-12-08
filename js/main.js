/* ============================================================
   NERXPAY — Точка входа (Встроенный поиск + красивый дизайн)
   ============================================================ */

(function boot(){
  const initApp = async () => {
    await DB.init();
    await State.load();

    const fallback = (app, params) => {
      app.innerHTML = `<div class="empty"><div class="empty__icon">🚧</div>Раздел в разработке</div>`;
    };

    const defaultPages = [
      'home', 'auth', 'game', 'product', 'market', 'orders', 'wallet',
      'chat', 'chats', 'reviews', 'favorites', 'profile', 'add',
      'settings', 'admin', 'faq', 'about', 'rules', 'support',
      'live', 'top', 'my-products', 'history', 'auctions'
    ];

    defaultPages.forEach(p => {
      if(!Router.getRoute(p)){
        Router.register(p, {render: fallback, title: p});
      }
    });

    Router.updateHeader();
    Router.init();
    setupGlobalEvents();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();

window.toggleUserMenu = function() {
  const d = document.getElementById('userDropdown');
  if(d) d.classList.toggle('open');
};

function setupGlobalEvents(){
  // Закрытие меню пользователя
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('userDropdown');
    const menu = document.getElementById('userMenu');
    if(dropdown && dropdown.classList.contains('open')){
      if(!menu.contains(e.target)) dropdown.classList.remove('open');
    }
  });

  // Закрытие по ESC и Ctrl+K
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){
      Utils.closeModal();
      const notifPanel = document.getElementById('notifPanel');
      if(notifPanel) notifPanel.classList.remove('open');
      const dropdown = document.getElementById('userDropdown');
      if(dropdown) dropdown.classList.remove('open');
      const searchResults = document.getElementById('customSearchResults');
      if(searchResults) searchResults.style.display = 'none';
    }
    if((e.ctrlKey || e.metaKey) && e.key === 'k'){
      e.preventDefault();
      const search = document.getElementById('globalSearch');
      if(search) { search.focus(); search.select(); }
    }
  });

  // --- ВСТРОЕННЫЙ ПОИСК ---
  const searchInput = document.getElementById('globalSearch');
  
  if (searchInput) {
    // Проверяем, есть ли контейнер для результатов. Если нет — создаем.
    let resultsContainer = document.getElementById('customSearchResults');
    if (!resultsContainer) {
      resultsContainer = document.createElement('div');
      resultsContainer.id = 'customSearchResults';
      
      // ДЕЛАЕМ КРАСИВЕЕ И ШИРЕ
      resultsContainer.style.cssText = `
        position: fixed;
        top: 70px; /* Высота шапки */
        left: 50%;
        transform: translateX(-50%);
        width: 600px; /* Ширина выпадающего окна */
        max-width: 90vw;
        background: var(--bg-2);
        border: 1px solid var(--border);
        border-radius: 16px;
        box-shadow: 0 20px 50px rgba(0,0,0,0.6);
        z-index: 99999;
        max-height: 500px;
        overflow-y: auto;
        display: none;
        padding: 10px 0;
        animation: fadeIn 0.2s ease-out;
      `;
      document.body.appendChild(resultsContainer);
    }

    searchInput.addEventListener('input', function(e) {
      const query = e.target.value.trim().toLowerCase();
      
      if (query.length < 2) {
        resultsContainer.style.display = 'none';
        return;
      }

      // 1. Ищем игры
      const games = State.getGames().filter(g => g.name.toLowerCase().includes(query)).slice(0, 4);
      
      // 2. Ищем товары
      const products = State.products.filter(p => {
        if (p.status !== 'approved') return false;
        const game = State.getGame(p.gameId);
        const gameName = game ? game.name.toLowerCase() : '';
        return p.title.toLowerCase().includes(query) || gameName.includes(query);
      }).slice(0, 6);

      let html = '';

      if (games.length > 0) {
        html += `<div style="padding: 8px 20px; font-size: 12px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 0.5px;">Игры</div>`;
        games.forEach(g => {
          let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
          html += `
            <div onclick="Router.go('game',{id:'${g.id}'}); document.getElementById('globalSearch').value = ''; document.getElementById('customSearchResults').style.display = 'none';" 
                 style="padding: 12px 20px; cursor: pointer; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid var(--border); transition: background 0.2s;"
                 onmouseover="this.style.background='var(--bg-3)'" onmouseout="this.style.background='transparent'">
              <div style="width: 32px; height: 32px; border-radius: 6px; overflow: hidden; background: var(--bg-3);">
                ${imgUrl ? `<img src="${imgUrl}" style="width: 100%; height: 100%; object-fit: cover;">` : '<div style="display:flex;align-items:center;justify-content:center;height:100%">🎮</div>'}
              </div>
              <span style="font-weight: 600; font-size: 15px;">${g.name}</span>
            </div>
          `;
        });
      }

      if (products.length > 0) {
        html += `<div style="padding: 8px 20px; font-size: 12px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 10px;">Товары</div>`;
        products.forEach(p => {
          const g = State.getGame(p.gameId) || {name:'Игра'};
          html += `
            <div onclick="Router.go('product',{id:'${p.id}'}); document.getElementById('globalSearch').value = ''; document.getElementById('customSearchResults').style.display = 'none';" 
                 style="padding: 12px 20px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); transition: background 0.2s;"
                 onmouseover="this.style.background='var(--bg-3)'" onmouseout="this.style.background='transparent'">
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <span style="font-weight: 600; font-size: 14px; color: var(--text);">${p.title}</span>
                <span style="font-size: 12px; color: var(--text-3);">${g.name} · Продавец: ${p.seller}</span>
              </div>
              <span style="color: var(--teal); font-weight: 700; font-size: 16px;">${p.price} ₽</span>
            </div>
          `;
        });
      }

      if (!games.length && !products.length) {
        html = `<div style="padding: 30px; text-align: center; color: #888;">Ничего не найдено по запросу «${query}»</div>`;
      }

      resultsContainer.innerHTML = html;
      resultsContainer.style.display = 'block';
    });

    // Закрытие при клике в любое другое место
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !resultsContainer.contains(e.target)) {
        resultsContainer.style.display = 'none';
      }
    });
  }
}