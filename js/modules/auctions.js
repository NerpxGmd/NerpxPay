/* ============================================================
   NERXPAY — Аукционы (с таймером, продлением и завершением)
   ============================================================ */

const Auctions = (() => {

  let timerInterval = null;

  const renderPage = (app) => {
    const u = State.user;
    
    // Берем только одобренные товары, которые выставлены на аукцион
    const auctions = State.products.filter(p => p.status === 'approved' && p.isAuction === true);

    if (timerInterval) clearInterval(timerInterval);

    app.innerHTML = `
      <h1>🔨 Аукционы</h1>
      <p class="muted" style="margin-bottom:24px">Редкие предметы и аккаунты. Сделайте ставку и заберите лот!</p>

      ${auctions.length ? `
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(320px, 1fr)); gap:20px;">
          ${auctions.map(p => {
            const g = State.getGame(p.gameId) || {name:'Game'};
            let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
            
            const isOwner = u && u.login === p.seller;
            const isLeader = u && p.lastBidder === u.login;

            const now = Date.now();
            const timeLeft = p.auctionEnds ? p.auctionEnds - now : 0;
            const isEnded = timeLeft <= 0;
            const timeStr = formatTime(timeLeft);

            return `
              <div class="card" style="padding:0; overflow:hidden; border-color: ${isEnded ? 'var(--red)' : (isLeader ? 'var(--green)' : 'var(--border)')};">
                <div style="height:180px; background:var(--bg-3); position:relative;">
                  ${imgUrl ? `<img src="${imgUrl}" style="width:100%; height:100%; object-fit:cover; opacity:${isEnded ? '0.4' : '1'};">` : ''}
                  
                  ${isEnded 
                    ? `<div style="position:absolute; top:12px; right:12px; background:var(--red); color:#fff; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:700;">ЗАВЕРШЕН</div>`
                    : `<div style="position:absolute; top:12px; right:12px; background:var(--red); color:#fff; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:700;">🔥 АУКЦИОН</div>`
                  }
                  
                  ${!isEnded && isLeader ? `<div style="position:absolute; top:12px; left:12px; background:var(--green); color:#062; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:700;">ВАША СТАВКА</div>` : ''}
                  
                  <div style="position:absolute; bottom:12px; right:12px; background:rgba(0,0,0,0.8); color:#fff; padding:4px 12px; border-radius:8px; font-size:12px; font-weight:700; backdrop-filter:blur(4px);">
                    ⏱ ${isEnded ? 'Завершен' : timeStr}
                  </div>
                </div>
                
                <div style="padding:20px;">
                  <div style="font-weight:700; font-size:16px; margin-bottom:6px;">${Utils.esc(p.title)}</div>
                  <div class="muted" style="font-size:13px; margin-bottom:16px;">Продавец: ${Utils.esc(p.seller)}</div>
                  
                  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:16px;">
                    <div>
                      <div style="font-size:11px; color:var(--text-3); text-transform:uppercase;">Текущая ставка</div>
                      <div style="font-size:24px; font-weight:800; color:var(--gold);">${Utils.formatMoney(p.price)} ₽</div>
                      <div style="font-size:11px; color:var(--text-3); margin-top:4px;">Лидер: ${isLeader ? 'Вы' : (p.lastBidder || 'Нет')}</div>
                    </div>
                  </div>

                  ${isEnded ? `
                    <div style="background:var(--bg-3); text-align:center; padding:16px; border-radius:8px; font-weight:600; color:var(--red);">
                      Аукцион завершен
                    </div>
                  ` : isOwner ? `
                    <div style="background:var(--bg-3); text-align:center; padding:10px; border-radius:8px; font-weight:600; color:var(--text-3);">Это ваш лот</div>
                  ` : `
                    <div style="display:flex; gap:8px;">
                      <input id="bid-${p.id}" type="number" placeholder="Ваша ставка (мин. ${p.price + 50})" style="flex:1; padding:10px; background:var(--bg-3); border:1px solid var(--border); border-radius:8px; color:var(--text);">
                      <button class="btn btn--primary" onclick="Auctions.bid('${p.id}')">Ставка</button>
                    </div>
                    ${p.buyout ? `
                      <button class="btn btn--green" style="width:100%; margin-top:8px;" onclick="Escrow.startCheckout('${p.id}')">
                        Купить сейчас за ${Utils.formatMoney(p.buyout)} ₽
                      </button>
                    ` : ''}
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `<div class="empty"><div class="empty__icon">🔨</div>Пока нет активных аукционов</div>`}
    `;

    // Запускаем обновление таймеров каждую секунду
    timerInterval = setInterval(() => {
      if (State.lastPage === 'auctions') {
        renderPage(document.getElementById('app'));
      }
    }, 1000);
  };

  const formatTime = (ms) => {
    if (ms <= 0) return 'Завершен';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  };

  const bid = (productId) => {
    const u = State.user;
    if(!u){ toast('Войдите', 'error'); Router.go('auth'); return; }

    const p = State.getProduct(productId);
    if (!p) return;

    if (p.auctionEnds && p.auctionEnds <= Date.now()) {
      toast('Аукцион уже завершен', 'error');
      return;
    }

    const val = parseInt(document.getElementById(`bid-${productId}`).value);
    if(!val || val <= p.price){ toast('Ставка должна быть выше текущей цены', 'error'); return; }
    if(val > u.balance){ toast('Недостаточно средств', 'error'); return; }
    if (u.login === p.seller) { toast('Вы не можете делать ставку на свой товар', 'error'); return; }

    if (p.lastBidder && p.lastBid) {
      const prevUser = State.getUser(p.lastBidder);
      if (prevUser) {
        State.updateUser(prevUser.id, { balance: prevUser.balance + p.lastBid });
        Notifications.push(prevUser.id, {
          type: 'warning', title: 'Ставка перебита', text: `Кто-то поставил больше за лот "${p.title}". Ваши средства возвращены.`
        });
      }
    }

    State.updateUser(u.id, { balance: u.balance - val });

    let newAuctionEnds = p.auctionEnds;
    const now = Date.now();
    if (p.auctionEnds && (p.auctionEnds - now) < 5 * 60000) {
      newAuctionEnds = now + 20 * 60000;
      toast('Аукцион продлен на 20 минут!', 'success');
    }

    State.updateProduct(productId, { 
      price: val,
      lastBidder: u.login,
      lastBid: val,
      auctionEnds: newAuctionEnds
    });

    toast('Ставка принята! Вы лидер.', 'success');
    Router.updateHeader();
    renderPage(document.getElementById('app'));
  };

  return { renderPage, bid };
})();

Router.register('auctions', {
  title: 'Аукционы',
  render: (app) => Auctions.renderPage(app),
});