/* ============================================================
   NERXPAY — Точка входа (с меню и Firebase)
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

// Глобальная функция для открытия меню
window.toggleUserMenu = function() {
  const d = document.getElementById('userDropdown');
  if(d) d.classList.toggle('open');
};

function setupGlobalEvents(){
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('userDropdown');
    const menu = document.getElementById('userMenu');
    // Закрываем меню, если кликнули вне его
    if(dropdown && dropdown.classList.contains('open')){
      if(!menu.contains(e.target)) dropdown.classList.remove('open');
    }

    const searchDropdown = document.getElementById('searchDropdown');
    const searchInput = document.getElementById('globalSearch');
    if(searchDropdown && searchDropdown.classList.contains('open')){
      if(!searchInput.contains(e.target) && !searchDropdown.contains(e.target)){
        searchDropdown.classList.remove('open');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){
      Utils.closeModal();
      const notifPanel = document.getElementById('notifPanel');
      if(notifPanel) notifPanel.classList.remove('open');
      const dropdown = document.getElementById('userDropdown');
      if(dropdown) dropdown.classList.remove('open');
    }
    if((e.ctrlKey || e.metaKey) && e.key === 'k'){
      e.preventDefault();
      const search = document.getElementById('globalSearch');
      if(search) { search.focus(); search.select(); }
    }
  });

  const searchInput = document.getElementById('globalSearch');
  if(searchInput){
    searchInput.addEventListener('input', Utils.debounce((e) => {
      if(window.Search) Search.handleGlobalInput(e.target.value);
    }, 200));
    searchInput.addEventListener('focus', () => {
      if(searchInput.value.trim() && window.Search) Search.handleGlobalInput(searchInput.value);
    });
  }
}