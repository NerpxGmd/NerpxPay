/* ============================================================
   NERXPAY — Аукционы
   ============================================================ */

const Auctions = (() => {

  const renderPage = (app) => {
    const u = State.user;
    // Получаем все товары, которые помечены как аукцион (в демо создадим искусственно)
    const auctions = State.products.filter(p => p.status === 'approved').slice(0, 6);

    app.innerHTML = `
      <h1>🔨 Аукционы</h1>
      <p class="muted" style="margin-bottom:24px">Редкие предметы и аккаунты. Сделайте ставку!</p>

      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(320px, 1fr)); gap:20px;">
        ${auctions.map(p => {
          const g = State.getGame(p.gameId) || {name:'Game'};
          let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
          
          // Искусственно генерируем время окончания (от 1 до 24 часов)
          const endTime = p.auctionEnd || (Date.now() + Utils.randomInt(1, 24) * 3600000);
          
          return `
            <div class="card" style="padding:0; overflow:hidden;">
              <div style="height:160px; background:var(--bg-3); position:relative;">
                ${imgUrl ? `<img src="${imgUrl}" style="width:100%; height:100%; object-fit:cover; opacity:0.7;">` : ''}
                <div style="position:absolute; top:12px; right:12px; background:var(--red); color:#fff; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:700;">
                  🔥 АУКЦИОН
                </div>
              </div>
              <div style="padding:20px;">
                <div style="font-weight:700; font-size:16px; margin-bottom:6px;">${Utils.esc(p.title)}</div>
                <div class="muted" style="font-size:13px; margin-bottom:16px;">Продавец: ${Utils.esc(p.seller)}</div>
                
                <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:16px;">
                  <div>
                    <div style="font-size:11px; color:var(--text-3); text-transform:uppercase;">Текущая ставка</div>
                    <div style="font-size:24px; font-weight:800; color:var(--gold);">${Utils.formatMoney(p.price)} ₽</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:11px; color:var(--text-3); text-transform:uppercase;">До конца</div>
                    <div id="timer-${p.id}" style="font-size:16px; font-weight:700; color:var(--text);">--:--:--</div>
                  </div>
                </div>

                <div style="display:flex; gap:8px;">
                  <input id="bid-${p.id}" type="number" placeholder="Ваша ставка" style="flex:1; padding:10px; background:var(--bg-3); border:1px solid var(--border); border-radius:8px; color:var(--text);">
                  <button class="btn btn--primary" onclick="Auctions.bid('${p.id}')">Ставка</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Запускаем таймеры
    auctions.forEach(p => {
      const endTime = p.auctionEnd || (Date.now() + 3600000);
      const el = document.getElementById(`timer-${p.id}`);
      if(!el) return;
      
      setInterval(() => {
        const left = endTime - Date.now();
        if(left <= 0){ el.textContent = 'Завершен'; el.style.color = 'var(--red)'; return; }
        
        const h = Math.floor(left / 3600000);
        const m = Math.floor((left % 3600000) / 60000);
        const s = Math.floor((left % 60000) / 1000);
        el.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      }, 1000);
    });
  };

  const bid = (productId) => {
    const u = State.user;
    if(!u){ toast('Войдите', 'error'); Router.go('auth'); return; }

    const p = State.getProduct(productId);
    const val = parseInt(document.getElementById(`bid-${productId}`).value);

    if(!val || val <= p.price){ toast('Ставка должна быть выше текущей цены', 'error'); return; }
    if(val > u.balance){ toast('Недостаточно средств', 'error'); return; }

    // В демо просто обновляем цену
    State.updateProduct(productId, { price: val });
    toast('Ставка принята!', 'success');
    renderPage(document.getElementById('app'));
  };

  return { renderPage, bid };
})();

Router.register('auctions', {
  title: 'Аукционы',
  render: (app) => Auctions.renderPage(app),
});