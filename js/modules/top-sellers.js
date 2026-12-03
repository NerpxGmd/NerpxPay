/* ============================================================
   NERXPAY — Топы и рейтинги
   ============================================================ */

const TopSellers = (() => {

  const getTopGames = (days = 7, limit = 10) => {
    const cutoff = Date.now() - days * 86400000;
    const stats = {};
    
    State.orders.filter(o => o.status === 'completed' && o.completedAt >= cutoff).forEach(o => {
      stats[o.gameId] = (stats[o.gameId] || 0) + o.price;
    });

    return Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([gid, sum]) => ({game: State.getGame(gid), sum, gameId: gid}))
      .filter(x => x.game);
  };

  const renderTopGames = () => {
    let list = getTopGames(7, 6);
    if(!list.length) {
      list = GAMES_TOP.slice(0, 6).map(g => ({game: g, sum: 0, gameId: g.id}));
    }

    return `
      <div class="card">
        <div class="card__title">🔥 Топ игр</div>
        ${list.map((g, i) => {
          
          // Формируем картинку
          let imgUrl = g.game.img;
          if (!imgUrl && g.game.appid) {
            imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.game.appid}/library_600x900.jpg`;
          }

          return `
            <div class="top-seller" onclick="Router.go('game',{id:'${g.gameId}'})">
              <div class="top-seller__rank">${i + 1}</div>
              
              <!-- ВЫВОДИМ КАРТИНКУ -->
              <div style="width:28px; height:28px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2); margin-right:8px;">
                ${imgUrl 
                  ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.game.name ? g.game.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                  : (g.game.name ? g.game.name.substring(0,2).toUpperCase() : '🎮')
                }
              </div>

              <div class="top-seller__body">
                <div class="top-seller__name">${Utils.esc(g.game.name)}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  const renderPage = (app) => {
    app.innerHTML = `
      <h1>🏆 Рейтинги NerpxPay</h1>
      <p class="muted" style="margin-bottom:24px">Топы за последние 7 дней</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px">
        ${renderTopGames()}
        <div class="card">
          <div class="card__title">Лучшие продавцы</div>
          <div class="empty" style="padding:20px">Скоро здесь появятся лучшие продавцы</div>
        </div>
      </div>
    `;
  };

  return { renderTopGames, renderPage };
})();

Router.register('top', {
  title: 'Рейтинги',
  render: (app) => TopSellers.renderPage(app),
});