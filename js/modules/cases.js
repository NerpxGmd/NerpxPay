/* ============================================================
   NERXPAY — Кейсы (Рулетка в модальном окне)
   ============================================================ */

const Cases = (() => {

  const CASES_LIST = [
    { id: 'daily',    name: 'Ежедневный',   icon: '🎁', price: 0,    type: 'all',      maxPrice: 50,  cooldown: 86400000 },
    { id: 'weekly',   name: 'Еженедельный', icon: '📦', price: 0,    type: 'all',      maxPrice: 125, cooldown: 604800000 },
    { id: 'monthly',  name: 'Ежемесячный',  icon: '🎉', price: 0,    type: 'all',      maxPrice: 250, cooldown: 2592000000 },
    { id: 'item',     name: 'Кейс предметов',icon: '🗡️', price: 500,  type: 'item',     maxPrice: 99999 },
    { id: 'account',  name: 'Кейс аккаунтов',icon: '👤', price: 1000, type: 'account',  maxPrice: 99999 },
    { id: 'key',      name: 'Кейс ключей',   icon: '🔑', price: 300,  type: 'key',      maxPrice: 99999 },
    { id: 'currency', name: 'Кейс валюты',   icon: '💰', price: 400,  type: 'currency', maxPrice: 99999 },
    { id: 'boost',    name: 'Кейс прокачки', icon: '⚡', price: 700,  type: 'boost',    maxPrice: 99999 },
  ];

  const renderPage = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    const now = Date.now();
    const dailyTimeLeft = Math.max(0, 86400000 - (now - (u.lastDailyCase || 0)));
    const weeklyTimeLeft = Math.max(0, 604800000 - (now - (u.lastWeeklyCase || 0)));
    const monthlyTimeLeft = Math.max(0, 2592000000 - (now - (u.lastMonthlyCase || 0)));

    app.innerHTML = `
      <div style="max-width:1000px; margin:0 auto; padding-top:20px; text-align:center;">
        <h1 style="font-size:36px; margin-bottom:12px;">🎰 Кейсы</h1>
        <p class="muted" style="margin-bottom:32px; font-size:16px;">Испытай удачу! Выбери свой кейс.</p>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:20px;">
          ${CASES_LIST.map(c => {
            let canOpen = true, timeStr = '', btnText = `Открыть за ${c.price} ₽`;
            if (c.id === 'daily') { canOpen = dailyTimeLeft <= 0; if(!canOpen) timeStr = formatTime(dailyTimeLeft); btnText = 'Открыть бесплатно'; }
            if (c.id === 'weekly') { canOpen = weeklyTimeLeft <= 0; if(!canOpen) timeStr = formatTime(weeklyTimeLeft); btnText = 'Открыть бесплатно'; }
            if (c.id === 'monthly') { canOpen = monthlyTimeLeft <= 0; if(!canOpen) timeStr = formatTime(monthlyTimeLeft); btnText = 'Открыть бесплатно'; }

            return `
              <div class="card" style="padding:24px; border:1px solid var(--border); background:linear-gradient(135deg, rgba(46,107,255,0.05), transparent); display:flex; flex-direction:column; align-items:center;">
                <div style="font-size:64px; margin-bottom:16px; filter:drop-shadow(0 10px 20px rgba(0,0,0,0.5));">${c.icon}</div>
                <h3 style="font-size:18px; font-weight:800; margin-bottom:8px;">${c.name}</h3>
                <p class="muted" style="font-size:12px; margin-bottom:16px;">
                  ${c.type === 'all' ? 'Товары до ' + c.maxPrice + '₽' : 'Только ' + getTypeName(c.type)}
                </p>
                ${!canOpen ? `<div style="background:var(--bg-3); padding:10px; border-radius:8px; font-weight:700; color:var(--gold); margin-bottom:16px;">Доступно через: ${timeStr}</div>` : `<div style="height:42px; margin-bottom:16px;"></div>`}
                <button class="btn ${canOpen ? 'btn--primary' : 'btn--ghost'}" style="width:100%; margin-top:auto;" ${canOpen ? `onclick="Cases.open('${c.id}')"` : 'disabled'}>${canOpen ? btnText : 'Недоступно'}</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  };

  const getTypeName = (type) => { const t = PRODUCT_TYPES_MAP[type]; return t ? t.name : type; };
  const formatTime = (ms) => {
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h > 0 ? `${h} ч ${m} мин` : `${m} мин`;
  };

  const open = (caseId) => {
    const u = State.user;
    const c = CASES_LIST.find(x => x.id === caseId);
    if(!c) return;

    const now = Date.now();
    if (c.id === 'daily' && now - (u.lastDailyCase || 0) < 86400000) { toast('Кейс еще не готов', 'error'); return; }
    if (c.id === 'weekly' && now - (u.lastWeeklyCase || 0) < 604800000) { toast('Кейс еще не готов', 'error'); return; }
    if (c.id === 'monthly' && now - (u.lastMonthlyCase || 0) < 2592000000) { toast('Кейс еще не готов', 'error'); return; }
    if (u.balance < c.price) { toast('Недостаточно средств', 'error'); return; }

    let pool = State.products.filter(p => p.status === 'approved');
    if (c.type !== 'all') pool = pool.filter(p => p.type === c.type);
    if (c.maxPrice) pool = pool.filter(p => p.price <= c.maxPrice);
    if (pool.length === 0) { toast('В этом кейсе пока нет товаров', 'error'); return; }

    if (c.price > 0) {
      State.updateUser(u.id, { balance: u.balance - c.price });
      State.addTransaction({ userId: u.id, type: 'withdraw', amount: -c.price, description: `Открытие кейса: ${c.name}` });
    }
    if (c.id === 'daily') State.updateUser(u.id, { lastDailyCase: now });
    if (c.id === 'weekly') State.updateUser(u.id, { lastWeeklyCase: now });
    if (c.id === 'monthly') State.updateUser(u.id, { lastMonthlyCase: now });

    // --- СОЗДАЕМ МОДАЛЬНОЕ ОКНО ---
    const modal = document.getElementById('modal');
    const content = document.getElementById('modalContent');
    modal.classList.add('open');
    
    content.innerHTML = `
      <div style="text-align:center;">
        <h3 style="margin-bottom:20px;">${c.icon} ${c.name}</h3>
        <div style="width:100%; max-width:600px; margin:0 auto; overflow:hidden; background:var(--bg-3); border-radius:12px; padding:16px 0; position:relative;">
          <div id="rouletteTrack" style="display:flex; gap:12px; white-space:nowrap; will-change: transform; transition: transform 0.1s linear;"></div>
          <div style="position:absolute; top:0; bottom:0; left:50%; width:4px; background:var(--accent); transform:translateX(-50%); z-index:10; box-shadow:0 0 15px var(--accent);"></div>
        </div>
        <div id="caseResult" style="margin-top:20px; font-weight:700;"></div>
      </div>
    `;

    const track = document.getElementById('rouletteTrack');
    let itemsHtml = '';
    
    // Выбираем победителя ЗАРАНЕЕ
    const winItem = pool[Utils.randomInt(0, pool.length - 1)];
    const winIndex = 50; // Победный элемент будет в середине ленты

    for(let i=0; i<100; i++) {
      const p = (i === winIndex) ? winItem : pool[Utils.randomInt(0, pool.length - 1)];
      const g = State.getGame(p.gameId) || {name:'Game'};
      let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
      
      itemsHtml += `
        <div style="width:140px; height:140px; flex-shrink:0; background:var(--bg-2); border:1px solid var(--border); border-radius:10px; overflow:hidden; position:relative;">
           ${imgUrl 
             ? `<img src="${imgUrl}" style="width:100%; height:100%; object-fit:cover; opacity:0.8;" onerror="this.style.display='none'; this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; this.parentNode.style.display='flex'; this.parentNode.style.alignItems='center'; this.parentNode.style.justifyContent='center'; this.parentNode.style.fontSize='20px'; this.parentNode.style.fontWeight='bold';">`
             : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:24px;">🎮</div>`
           }
           <div style="position:absolute; bottom:0; left:0; right:0; background:rgba(0,0,0,0.8); font-size:11px; padding:6px 4px; text-align:center; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${Utils.esc(p.title)}</div>
        </div>
      `;
    }
    track.innerHTML = itemsHtml;

    let currentOffset = 0;
    const speed = 20; 
    const totalTime = Utils.randomInt(4000, 10000);
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if(elapsed >= totalTime) {
        clearInterval(interval);
        
        // Плавная остановка на победном элементе
        // 152 = ширина элемента (140) + отступ (12)
        const targetOffset = (winIndex * 152) + (152 / 2) - 300; // 300 - половина ширины окна
        track.style.transition = 'transform 2s cubic-bezier(0.1, 0.8, 0.2, 1)';
        track.style.transform = `translateX(-${targetOffset}px)`;

        setTimeout(() => {
          const winGame = State.getGame(winItem.gameId) || {name:'Game'};
          let winImg = winGame.img || (winGame.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${winGame.appid}/library_600x900.jpg` : '');
          
          document.getElementById('caseResult').innerHTML = `
            <div style="color:var(--green); font-size:24px; margin-bottom:12px;">🎉 ВЫ ВЫИГРАЛИ!</div>
            <div class="card" style="display:flex; text-align:left; margin:0 auto; border-color:var(--gold); background:linear-gradient(135deg, rgba(255,215,0,0.1), transparent); overflow:hidden; padding:0; max-width:340px;">
              <div style="width:80px; height:80px; flex-shrink:0; background:var(--bg-3);">
                 ${winImg ? `<img src="${winImg}" style="width:100%; height:100%; object-fit:cover;">` : ''}
              </div>
              <div style="padding:12px; flex:1;">
                <div style="font-weight:700; font-size:14px;">${Utils.esc(winItem.title)}</div>
                <div class="muted" style="font-size:12px;">${Utils.esc(winItem.seller)}</div>
                <div class="price" style="margin-top:4px; color:var(--gold); font-size:16px;">${Utils.formatMoney(winItem.price)}₽</div>
              </div>
            </div>
            <div style="margin-top:20px;">
              <button class="btn btn--green" onclick="Cases.addToOrders('${winItem.id}')">Забрать в заказы</button>
            </div>
          `;
        }, 2000); 
        return;
      }
      currentOffset -= 20;
      track.style.transform = `translateX(${currentOffset}px)`;
    }, speed);
  };

  const addToOrders = (productId) => {
    const u = State.user;
    const p = State.getProduct(productId);
    
    State.addOrder({
      id: Utils.uid('o_'), productId: p.id, productTitle: '🎁 ' + p.title, gameId: p.gameId,
      price: 0, buyerId: u.id, buyer: u.login, seller: p.seller, status: 'completed', createdAt: Date.now()
    });

    if(window.Notifications) Notifications.pushToCurrent({ type: 'order', title: 'Кейс открыт', text: `Вы выиграли ${p.title}!` });
    toast('Товар добавлен в заказы!', 'success');
    Utils.closeModal(); // Закрываем рулетку
    Router.go('orders');
  };

  return { renderPage, open, addToOrders };
})();

Router.register('cases', {
  title: 'Кейсы',
  render: (app) => Cases.renderPage(app),
});