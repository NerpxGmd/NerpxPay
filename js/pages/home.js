/* ============================================================
   NERXPAY — Главная страница (с адаптивным слайдером)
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
        const g = State.getGame(o.gameId) || {name:'?'};
        let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
        
        const buyer = State.getUser(o.buyer);
        const seller = State.getUser(o.seller);
        const buyerAvatar = buyer?.customAvatar 
          ? `<div style="width:20px; height:20px; border-radius:50%; background-image:url('${buyer.customAvatar}'); background-size:cover; flex-shrink:0;"></div>`
          : `<div style="width:20px; height:20px; border-radius:50%; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:bold; flex-shrink:0;">${Utils.avatarLetter(o.buyer)}</div>`;
        const sellerAvatar = seller?.customAvatar 
          ? `<div style="width:20px; height:20px; border-radius:50%; background-image:url('${seller.customAvatar}'); background-size:cover; flex-shrink:0;"></div>`
          : `<div style="width:20px; height:20px; border-radius:50%; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:bold; flex-shrink:0;">${Utils.avatarLetter(o.seller)}</div>`;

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
              <div class="live-item__meta" style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                ${buyerAvatar} <b>${Utils.esc(o.buyer)}</b> купил у ${sellerAvatar} <b>${Utils.esc(o.seller)}</b>
              </div>
            </div>
            <div class="live-item__price">${Utils.formatMoney(o.price)}₽</div>
          </div>
        `;
      }).join('');
    } else {
      const fakeProducts = State.products.filter(p => p.status === 'approved').slice(0, 5);
      feedHtml = fakeProducts.map(p => {
        const g = State.getGame(p.gameId) || {name:'?'};
        let imgUrl = g.img || (g.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg` : '');
        const seller = State.getUser(p.seller);
        const sellerAvatar = seller?.customAvatar 
          ? `<div style="width:20px; height:20px; border-radius:50%; background-image:url('${seller.customAvatar}'); background-size:cover; flex-shrink:0;"></div>`
          : `<div style="width:20px; height:20px; border-radius:50%; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:bold; flex-shrink:0;">${Utils.avatarLetter(p.seller)}</div>`;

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
              <div class="live-item__meta" style="display:flex; align-items:center; gap:4px;">Кто-то купил у ${sellerAvatar} <b>${Utils.esc(p.seller)}</b></div>
            </div>
            <div class="live-item__price">${Utils.formatMoney(p.price)}₽</div>
          </div>
        `;
      }).join('');
    }

    // --- ВСТРОЕННЫЙ ВИДЖЕТ "ТОП ИГР" ---
    const topGamesHtml = GAMES_TOP.slice(0, 8).map((g, i) => {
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

    // --- ВСТРОЕННЫЙ ВИДЖЕТ "ТОП ПРОДАВЦОВ" (С АВАТАРКАМИ) ---
    const topSellers = State.users
      .filter(u => u.role !== 'admin' && u.dealsCount > 0) 
      .sort((a, b) => (b.dealsCount || 0) - (a.dealsCount || 0)) 
      .slice(0, 4); 

    const topSellersHtml = topSellers.length > 0 
      ? topSellers.map((u, i) => {
          const avatarHtml = u.customAvatar 
            ? `<div style="width:36px; height:36px; border-radius:50%; background-image:url('${u.customAvatar}'); background-size:cover; flex-shrink:0;"></div>`
            : `<div class="top-seller__avatar">${Utils.avatarLetter(u.login)}</div>`;

          return `
            <div class="top-seller" onclick="Router.go('profile',{login:'${u.login}'})">
              <div class="top-seller__rank">${i + 1}</div>
              ${avatarHtml}
              <div class="top-seller__body">
                <div class="top-seller__name">${Utils.esc(u.login)}</div>
                <div class="top-seller__stats">⭐ ${State.avgRating(u.login) || '—'} · ${u.dealsCount} сделок</div>
              </div>
            </div>
          `;
        }).join('')
      : `<div class="muted" style="padding:10px;text-align:center;">Пока нет продавцов с продажами</div>`;


    // --- СЛАЙДЕР (АДАПТИВНЫЙ) ---
    const slidesData = [
      { title: 'Маркетплейс цифровых товаров', subtitle: 'Покупай, продавай и обменивай игровые ценности с гарантом.', btn: 'Перейти в маркет', action: "Router.go('market')", game: topGames[0], tag: 'Покупай безопасно' },
      { title: 'Скидки на аккаунты', subtitle: 'Лучшие предложения от проверенных продавцов.', btn: 'Перейти в маркет', action: "Router.go('market')", game: topGames[1], tag: 'Акции' },
      { title: 'Выложи свой товар', subtitle: 'Зарабатывай на продаже игровых ценностей.', btn: 'Выложить товар', action: "Router.go('add')", game: topGames[2], tag: 'Продавай' },
      { title: 'Мгновенная выдача', subtitle: 'Покупай товары с автовыдачей и получай их за секунды.', btn: 'Перейти в маркет', action: "Router.go('market')", game: topGames[3], tag: 'Быстро' },
      { title: 'Рейтинги и топы', subtitle: 'Смотри лучших продавцов и самые популярные игры.', btn: 'К рейтингам', action: "Router.go('top')", game: topGames[4], tag: 'Топы' },
      { title: 'Безопасные сделки', subtitle: 'Гарант защищает ваши деньги до получения товара.', btn: 'Подробнее', action: "Router.go('faq')", game: topGames[5], tag: 'Гарант' },
      { title: 'Играй и зарабатывай', subtitle: 'Продавай редкие предметы и аккаунты.', btn: 'Перейти в маркет', action: "Router.go('market')", game: topGames[6], tag: 'Бизнес' },
      { title: 'Новые игры каждую неделю', subtitle: 'Мы добавляем новые игры и категории товаров.', btn: 'Перейти в маркет', action: "Router.go('market')", game: topGames[7], tag: 'Новинки' },
      { title: 'Кейсы и аукционы', subtitle: 'Испытай удачу или выставь лот на торги.', btn: 'К кейсам', action: "Router.go('cases')", game: topGames[8], tag: 'Развлечение' },
      { title: 'Начни сейчас', subtitle: 'Регистрируйся и получай бонус на первый заказ.', btn: 'Регистрация', action: "Router.go('auth')", game: topGames[9], tag: 'Бонус' }
    ];

    const slidesHtml = slidesData.map((s, i) => {
      const bgImg = s.game.img || (s.game.appid ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${s.game.appid}/library_600x900.jpg` : '');
      
      return `
        <div class="hero-slide ${i === 0 ? 'active' : ''}" id="slide-${i}" style="position: absolute; inset: 0; opacity: ${i === 0 ? 1 : 0}; transition: opacity 1s ease-in-out; z-index: ${i === 0 ? 2 : 1}; display: flex; flex-direction: column; overflow: hidden; background-color: #0d0f14;">
          
          <!-- ФОН -->
          <div style="position: absolute; inset: 0; background-image: url('${bgImg}'); background-size: cover; background-position: center; z-index: 0;"></div>
          <div style="position: absolute; inset: 0; background: linear-gradient(90deg, rgba(13,15,20,0.95) 0%, rgba(13,15,20,0.7) 50%, rgba(13,15,20,0.3) 100%); z-index: 1;"></div>

          <!-- ТЕКСТ (Верхняя часть) -->
          <div class="hero-text-content" style="position: relative; z-index: 2; flex: 1; padding: 30px 40px; display: flex; flex-direction: column; justify-content: center;">
            <div style="display: inline-block; padding: 4px 12px; background: var(--accent-soft); color: var(--accent-2); border-radius: 20px; font-size: 12px; font-weight: 700; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; align-self: flex-start;">
              ${s.tag}
            </div>
            <h2 class="hero-title" style="font-size: 36px; font-weight: 800; line-height: 1.2; margin-bottom: 12px; color: #fff; text-shadow: 0 4px 10px rgba(0,0,0,0.5);">
              ${s.title} <span style="color: var(--accent-2);">NerpxPay</span>
            </h2>
            <p class="hero-subtitle" style="font-size: 16px; color: #d1d5db; margin-bottom: 24px; text-shadow: 0 2px 5px rgba(0,0,0,0.5);">
              ${s.subtitle}
            </p>
            
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
              <button class="btn btn--primary btn--lg hero-btn" style="padding: 12px 28px; border-radius: 12px; font-size: 15px; font-weight: 700;" onclick="${s.action}">
                ${s.btn}
              </button>
              ${s.tag === 'Развлечение' ? `
                <button class="btn btn--lg hero-btn" style="padding: 12px 24px; border-radius: 12px; font-size: 15px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #fff;" onclick="Router.go('auctions')">
                  Перейти в аукцион
                </button>
              ` : ''}
            </div>
          </div>
          
          <!-- ЭМОДЗИ (Скрыты на телефоне) -->
          <div class="hero-emoji" style="position: absolute; right: 5%; top: 10%; z-index: 2; display: flex; align-items: center; opacity: 0.95;">
             <div style="font-size: 120px; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.7)); transform: rotate(-15deg) translateY(-20px);">🎧</div>
             <div style="font-size: 100px; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.7)); transform: rotate(10deg) translateX(-30px);">🎮</div>
          </div>

          <!-- НИЖНЯЯ ПАНЕЛЬ (Статистика) -->
          <div class="hero-bottom" style="position: relative; z-index: 3; background: linear-gradient(to top, rgba(13,15,20,0.98), transparent); padding: 20px 30px;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <h3 class="hero-bottom-title" style="font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 4px;">Маркетплейс цифровых товаров</h3>
                <p style="font-size: 13px; color: #a0a8ba;">Безопасные сделки с гарантом для 90+ игр.</p>
              </div>
              <div style="display: flex; gap: 16px;">
                 <div class="hero__stat"><b style="font-size:18px; display:block; color:var(--accent-2);">${totalProducts}</b><span style="font-size:11px; color:var(--text-3);">товаров</span></div>
                 <div class="hero__stat"><b style="font-size:18px; display:block; color:var(--accent-2);">${totalUsers}</b><span style="font-size:11px; color:var(--text-3);">людей</span></div>
                 <div class="hero__stat"><b style="font-size:18px; display:block; color:var(--accent-2);">${totalOrders}</b><span style="font-size:11px; color:var(--text-3);">сделок</span></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    app.innerHTML = `
      <div class="hero-slider" style="position: relative; margin-bottom: 40px; padding: 0 22px;">
        <button onclick="Home.prevSlide()" style="position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 50%; background: var(--bg-2); border: 1px solid var(--border); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 10; font-size: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">‹</button>
        <button onclick="Home.nextSlide()" style="position: absolute; right: 0; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 50%; background: var(--bg-2); border: 1px solid var(--border); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 10; font-size: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">›</button>
        
        <div class="hero-slider-inner" style="position: relative; height: 460px; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
          ${slidesHtml}
          <div style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; z-index: 10;">
            ${slidesData.map((_, i) => `
              <div class="slider-dot ${i === 0 ? 'active' : ''}" onclick="Home.setSlide(${i})" style="width: 10px; height: 10px; border-radius: 50%; background: ${i === 0 ? 'var(--accent)' : 'rgba(255,255,255,0.3)'}; cursor: pointer; transition: all 0.3s;"></div>
            `).join('')}
          </div>
        </div>
      </div>

      <section style="margin-bottom:36px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">
          <h2 style="font-size:22px">Популярные товары</h2>
          <button class="btn btn--sm btn--ghost" onclick="Router.go('market')">Все товары →</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:16px; width:100%;">
          ${topGames.map(g => gameCard(g)).join('')}
        </div>
      </section>

      <div class="home-content" style="display:grid; grid-template-columns: 1fr 340px; gap:24px; margin-bottom:36px; align-items:stretch;">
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

        <aside class="home-sidebar" style="display:flex; flex-direction:column; gap:16px; height:100%;">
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

    Home.initSlider();
  }
});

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
      <img src="${imgUrl}" alt="${Utils.esc(g.name)}" style="width:100%; height:100%; object-fit:cover; display:block;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}';">
    </div>
    <div class="game-card__name">${Utils.esc(g.name)}</div>
    <div class="game-card__count">${count} предл.</div>
  </div>`;
}

const Home = {
  currentSlide: 0,
  slideInterval: null,
  totalSlides: 10,

  goCategory(cat){
    State.resetFilters();
    State.filters.cat = cat;
    Router.go('market');
  },

  initSlider() {
    if (this.slideInterval) clearInterval(this.slideInterval);
    this.slideInterval = setInterval(() => this.nextSlide(), 6000);
  },

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
    this.updateSlider();
  },

  prevSlide() {
    this.currentSlide = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
    this.updateSlider();
  },

  setSlide(index) {
    this.currentSlide = index;
    this.updateSlider();
  },

  updateSlider() {
    document.querySelectorAll('.hero-slide').forEach((s, i) => {
      s.style.opacity = i === this.currentSlide ? '1' : '0';
      s.style.zIndex = i === this.currentSlide ? '2' : '1';
    });
    
    document.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.style.background = i === this.currentSlide ? 'var(--accent)' : 'rgba(255,255,255,0.3)';
    });
  }
};