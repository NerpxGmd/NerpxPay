/* ============================================================
   NERXPAY — Лента «Сейчас покупают»
   ============================================================ */

const LiveFeed = (() => {

  let intervalId = null;
  let feedItems = [];

  const getRecentSales = (limit = 10) => {
    return [...State.orders]
      .filter(o => o.status === 'completed' && o.completedAt)
      .sort((a, b) => b.completedAt - a.completedAt)
      .slice(0, limit);
  };

  const generateFakeEvent = () => {
    const approved = State.products.filter(p => p.status === 'approved');
    if(!approved.length) return null;
    const p = Utils.pick(approved);
    const buyer = Utils.pick(State.users.filter(u => u.role !== 'admin'));
    if(!buyer) return null;
    return {
      id: Utils.uid('lf_'),
      gameId: p.gameId,
      productTitle: p.title,
      price: p.price,
      buyer: buyer.login,
      seller: p.seller,
      time: Date.now(),
      fake: true,
    };
  };

  const init = () => {
    feedItems = getRecentSales(8).map(o => ({
      id: o.id, gameId: o.gameId, productTitle: o.productTitle,
      price: o.price, buyer: o.buyer, seller: o.seller, time: o.completedAt,
    }));

    while(feedItems.length < 6){
      const f = generateFakeEvent();
      if(f) feedItems.push(f);
      else break;
    }
  };

  // Отрисовка компактной ленты (для главной страницы)
  const renderCompact = () => {
    const items = feedItems.slice(0, 6);
    if(!items.length){
      return `<div class="muted" style="font-size:13px;text-align:center;padding:14px">Сделок пока нет</div>`;
    }

    return `
      <div class="live-feed">
        <div class="live-feed__head">
          <span class="live-dot"></span>
          <span style="font-weight:700;font-size:13px">Сейчас покупают</span>
        </div>
        ${items.map(item => {
          const g = State.getGame(item.gameId) || {name:'Game'};
          
          let imgUrl = g.img;
          if (!imgUrl && g.appid) {
            imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
          }

          return `
            <div class="live-item" onclick="Router.go('game',{id:'${item.gameId}'})">
              <div class="live-item__icon" style="width:32px; height:32px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2); margin-right:10px;">
                ${imgUrl 
                  ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                  : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
                }
              </div>
              <div class="live-item__body">
                <div class="live-item__title">${Utils.esc(item.productTitle)}</div>
                <div class="live-item__meta">
                  <b>${Utils.esc(item.buyer)}</b> купил у <b>${Utils.esc(item.seller)}</b>
                </div>
              </div>
              <div class="live-item__price">${Utils.formatMoney(item.price)}₽</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  // Отрисовка полной страницы (для вкладки Live)
  const renderPage = (app) => {
    init();
    const items = getRecentSales(50);
    const fake = [];
    while(items.length + fake.length < 20){
      const f = generateFakeEvent();
      if(f) fake.push(f);
      else break;
    }
    const all = [...items.map(o => ({
      id: o.id, gameId: o.gameId, productTitle: o.productTitle,
      price: o.price, buyer: o.buyer, seller: o.seller, time: o.completedAt, fake: false,
    })), ...fake].sort((a, b) => b.time - a.time);

    app.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
        <h1 style="margin:0">🔴 Сейчас покупают</h1>
        <span class="live-dot" style="width:12px;height:12px"></span>
      </div>
      <p class="muted" style="margin-bottom:24px">Живая лента сделок на платформе</p>

      <div class="card">
        ${all.map(item => {
          const g = State.getGame(item.gameId) || {name:'Game'};
          
          let imgUrl = g.img;
          if (!imgUrl && g.appid) {
            imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
          }

          return `
            <div class="admin-row">
              <div style="width:32px; height:32px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2);">
                ${imgUrl 
                  ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                  : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
                }
              </div>
              <div class="admin-row__main">
                <div style="font-weight:600;font-size:14px">${Utils.esc(item.productTitle)}</div>
                <div class="muted" style="font-size:12px">
                  <b style="color:var(--green)">${Utils.esc(item.buyer)}</b> купил у
                  <b style="color:var(--accent-2)">${Utils.esc(item.seller)}</b>
                  · ${Utils.timeAgo(item.time)}
                </div>
              </div>
              <div style="font-weight:700;color:var(--teal);white-space:nowrap">${Utils.formatMoney(item.price)}₽</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  const startAutoRefresh = () => {
    if(intervalId) return;
    intervalId = setInterval(() => {
      const el = document.querySelector('.live-feed');
      if(!el){ stopAutoRefresh(); return; }
      if(Math.random() > 0.5){
        const f = generateFakeEvent();
        if(f){
          feedItems.unshift(f);
          if(feedItems.length > 6) feedItems.pop();
          el.outerHTML = renderCompact();
        }
      }
    }, 12000);
  };

  const stopAutoRefresh = () => {
    if(intervalId){ clearInterval(intervalId); intervalId = null; }
  };

  return { renderCompact, renderPage, startAutoRefresh, stopAutoRefresh, init };

})();

// РЕГИСТРАЦИЯ СТРАНИЦЫ LIVE (Именно её не хватало!)
Router.register('live', {
  title: 'Сейчас покупают',
  render: (app) => LiveFeed.renderPage(app),
});