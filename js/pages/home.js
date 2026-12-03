/* ============================================================
   NERXPAY — Главная страница
   ============================================================ */

Router.register('home', {
  title: 'Главная',
  render: (app) => {
    const user = State.user;
    const totalProducts = State.products.filter(p => p.status === 'approved').length;
    const totalUsers = State.users.length;
    const totalOrders = State.orders.length;

    const topGames = GAMES_TOP.slice(0, 16); 
    const allGames = State.getGames().slice(0, 24);

    const latestProducts = [...State.products]
      .filter(p => p.status === 'approved')
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 18); 

    // --- ВСТРОЕННЫЙ ВИДЖЕТ "СЕЙЧАС ПОКУПАЮТ" ---
    const recentOrders = State.orders.filter(o => o.status === 'completed').slice(0, 5);
    let feedHtml = '';
    if (recentOrders.length > 0) {
      feedHtml = recentOrders.map(o => {
        const g = State.getGame(o.gameId) || {name:'Game'};
        let imgUrl = g.img;
        if (!imgUrl && g.appid) {
          imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
        }
        return `
          <div class="live-item" onclick="Router.go('game',{id:'${o.gameId}'})">
            <div class="live-item__icon" style="width:32px; height:32px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2); margin-right:10px;">
              ${imgUrl 
                ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
              }
            </div>
            <div class="live-item__body">
              <div class="live-item__title">${Utils.esc(o.productTitle)}</div>
              <div class="live-item__meta"><b>${Utils.esc(o.buyer)}</b> купил у <b>${Utils.esc(o.seller)}</b></div>
            </div>
            <div class="live-item__price">${Utils.formatMoney(o.price)}₽</div>
          </div>
        `;
      }).join('');
    } else {
      const fakeProducts = State.products.filter(p => p.status === 'approved').slice(0, 5);
      feedHtml = fakeProducts.map(p => {
        const g = State.getGame(p.gameId) || {name:'Game'};
        let imgUrl = g.img;
        if (!imgUrl && g.appid) {
          imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
        }
        return `
          <div class="live-item">
            <div class="live-item__icon" style="width:32px; height:32px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2); margin-right:10px;">
              ${imgUrl 
                ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
              }
            </div>
            <div class="live-item__body">
              <div class="live-item__title">${Utils.esc(p.title)}</div>
              <div class="live-item__meta">Кто-то купил у <b>${Utils.esc(p.seller)}</b></div>
            </div>
            <div class="live-item__price">${Utils.formatMoney(p.price)}₽</div>
          </div>
        `;
      }).join('');
    }

    // --- ВСТРОЕННЫЙ ВИДЖЕТ "ТОП ИГР" ---
    const topGamesHtml = GAMES_TOP.slice(0, 12).map((g, i) => {
      let imgUrl = g.img;
      if (!imgUrl && g.appid) {
        imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
      }
      return `
        <div class="top-seller" onclick="Router.go('game',{id:'${g.id}'})">
          <div class="top-seller__rank">${i + 1}</div>
          <div style="width:28px; height:28px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2); margin-right:8px;">
            ${imgUrl 
              ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
              : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
            }
          </div>
          <div class="top-seller__body">
            <div class="top-seller__name">${Utils.esc(g.name)}</div>
          </div>
        </div>
      `;
    }).join('');

    // --- ВСТРОЕННЫЙ ВИДЖЕТ "ТОП ПРОДАВЦОВ" ---
    const topSellersHtml = State.users.filter(u => u.role !== 'admin').slice(0, 4).map((u, i) => `
      <div class="top-seller" onclick="Router.go('profile',{login:'${u.login}'})">
        <div class="top-seller__rank">${i + 1}</div>
        <div class="top-seller__avatar">${Utils.avatarLetter(u.login)}</div>
        <div class="top-seller__body">
          <div class="top-seller__name">${Utils.esc(u.login)}</div>
          <div class="top-seller__stats">⭐ ${State.avgRating(u.login) || '—'}</div>
        </div>
      </div>
    `).join('');

    app.innerHTML = `
      <section class="hero">
        <h1>Игровой маркетплейс <span style="color:var(--accent-2)">NerpxPay</span></h1>
        <p>Аккаунты, предметы и валюта для ${GAMES.length}+ игр. Безопасные сделки с гарантом.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn--primary btn--lg" onclick="Router.go('market')">Перейти в маркет</button>
          <button class="btn btn--lg" onclick="Router.go('live')">🔴 Сейчас покупают</button>
          <button class="btn btn--lg" onclick="Router.go('top')">🏆 Рейтинги</button>
          ${user ? `<button class="btn btn--lg" onclick="Router.go('add')">Выложить товар</button>` : `<button class="btn btn--lg" onclick="Router.go('auth')">Регистрация</button>`}
        </div>
        <div class="hero__stats">
          <div class="hero__stat"><b>${totalProducts}</b><span>товаров</span></div>
          <div class="hero__stat"><b>${totalUsers}</b><span>пользователей</span></div>
          <div class="hero__stat"><b>${totalOrders}</b><span>сделок</span></div>
          <div class="hero__stat"><b>${GAMES.length}</b><span>игр</span></div>
        </div>
      </section>

      <section style="margin-bottom:36px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">
          <h2 style="font-size:22px">Популярные игры</h2>
          <button class="btn btn--sm btn--ghost" onclick="Router.go('market')">Все игры →</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:16px; width:100%;">
          ${topGames.map(g => gameCard(g)).join('')}
        </div>
      </section>

      <div style="display:grid; grid-template-columns: 1fr 340px; gap:24px; margin-bottom:36px; align-items:stretch;">
        <section>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">
            <h2 style="font-size:22px">Свежие товары</h2>
            <button class="btn btn--sm btn--ghost" onclick="Router.go('market')">Все товары →</button>
          </div>
          
          ${latestProducts.length ? `
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:16px; width:100%;">
              ${latestProducts.map(p => Market.productCard(p)).join('')}
            </div>
          ` : '<div class="empty">Пока нет товаров</div>'}
        </section>

        <aside style="display:flex; flex-direction:column; gap:16px; height:100%;">
          <div class="live-feed">
            <div class="live-feed__head">
              <span class="live-dot"></span>
              <span style="font-weight:700;font-size:13px">Сейчас покупают</span>
            </div>
            ${feedHtml}
          </div>

          <div class="card" style="flex:1; display:flex; flex-direction:column;">
            <div class="card__title">🔥 Топ игр</div>
            <div style="flex:1; display:flex; flex-direction:column; justify-content:flex-start; gap:4px;">
              ${topGamesHtml}
            </div>
          </div>

          <div class="card">
            <div class="card__title">🏆 Лучшие продавцы</div>
            <div>${topSellersHtml}</div>
          </div>
        </aside>
      </div>

      <section style="margin-bottom:36px">
        <h2 style="font-size:22px;margin-bottom:18px">Все игры</h2>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:16px; width:100%;">
          ${allGames.map(g => gameCard(g)).join('')}
        </div>
      </section>
    `;
  }
});

