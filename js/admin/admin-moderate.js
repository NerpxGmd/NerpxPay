/* ============================================================
   NERXPAY — Модерация товаров (с превью картинок и описания)
   ============================================================ */

const AdminModerate = (() => {

  let filter = 'pending';

  const render = (c) => {
    const counts = {
      pending:  State.products.filter(p => p.status === 'pending').length,
      approved: State.products.filter(p => p.status === 'approved').length,
      rejected: State.products.filter(p => p.status === 'rejected').length,
      sold:     State.products.filter(p => p.status === 'sold').length,
      all:      State.products.length,
    };

    const list = filter === 'all'
      ? State.products
      : State.products.filter(p => p.status === filter);

    c.innerHTML = `
      <div class="tabs" style="margin-bottom:16px">
        <button class="tabs__btn ${filter==='pending'?'active':''}" onclick="AdminModerate.setFilter('pending')">⏳ Ожидают (${counts.pending})</button>
        <button class="tabs__btn ${filter==='approved'?'active':''}" onclick="AdminModerate.setFilter('approved')">✅ Активные (${counts.approved})</button>
        <button class="tabs__btn ${filter==='rejected'?'active':''}" onclick="AdminModerate.setFilter('rejected')">❌ Отклонённые (${counts.rejected})</button>
        <button class="tabs__btn ${filter==='sold'?'active':''}" onclick="AdminModerate.setFilter('sold')">📦 Проданные (${counts.sold})</button>
        <button class="tabs__btn ${filter==='all'?'active':''}" onclick="AdminModerate.setFilter('all')">Все (${counts.all})</button>
      </div>

      ${list.length
        ? list.map(p => moderateCard(p)).join('')
        : `<div class="empty"><div class="empty__icon">🎉</div>Нет товаров в этой категории</div>`
      }
    `;
  };

  const moderateCard = (p) => {
    const g = State.getGame(p.gameId) || {name:'Game', icon:'🎮'};
    const type = PRODUCT_TYPES_MAP[p.type] || {icon:'📦', name:'Товар'};
    const st = PRODUCT_STATUS[p.status] || {name: p.status, badge: 'accent'};
    const seller = State.getUser(p.seller);

    let imgUrl = g.img;
    if (!imgUrl && g.appid) {
      imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
    }

    // ГАЛЕРЕЯ СКРИНШОТОВ
    let galleryHtml = '';
    if (p.images && p.images.length > 0) {
      galleryHtml = `
        <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border);">
          <div style="font-size:12px; font-weight:700; color:var(--text-3); margin-bottom:8px;">📸 СКРИНШОТЫ (${p.images.length}):</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${p.images.map(img => `
              <div style="width:80px; height:80px; border-radius:8px; overflow:hidden; border:1px solid var(--border); cursor:pointer;" 
                   onclick="Utils.openModal('<img src=\\'${img}\\' style=\\'width:100%; border-radius:12px;\\'>')">
                <img src="${img}" style="width:100%; height:100%; object-fit:cover;">
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;gap:14px;flex-wrap:wrap">
          
          <div style="width:48px; height:48px; border-radius:10px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:16px; font-weight:bold; color:var(--accent-2);">
            ${imgUrl 
              ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
              : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
            }
          </div>

          <div style="flex:1;min-width:200px">
            <div style="font-weight:700;margin-bottom:4px; font-size:16px;">${Utils.esc(p.title)}</div>
            <div class="muted" style="font-size:13px;margin-bottom:6px">
              ${Utils.esc(g.name)} · ${type.icon} ${type.name} · Продавец: <b style="color:var(--text)">${Utils.esc(p.seller)}</b>
              ${seller?.verified ? ' <span class="badge badge--gold" style="font-size:10px">✓</span>' : ''}
            </div>
            
            <div style="background:var(--bg-3); padding:10px; border-radius:8px; font-size:13px; color:var(--text-2); margin-bottom:8px; white-space:pre-wrap;">${Utils.esc(p.desc || 'Описание отсутствует')}</div>
            
            ${p.autoIssue ? '<span class="badge badge--green" style="margin-bottom:8px">⚡ Автовыдача</span>' : ''}
            ${p.template ? `<details style="margin-top:8px"><summary class="muted" style="cursor:pointer;font-size:12px">Показать шаблон выдачи</summary><pre style="font-family:monospace;font-size:12px;background:var(--bg-3);padding:10px;border-radius:8px;margin-top:6px;white-space:pre-wrap">${Utils.esc(p.template)}</pre></details>` : ''}
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div class="price">${Utils.formatMoney(p.price)} ₽</div>
            <span class="badge badge--${st.badge}" style="margin-top:6px">${st.name}</span>
          </div>
        </div>

        ${galleryHtml}

        <div class="admin-row__actions" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border)">
          ${p.status === 'pending' ? `
            <button class="btn btn--green btn--sm" onclick="AdminModerate.approve('${p.id}')">✅ Одобрить</button>
            <button class="btn btn--red btn--sm" onclick="AdminModerate.reject('${p.id}')">❌ Отклонить</button>
          ` : ''}
          ${p.status === 'approved' ? `
            <button class="btn btn--sm" onclick="Router.go('product',{id:'${p.id}'})">👁 Открыть</button>
            <button class="btn btn--red btn--sm" onclick="AdminModerate.reject('${p.id}')">❌ Заблокировать</button>
          ` : ''}
          ${p.status === 'rejected' ? `
            <button class="btn btn--green btn--sm" onclick="AdminModerate.approve('${p.id}')">✅ Восстановить</button>
          ` : ''}
          <button class="btn btn--red btn--sm" onclick="AdminModerate.remove('${p.id}')">🗑 Удалить</button>
        </div>
      </div>
    `;
  };

  const setFilter = (f) => { filter = f; render(document.getElementById('adminContent')); };

  const approve = (id) => {
    const p = State.getProduct(id);
    if(!p) return;
    State.updateProduct(id, {status: 'approved'});

    const seller = State.getUser(p.seller);
    if(seller){
      Notifications.push(seller.id, {
        type: 'success', title: 'Товар одобрен', text: `«${p.title}» теперь доступен на маркете.`,
      });
    }

    toast('Товар одобрен', 'success');
    render(document.getElementById('adminContent'));
  };

  const reject = (id) => {
    const p = State.getProduct(id);
    if(!p) return;
    Utils.promptModal('Причина отклонения', 'Укажите причину для продавца', (reason) => {
      State.updateProduct(id, {status: 'rejected', rejectReason: reason});
      const seller = State.getUser(p.seller);
      if(seller){
        Notifications.push(seller.id, {
          type: 'warning', title: 'Товар отклонён', text: `«${p.title}» отклонён. Причина: ${reason}`,
        });
      }
      toast('Товар отклонён');
      render(document.getElementById('adminContent'));
    });
  };

  const remove = (id) => {
    Utils.confirmModal('Удалить товар?', 'Действие необратимо.', () => {
      State.removeProduct(id);
      toast('Удалён', 'success');
      render(document.getElementById('adminContent'));
    }, {danger:true, confirmText:'Удалить'});
  };

  return { render, setFilter, approve, reject, remove };

})();