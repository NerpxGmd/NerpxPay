/* ============================================================
   NERXPAY — Роутер (с красивой 404)
   ============================================================ */

const Router = (() => {

  const routes = {};
  const PUBLIC = new Set(['home', 'auth', 'game', 'product', 'market', 'reviews', 'profile', 'faq', 'about', 'rules', 'support', 'history', 'auctions', 'live', 'top']);
  const ADMIN_ONLY = new Set(['admin']);

  const register = (id, config) => { routes[id] = config; };
  const registerMany = (map) => { Object.entries(map).forEach(([id, cfg]) => register(id, cfg)); };
  const getRoute = (id) => routes[id];

  const go = (page, params = {}, replace = false) => {
    if(ADMIN_ONLY.has(page) && (!State.user || State.user.role !== 'admin')){
      toast('Доступ запрещён', 'error');
      page = 'home'; params = {};
    } else if(!PUBLIC.has(page) && !State.user){
      toast('Войдите в аккаунт', 'error');
      State.lastPage = page; State.lastParams = params;
      page = 'auth'; params = {};
    }

    State.lastPage = page;
    State.lastParams = params;

    const q = Utils.buildQuery(params);
    const url = '#' + page + (q ? '?' + q : '');
    
    if(replace) history.replaceState({page, params}, '', url);
    else history.pushState({page, params}, '', url);

    renderPage(page, params);
  };

  const renderPage = (page, params) => {
    const route = routes[page];
    const app = document.getElementById('app');
    if(!app) return;

    if(!route){
      // КРАСИВАЯ 404 СТРАНИЦА
      app.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; text-align:center;">
          <div style="font-size:100px; margin-bottom:20px; filter:grayscale(1);">👾</div>
          <h1 style="font-size:32px; font-weight:800; margin-bottom:12px;">404 — Страница не найдена</h1>
          <p class="muted" style="margin-bottom:24px; max-width:400px;">Возможно, товар был удалён, или вы перешли по неверной ссылке.</p>
          <button class="btn btn--primary btn--lg" onclick="Router.go('home')">Вернуться на главную</button>
        </div>
      `;
      return;
    }

    const notifPanel = document.getElementById('notifPanel');
    if(notifPanel) notifPanel.classList.remove('open');

    if(route.title) document.title = route.title + ' — NerpxPay';
    else document.title = 'NerpxPay — игровой маркетплейс';

    updateHeader();

    document.querySelectorAll('.nav__btn').forEach(b => {
      b.classList.toggle('active', b.dataset.page === page);
    });

    try {
      route.render(app, params);
    } catch(e){
      console.error('[Router] error:', e);
      app.innerHTML = `<div class="empty"><div class="empty__icon">⚠️</div>Ошибка: ${Utils.esc(e.message)}</div>`;
    }

    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const updateHeader = () => {
    const u = State.user;
    const authBtn = document.getElementById('authBtn');
    const balancePill = document.getElementById('balancePill');
    const balanceValue = document.getElementById('balanceValue');
    const userMenu = document.getElementById('userMenu');
    const avatarLetter = document.getElementById('avatarLetter');
    const adminBtn = document.getElementById('adminBtn');

    if(u){
      if(authBtn) authBtn.style.display = 'none';
      if(balancePill) balancePill.style.display = '';
      if(balanceValue) balanceValue.textContent = Utils.formatMoney(u.balance);
      if(userMenu) userMenu.style.display = '';
      if(avatarLetter) avatarLetter.textContent = Utils.avatarLetter(u.login);
      if(adminBtn) adminBtn.style.display = u.role === 'admin' ? '' : 'none';
    } else {
      if(authBtn) authBtn.style.display = '';
      if(balancePill) balancePill.style.display = 'none';
      if(userMenu) userMenu.style.display = 'none';
      if(adminBtn) adminBtn.style.display = 'none';
    }

    if(window.Notifications) Notifications.updateBadge();
  };

  const back = () => history.back();

  const init = () => {
    const hash = location.hash.slice(1);
    if(hash){
      const [page, qs] = hash.split('?');
      const params = {};
      if(qs){
        new URLSearchParams(qs).forEach((v, k) => params[k] = v);
      }
      if(routes[page]){
        renderPage(page, params);
        return;
      }
    }
    go('home', {}, true);
  };

  window.addEventListener('popstate', (e) => {
    if(e.state && e.state.page){
      renderPage(e.state.page, e.state.params || {});
    } else {
      const hash = location.hash.slice(1) || 'home';
      const [page, qs] = hash.split('?');
      const params = {};
      if(qs) new URLSearchParams(qs).forEach((v, k) => params[k] = v);
      renderPage(page, params);
    }
  });

  return { register, registerMany, getRoute, go, back, init, updateHeader };

})();