/* ---------- Функция рендера карточки игры ---------- */
function gameCard(g){
  const count = State.productsByGame(g.id).length;
  const isTop = g.tag === 'TOP' || g.tag === 'NEW';
  const badge = isTop ? `<div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);background:#85c226;color:#000;font-size:9px;font-weight:800;padding:2px 8px;border-radius:10px;white-space:nowrap;z-index:2;text-transform:uppercase;letter-spacing:0.5px">${g.tag === 'TOP' ? 'TOP' : 'NEW'}</div>` : '';

  let imgUrl = g.img;
  if (!imgUrl && g.appid) {
    imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
  }

  return `<div class="game-card" onclick="Router.go('game',{id:'${g.id}'})" style="position:relative">
    ${badge}
    <div class="game-card__icon" style="background: #0d0f14; overflow: hidden; padding: 0; border-radius: 20px;">
      <img src="${imgUrl}" alt="${Utils.esc(g.name)}" style="width:100%; height:100%; object-fit:cover; display:block;">
    </div>
    <div class="game-card__name">${Utils.esc(g.name)}</div>
    <div class="game-card__count">${count} предл.</div>
  </div>`;
}

const Home = {
  goCategory(cat){
    State.resetFilters();
    State.filters.cat = cat;
    Router.go('market');
  }
};