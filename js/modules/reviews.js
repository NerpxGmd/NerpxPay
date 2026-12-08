/* ============================================================
   NERXPAY — Отзывы (двухэтапная форма)
   ============================================================ */

const Reviews = (() => {

  const render = (app, params) => {
    const seller = params.seller;
    if(!seller){ Router.go('home'); return; }

    const sellerUser = State.getUser(seller);
    const list = State.getReviews(seller);
    const avg = State.avgRating(seller);
    const dist = {5:0, 4:0, 3:0, 2:0, 1:0};
    list.forEach(r => dist[r.rating] = (dist[r.rating] || 0) + 1);

    app.innerHTML = `
      <button class="btn btn--sm btn--ghost" onclick="Router.go('profile',{login:'${Utils.esc(seller)}'})">← Профиль</button>
      <h1 style="margin:20px 0">Отзывы о ${Utils.esc(seller)}</h1>

      <div class="card" style="display:flex;gap:24px;flex-wrap:wrap;align-items:center">
        <div style="text-align:center">
          <div style="font-size:42px;font-weight:800;color:var(--gold)">${avg || '—'}</div>
          <div style="font-size:20px;color:var(--gold)">${Utils.stars(avg)}</div>
          <div class="muted" style="font-size:13px;margin-top:4px">${list.length} ${Utils.pluralize(list.length,'отзыв','отзыва','отзывов')}</div>
        </div>
        <div style="flex:1;min-width:200px">
          ${[5,4,3,2,1].map(star => {
            const count = dist[star] || 0;
            const pct = list.length ? (count / list.length) * 100 : 0;
            return `<div class="rating-bar">
              <span style="width:24px;color:var(--gold);font-size:13px">${star}★</span>
              <div class="rating-bar__track"><div class="rating-bar__fill" style="width:${pct}%"></div></div>
              <span class="muted" style="width:32px;text-align:right;font-size:12px">${count}</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      ${list.length ? list.map(r => reviewCard(r)).join('') : `<div class="empty"><div class="empty__icon">⭐</div>Отзывов пока нет</div>`}
    `;
  };

  const reviewCard = (r) => {
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:8px">
          <div>
            <b>${Utils.esc(r.author)}</b>
            <span class="muted" style="font-size:13px;margin-left:8px">${Utils.formatDate(r.date)}</span>
          </div>
          <span class="badge badge--gold">${'⭐'.repeat(r.rating)}</span>
        </div>
        <p style="line-height:1.6">${Utils.esc(r.text)}</p>
        ${r.orderId ? `<div class="muted" style="font-size:12px;margin-top:6px">Заказ #${r.orderId.slice(-6)}</div>` : ''}
      </div>
    `;
  };

  // --- ДВУХЭТАПНАЯ ФОРМА ОТЗЫВА ---
  let currentOrderId = null;
  let productRating = 5;
  let productText = '';
  let sellerRating = 5;
  let sellerText = '';
  let currentStep = 1;
  let productSkipped = false;
  let sellerSkipped = false;

  const openReviewModal = (orderId) => {
    const u = State.user;
    if(!u) return;
    const o = State.getOrder(orderId);
    if(!o || o.buyerId !== u.id || o.status !== 'completed'){
      toast('Отзыв недоступен', 'error');
      return;
    }
    if(State.reviews.find(r => r.orderId === orderId && r.author === u.login)){
      toast('Вы уже сделали отзыв', 'error');
      return;
    }

    currentOrderId = orderId;
    currentStep = 1;
    productRating = 5;
    productText = '';
    sellerRating = 5;
    sellerText = '';
    productSkipped = false;
    sellerSkipped = false;

    renderStep();
  };

  const renderStep = () => {
    const o = State.getOrder(currentOrderId);
    if(!o) return;

    let content = '';
    let title = '';

    if (currentStep === 1) {
      title = 'Шаг 1: Отзыв о товаре';
      content = `
        <p class="muted" style="font-size:13px;margin-bottom:14px">Товар: <b style="color:var(--text)">${Utils.esc(o.productTitle)}</b></p>
        <div class="form-row">
          <label>Оценка товара</label>
          <div id="starPickerProduct" style="display:flex;gap:6px;font-size:28px;cursor:pointer">
            ${[1,2,3,4,5].map(n => `<span data-val="${n}" onclick="Reviews.setProductRating(${n})" style="color:${n <= productRating ? 'var(--gold)' : 'var(--text-3)'}">★</span>`).join('')}
          </div>
        </div>
        <div class="form-row">
          <label>Отзыв о товаре</label>
          <textarea id="rvProductText" rows="3" placeholder="Что понравилось или не понравилось в товаре?">${productText}</textarea>
        </div>
      `;
    } else if (currentStep === 2) {
      title = 'Шаг 2: Отзыв о продавце';
      content = `
        <p class="muted" style="font-size:13px;margin-bottom:14px">Продавец: <b style="color:var(--text)">${Utils.esc(o.seller)}</b></p>
        <div class="form-row">
          <label>Оценка продавца</label>
          <div id="starPickerSeller" style="display:flex;gap:6px;font-size:28px;cursor:pointer">
            ${[1,2,3,4,5].map(n => `<span data-val="${n}" onclick="Reviews.setSellerRating(${n})" style="color:${n <= sellerRating ? 'var(--gold)' : 'var(--text-3)'}">★</span>`).join('')}
          </div>
        </div>
        <div class="form-row">
          <label>Отзыв о продавце</label>
          <textarea id="rvSellerText" rows="3" placeholder="Как прошла сделка? Быстро ли отвечал продавец?">${sellerText}</textarea>
        </div>
      `;
    }

    Utils.openModal(`
      <h3 style="margin-bottom:14px">${title}</h3>
      ${content}
      <div style="display:flex;gap:8px;justify-content:flex-end; margin-top:20px;">
        <button class="btn" onclick="Reviews.skipStep()">Пропустить</button>
        ${currentStep === 1 ? `
          <button class="btn btn--primary" onclick="Reviews.nextStep()">Далее</button>
        ` : `
          <button class="btn btn--green" onclick="Reviews.publish()">Опубликовать</button>
        `}
      </div>
    `);
  };

  const setProductRating = (n) => {
    productRating = n;
    document.querySelectorAll('#starPickerProduct span').forEach((s, i) => {
      s.style.color = i < n ? 'var(--gold)' : 'var(--text-3)';
    });
  };

  const setSellerRating = (n) => {
    sellerRating = n;
    document.querySelectorAll('#starPickerSeller span').forEach((s, i) => {
      s.style.color = i < n ? 'var(--gold)' : 'var(--text-3)';
    });
  };

  const nextStep = () => {
    if (currentStep === 1) {
      productText = document.getElementById('rvProductText')?.value?.trim() || '';
      productSkipped = false;
      currentStep = 2;
      renderStep();
    }
  };

  const skipStep = () => {
    if (currentStep === 1) {
      productRating = 0;
      productText = '';
      productSkipped = true;
      currentStep = 2;
      renderStep();
    } else {
      sellerRating = 0;
      sellerText = '';
      sellerSkipped = true;
      publish();
    }
  };

  const publish = () => {
    const u = State.user;
    const o = State.getOrder(currentOrderId);
    if(!o) return;

    // Если это второй шаг, берем текст
    if (currentStep === 2) {
      sellerText = document.getElementById('rvSellerText')?.value?.trim() || '';
    }

    // Проверка на пустоту
    if (productSkipped && sellerSkipped) {
      toast('Вы пропустили оба отзыва. Заполните хотя бы один.', 'error');
      // Возвращаем к первому шагу
      currentStep = 1;
      productSkipped = false;
      sellerSkipped = false;
      productRating = 5;
      productText = '';
      renderStep();
      return;
    }

    // Отзыв о товаре
    if (!productSkipped && (productRating > 0 || productText)) {
      State.addReview({
        id: Utils.uid('r_'),
        seller: o.seller,
        author: u.login,
        authorId: u.id,
        text: productText || 'Без комментария',
        rating: productRating,
        orderId: currentOrderId,
        productId: o.productId,
        date: Date.now(),
      });
    }

    // Отзыв о продавце
    if (!sellerSkipped && (sellerRating > 0 || sellerText)) {
      State.addReview({
        id: Utils.uid('r_'),
        seller: o.seller,
        author: u.login,
        authorId: u.id,
        text: sellerText || 'Без комментария',
        rating: sellerRating,
        orderId: currentOrderId,
        date: Date.now(),
      });
    }

    Notifications.push(State.getUser(o.seller)?.id, {
      type: 'review',
      title: 'Новый отзыв',
      text: `${u.login} оставил(а) отзыв о сделке.`,
    });

    Utils.closeModal();
    toast('Спасибо за отзыв!', 'success');
    Router.go('orders');
  };

  return { render, openReviewModal, setProductRating, setSellerRating, nextStep, skipStep, publish };

})();

Router.register('reviews', {
  title: 'Отзывы',
  render: (app, params) => Reviews.render(app, params),
});