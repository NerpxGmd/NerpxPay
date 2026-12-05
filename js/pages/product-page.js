/* ============================================================
   NERXPAY — Страница товара (с реальными отзывами и вкладками)
   ============================================================ */

Router.register('product', {
  title: 'Товар',
  render: (app, params) => {
    const p = State.getProduct(params.id);
    if(!p || p.status === 'rejected'){
      app.innerHTML = `<div class="empty"><div class="empty__icon">❓</div>Товар не найден или удалён</div>`;
      return;
    }

    if(State.user) {
      const historyKey = 'np_viewed_' + State.user.id;
      let viewed = Utils.storage.get(historyKey, []);
      viewed = viewed.filter(id => id !== p.id); 
      viewed.unshift(p.id); 
      if(viewed.length > 10) viewed = viewed.slice(0, 10);
      Utils.storage.set(historyKey, viewed);
    }

    p.views = (p.views || 0) + 1;
    State.save();

    const g = State.getGame(p.gameId) || {name:'?', icon:'🎮'};
    const type = PRODUCT_TYPES_MAP[p.type] || {icon:'📦', name:'Товар'};
    const sellerUser = State.getUser(p.seller);
    const online = isSellerOnline(p.seller);
    const isFav = State.isFavorite(p.id);
    const isOwn = State.user && State.user.login === p.seller;
    const canBuy = State.user && !isOwn && p.status === 'approved';

    // РЕАЛЬНЫЕ ОТЗЫВЫ О ТОВАРЕ И ПРОДАВЦЕ
    const allReviews = State.getReviews(p.seller);
    // В демо-версии мы не храним отзывы на товар, поэтому фильтруем по productId, если он есть
    const productReviews = allReviews.filter(r => r.productId === p.id);
    const sellerReviews = allReviews.filter(r => !r.productId);

    // Рейтинг товара (на основе реальных отзывов, если нет — 0)
    const productRating = productReviews.length 
      ? (productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length).toFixed(1)
      : '0.0';
    
    // Рейтинг продавца
    const sellerRating = sellerReviews.length
      ? (sellerReviews.reduce((s, r) => s + r.rating, 0) / sellerReviews.length).toFixed(1)
      : '0.0';

    let imgUrl = g.img;
    if (!imgUrl && g.appid) {
      imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
    }

    let galleryHtml = '';
    if (p.images && p.images.length > 0) {
      galleryHtml = `
        <div class="card card--flat" style="margin-bottom:16px">
          <div class="card__title">📸 Скриншоты товара</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${p.images.map(img => `
              <div style="width:150px; height:100px; border-radius:8px; overflow:hidden; cursor:pointer; border:1px solid var(--border);" onclick="Utils.openModal('<img src=\\'${img}\\' style=\\'width:100%; border-radius:12px;\\'>')">
                <img src="${img}" style="width:100%; height:100%; object-fit:cover;">
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    app.innerHTML = `
      <button class="btn btn--sm btn--ghost" onclick="Router.go('game',{id:'${p.gameId}'})">← ${Utils.esc(g.name)}</button>

      <div class="product-page" style="margin-top:16px">
        <div class="product-page__main">
          <div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:20px">
            <div style="width:64px; height:64px; border-radius:16px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:bold; color:var(--accent-2);">
              ${imgUrl 
                ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
              }
            </div>
            <div style="flex:1">
              <div class="product__meta" style="margin-bottom:8px">
                <span>${type.icon} ${type.name}</span>
                ${p.autoIssue ? '<span class="badge badge--green">⚡ Автовыдача</span>' : ''}
                ${sellerUser?.verified ? '<span class="badge badge--gold">✓ Проверен</span>' : ''}
              </div>
              <h1 style="margin-bottom:10px">${Utils.esc(p.title)}</h1>
              <div class="muted">👁 ${p.views || 0} просмотров · ${Utils.formatDate(p.createdAt)}</div>
              
              <!-- РЕЙТИНГИ -->
              <div style="display:flex; gap:20px; margin-top:12px; background:var(--bg-3); padding:10px 14px; border-radius:10px; display:inline-flex; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="font-weight:700; color:var(--gold); font-size:16px;">★ ${productRating}</span>
                  <span class="muted" style="font-size:12px;">оценка товара</span>
                </div>
                <div style="width:1px; background:var(--border);"></div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="font-weight:700; color:var(--gold); font-size:16px;">★ ${sellerRating}</span>
                  <span class="muted" style="font-size:12px;">оценка продавца</span>
                </div>
              </div>
            </div>
          </div>

          <div class="price" style="font-size:36px;margin-bottom:20px">${Utils.formatMoney(p.price)} ₽</div>

          <div class="card card--flat" style="margin-bottom:16px">
            <div class="card__title">Описание</div>
            <div style="white-space:pre-wrap;line-height:1.6">${Utils.esc(p.desc || 'Описание отсутствует')}</div>
          </div>

          ${galleryHtml}
          ${renderInstructions(p.type)}
          ${sellerUser ? renderSellerBlock(p, sellerUser, sellerReviews, sellerRating, online) : ''}
          
          <!-- БЛОК ОТЗЫВОВ С ВКЛАДКАМИ -->
          <div class="card card--flat" style="margin-bottom:16px">
            <div style="display:flex; gap:8px; margin-bottom:16px; border-bottom:1px solid var(--border); padding-bottom:12px;">
              <button class="btn btn--sm btn--ghost active-tab" id="tabReviewsProduct" onclick="ProductPage.switchReviewTab('product', '${p.id}')" style="border-radius:6px;">Отзывы товара (${productReviews.length})</button>
              <button class="btn btn--sm btn--ghost" id="tabReviewsSeller" onclick="ProductPage.switchReviewTab('seller', '${p.id}')" style="border-radius:6px;">Отзывы продавца (${sellerReviews.length})</button>
            </div>
            
            <div id="reviewsContent">
              <!-- Сюда рендерятся отзывы -->
            </div>
          </div>
        </div>

        <div class="product-page__side">
          <div class="card">
            <div class="price" style="font-size:28px;margin-bottom:16px">${Utils.formatMoney(p.price)} ₽</div>
            ${canBuy ? `
              <button class="btn btn--green btn--block btn--lg" onclick="Escrow.startCheckout('${p.id}')">🛒 Купить сейчас</button>
              <button class="btn btn--block" style="margin-top:8px" onclick="Router.go('chat',{user:'${Utils.esc(p.seller)}'})">💬 Написать продавцу</button>
              <button class="btn btn--ghost btn--block" style="margin-top:8px" onclick="Market.toggleFav('${p.id}')">${isFav ? '★ В избранном' : '☆ В избранное'}</button>
              <button class="btn btn--ghost btn--block" style="margin-top:8px; color:var(--red); border-color:transparent;" onclick="ProductPage.report('${p.id}')">🚩 Пожаловаться</button>
            ` : isOwn ? `
              <div class="badge badge--accent" style="display:block;text-align:center;padding:10px;margin-bottom:8px">Это ваш товар</div>
              <button class="btn btn--red btn--block" onclick="Market.removeOwnProduct('${p.id}')">Удалить товар</button>
            ` : !State.user ? `
              <button class="btn btn--primary btn--block" onclick="Router.go('auth')">Войти для покупки</button>
            ` : `<button class="btn btn--block" disabled>Недоступно</button>`}

            <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border);font-size:13px;color:var(--text-2)">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">🛡️ Безопасная сделка</div>
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">💰 Гарант NerpxPay</div>
              <div style="display:flex;align-items:center;gap:6px">📦 Мгновенная выдача</div>
            </div>
          </div>

          ${sellerUser ? `
            <div class="card" style="text-align:center">
              <div style="width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;margin:0 auto 10px">${Utils.avatarLetter(p.seller)}</div>
              <div style="font-weight:700;margin-bottom:4px">${Utils.esc(p.seller)}</div>
              <div class="muted" style="font-size:13px">${online ? '🟢 Онлайн' : '⚫ Оффлайн'} · ⭐ ${sellerRating} · ${sellerUser.dealsCount || 0} сделок</div>
              <button class="btn btn--sm btn--ghost btn--block" style="margin-top:10px" onclick="Router.go('profile',{login:'${Utils.esc(p.seller)}'})">Профиль</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Инициализируем вкладку отзывов (по умолчанию - товар)
    ProductPage.switchReviewTab('product', p.id);
  }
});

function renderInstructions(type){
  const instr = ISSUE_INSTRUCTIONS[type];
  if(!instr) return '';
  return `
    <div class="card card--flat" style="margin-bottom:16px">
      <div class="card__title">📋 Инструкция после покупки</div>
      <ol style="padding-left:18px;line-height:1.8">
        ${instr.map(i => `<li>${Utils.esc(i)}</li>`).join('')}
      </ol>
    </div>
  `;
}

function renderSellerBlock(p, sellerUser, reviews, avg, online){
  return `
    <div class="card card--flat" style="margin-bottom:16px">
      <div class="card__title">Продавец</div>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
        <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700">${Utils.avatarLetter(p.seller)}</div>
        <div style="flex:1;min-width:140px">
          <div style="font-weight:700">${Utils.esc(p.seller)} ${online ? '<span class="badge badge--green" style="padding:1px 6px;font-size:10px">online</span>' : ''}</div>
          <div class="muted" style="font-size:13px">⭐ ${avg || '—'} · ${sellerUser.dealsCount || 0} сделок · ${Utils.formatDate(sellerUser.createdAt, false)}</div>
        </div>
        <button class="btn btn--sm btn--ghost" onclick="Router.go('profile',{login:'${Utils.esc(p.seller)}'})">Профиль</button>
        <button class="btn btn--sm" onclick="Router.go('reviews',{seller:'${Utils.esc(p.seller)}'})">Отзывы (${reviews.length})</button>
      </div>
    </div>
  `;
}

// Логика вкладок отзывов
const ProductPage = {
  report: (productId) => {
    if(!State.user){ toast('Войдите', 'error'); Router.go('auth'); return; }
    Utils.promptModal('Жалоба на товар', 'Опишите причину жалобы', (reason) => {
      if(!reason || reason.length < 5){ toast('Опишите подробнее', 'error'); return; }
      State.users.filter(u => u.role === 'admin').forEach(admin => {
        Notifications.push(admin.id, { type: 'warning', title: '🚩 Жалоба', text: `${State.user.login} пожаловался на товар #${productId}: ${reason}` });
      });
      toast('Жалоба отправлена модератору', 'success');
    });
  },

  switchReviewTab: (tab, productId) => {
    const p = State.getProduct(productId);
    if(!p) return;

    const allReviews = State.getReviews(p.seller);
    let list = [];
    
    if (tab === 'product') {
      list = allReviews.filter(r => r.productId === p.id);
    } else {
      list = allReviews.filter(r => !r.productId);
    }

    // Переключение активной кнопки
    const btnProduct = document.getElementById('tabReviewsProduct');
    const btnSeller = document.getElementById('tabReviewsSeller');
    
    if (btnProduct) btnProduct.style.background = tab === 'product' ? 'var(--accent-soft)' : 'transparent';
    if (btnSeller) btnSeller.style.background = tab === 'seller' ? 'var(--accent-soft)' : 'transparent';
    
    if (btnProduct) btnProduct.style.color = tab === 'product' ? 'var(--accent-2)' : 'var(--text-2)';
    if (btnSeller) btnSeller.style.color = tab === 'seller' ? 'var(--accent-2)' : 'var(--text-2)';

    // Рендер контента
    const container = document.getElementById('reviewsContent');
    if(!container) return;

    if (!list.length) {
      container.innerHTML = `<div class="muted" style="text-align:center; padding:20px;">У этого ${tab === 'product' ? 'товара' : 'продавца'} пока нет отзывов</div>`;
      return;
    }

    container.innerHTML = list.map(r => `
      <div style="padding:12px 0;border-bottom:1px solid var(--border)">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px; margin-bottom:4px;">
          <b>${Utils.esc(r.author)}</b>
          <span class="badge badge--gold">${'⭐'.repeat(r.rating)}</span>
        </div>
        <p class="muted" style="font-size:14px;">${Utils.esc(r.text)}</p>
        <div class="muted" style="font-size:11px;margin-top:6px">${Utils.timeAgo(r.date)}</div>
      </div>
    `).join('');
  }
};

Market.removeOwnProduct = (pid) => {
  Utils.confirmModal('Удалить товар?', 'Товар будет удалён без возможности восстановления.', () => {
    State.removeProduct(pid);
    toast('Товар удалён', 'success');
    Router.go('home');
  }, {danger: true, confirmText: 'Удалить'});
};