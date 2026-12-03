/* ============================================================
   NERXPAY — Кейсы (Случайное время прокрутки)
   ============================================================ */

const Cases = (() => {
  const COST = 1000; // Цена кейса

  const open = () => {
    const u = State.user;
    if(u.balance < COST){ toast('Недостаточно средств. Нужно 1000₽', 'error'); Router.go('wallet'); return; }

    const approved = State.products.filter(p => p.status === 'approved');
    if(!approved.length){ toast('На маркете нет товаров', 'error'); return; }

    // Списание средств
    State.updateUser(u.id, { balance: u.balance - COST });
    State.addTransaction({ userId: u.id, type: 'withdraw', amount: -COST, description: 'Открытие кейса' });
    Router.updateHeader();

    const btn = document.querySelector('#app .btn--primary');
    const res = document.getElementById('caseResult');
    btn.disabled = true;
    btn.textContent = 'Крутим...';
    btn.style.opacity = '0.5';
    
    // Создаем визуальную рулетку
    res.innerHTML = `
      <div style="width:100%; max-width:600px; margin:0 auto; overflow:hidden; background:var(--bg-3); border-radius:12px; padding:16px 0; margin-bottom:16px; position:relative;">
        <div id="rouletteTrack" style="display:flex; gap:12px; white-space:nowrap; will-change: transform;">
          <!-- Заполним карточками -->
        </div>
        <!-- Указатель -->
        <div style="position:absolute; top:0; bottom:0; left:50%; width:4px; background:var(--accent); transform:translateX(-50%); z-index:10; box-shadow:0 0 15px var(--accent);"></div>
      </div>
      <div style="color:var(--text-3); font-size:14px;">Крутим...</div>
    `;

    const track = document.getElementById('rouletteTrack');
    let itemsHtml = '';
    
    // Генерируем 100 случайных элементов для анимации
    for(let i=0; i<100; i++) {
      const p = approved[Utils.randomInt(0, approved.length - 1)];
      const g = State.getGame(p.gameId) || {name:'Game'};
      let imgUrl = g.img;
      if (!imgUrl && g.appid) {
        imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
      }
      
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

    // Анимация быстрой прокрутки
    let currentOffset = 0;
    const speed = 20; // Очень быстрая скорость (20мс)
    
    // Генерируем случайное время от 4 до 10 секунд
    const totalTime = Utils.randomInt(4000, 10000); 
    const startTime = Date.now();
    
    // Обновляем текст подсказки, чтобы показать время (опционально)
    const hintEl = res.querySelector('div[style*="color:var(--text-3)"]');
    if(hintEl) hintEl.textContent = `Крутим... (${(totalTime/1000).toFixed(1)} сек)`;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      
      // Если время вышло, останавливаемся
      if(elapsed >= totalTime) {
        clearInterval(interval);
        
        // Финальная остановка
        track.style.transition = 'transform 1.5s cubic-bezier(0.15, 1, 0.3, 1)';
        // Сдвигаем на рандомное расстояние, чтобы указатель встал на определенный элемент
        track.style.transform = `translateX(${currentOffset - (Utils.randomInt(3, 6) * 152)}px)`;

        setTimeout(() => {
          const win = approved[Utils.randomInt(0, approved.length - 1)];
          const winGame = State.getGame(win.gameId) || {name:'Game'};
          let winImg = winGame.img || (winGame.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${winGame.appid}/library_600x900.jpg` : '');
          
          res.innerHTML = `
            <div style="color:var(--green); font-size:26px; margin-bottom:16px; animation: fadeIn 0.5s; font-weight:800;">🎉 ВЫ ВЫИГРАЛИ!</div>
            <div class="card" style="display:flex; text-align:left; max-width:400px; margin:0 auto; border-color:var(--gold); background:linear-gradient(135deg, rgba(255,215,0,0.1), transparent); overflow:hidden; padding:0;">
              <div style="width:100px; height:100px; flex-shrink:0; background:var(--bg-3);">
                 ${winImg ? `<img src="${winImg}" style="width:100%; height:100%; object-fit:cover;">` : ''}
              </div>
              <div style="padding:16px; flex:1;">
                <div style="font-weight:700; margin-bottom:4px;">${Utils.esc(win.title)}</div>
                <div class="muted" style="font-size:13px;">Продавец: ${Utils.esc(win.seller)}</div>
                <div class="price" style="margin-top:8px; color:var(--gold);">${Utils.formatMoney(win.price)}₽</div>
              </div>
            </div>
            <div style="margin-top:24px;">
              <button class="btn btn--green btn--lg" onclick="Cases.addToOrders('${win.id}')">Забрать в заказы</button>
            </div>
          `;
          
          btn.disabled = false;
          btn.textContent = `Открыть еще за 1000 ₽`;
          btn.style.opacity = '1';
        }, 1500); // Ждем окончания финальной остановки
        return;
      }

      // Двигаем ленту
      currentOffset -= 20; // Скорость сдвига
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
    Router.go('orders');
  };

  return { open, addToOrders };
})();

Router.register('cases', {
  title: 'Кейсы',
  render: (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }
    app.innerHTML = `
      <div style="max-width:800px; margin:0 auto; padding-top:20px; text-align:center;">
        <h1 style="font-size:36px; margin-bottom:12px;">🎰 Кейсы</h1>
        <p class="muted" style="margin-bottom:32px; font-size:16px;">Испытай удачу! Шанс выбить дорогой товар!</p>
        <div class="card" style="padding:40px; border:1px solid var(--accent); background:linear-gradient(135deg, rgba(46,107,255,0.05), transparent);">
          <div style="font-size:80px; margin-bottom:20px; text-shadow:0 10px 20px rgba(0,0,0,0.5);">🎁</div>
          <h2 style="font-size:24px; font-weight:800; margin-bottom:12px;">Стандартный кейс</h2>
          <p class="muted" style="margin-bottom:24px;">Внутри товары от 100₽ до 5000₽.</p>
          <button class="btn btn--primary btn--lg" onclick="Cases.open()" style="font-size:18px; padding:16px 48px; border-radius:50px; box-shadow:0 10px 30px rgba(46,107,255,0.4);">
            Открыть за 1000 ₽
          </button>
          <div id="caseResult" style="margin-top:24px; font-weight:700; font-size:18px;"></div>
        </div>
      </div>
    `;
  }
});