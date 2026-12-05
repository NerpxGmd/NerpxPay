/* ============================================================
   NERXPAY — Отзывы (с привязкой к товару)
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
        ${r.productId ? `<div class="muted" style="font-size:12px;margin-top:2px">Товар ID: ${r.productId.slice(-6)}</div>` : ''}
      </div>
    `;
  };

  const leaveFor = (orderId) => {
    const u = State.user;
    if(!u) return;
    const o = State.getOrder(orderId);
    if(!o || o.buyerId !== u.id || o.status !== 'completed'){
      toast('Отзыв недоступен', 'error');
      return;
    }
    if(State.reviews.find(r => r.orderId === orderId && r.author === u.login)){
      toast('Вы уже оставили отзыв', 'error');
      return;
    }

    Utils.openModal(`
      <h3 style="margin-bottom:14px">⭐ Оставить отзыв</h3>
      <p class="muted" style="font-size:13px;margin-bottom:14px">Продавец: <b style="color:var(--text)">${Utils.esc(o.seller)}</b><br>Товар: ${Utils.esc(o.productTitle)}</p>

      <div class="form-row">
        <label>Оценка</label>
        <div id="starPicker" style="display:flex;gap:6px;font-size:28px;cursor:pointer">
          ${[1,2,3,4,5].map(n => `<span data-val="${n}" onclick="Reviews.setRating(${n})" style="color:var(--text-3)">★</span>`).join('')}
        </div>
      </div>

      <div class="form-row">
        <label>Отзыв</label>
        <textarea id="rvText" rows="4" placeholder="Расскажите о сделке..."></textarea>
      </div>

      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--primary" onclick="Reviews.submit('${orderId}')">Отправить</button>
      </div>
    `);

    currentRating = 5;
    setRating(5);
  };

  let currentRating = 5;
  const setRating = (n) => {
    currentRating = n;
    document.querySelectorAll('#starPicker span').forEach((s, i) => {
      s.style.color = i < n ? 'var(--gold)' : 'var(--text-3)';
    });
  };

  const submit = (orderId) => {
    const u = State.user;
    const o = State.getOrder(orderId);
    const text = document.getElementById('rvText')?.value?.trim();
    if(!text || text.length < 5){ toast('Отзыв слишком короткий', 'error'); return; }
    if(!o) return;

    // СОЗДАЕМ ОТЗЫВ С ПРИВЯЗКОЙ К ТОВАРУ
    State.addReview({
      id: Utils.uid('r_'),
      seller: o.seller,
      author: u.login,
      authorId: u.id,
      text,
      rating: currentRating,
      orderId: orderId,
      productId: o.productId, // <-- ВАЖНО: сохраняем ID товара
      date: Date.now(),
    });

    Notifications.push(State.getUser(o.seller)?.id, {
      type: 'review',
      title: 'Новый отзыв',
      text: `${u.login} оценил вас на ${currentRating}★`,
    });

    Utils.closeModal();
    toast('Спасибо за отзыв!', 'success');
    Router.go('reviews', {seller: o.seller});
  };

  return { render, leaveFor, setRating, submit };

})();

Router.register('reviews', {
  title: 'Отзывы',
  render: (app, params) => Reviews.render(app, params),
});