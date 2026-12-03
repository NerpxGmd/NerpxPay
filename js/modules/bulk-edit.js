/* ============================================================
   NERXPAY — Массовое редактирование + Аналитика + Экспорт
   ============================================================ */

const BulkEdit = (() => {

  const renderPage = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    const myProducts = State.productsBySeller(u.login);
    const approved = myProducts.filter(p => p.status === 'approved');
    const pending = myProducts.filter(p => p.status === 'pending');
    const sold = myProducts.filter(p => p.status === 'sold');

    app.innerHTML = `
      <h1>📦 Мои товары</h1>
      <p class="muted" style="margin-bottom:24px">
        Всего: ${myProducts.length} · Активных: ${approved.length} · На модерации: ${pending.length} · Продано: ${sold.length}
      </p>

      <div style="display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap">
        <button class="btn btn--primary btn--sm" onclick="Router.go('add')">+ Добавить товар</button>
        <button class="btn btn--sm" onclick="BulkEdit.showStats()" style="background:var(--accent-soft); color:var(--accent-2);">📊 Аналитика продаж</button>
        <button class="btn btn--sm" onclick="BulkEdit.massPrice()" ${approved.length ? '' : 'disabled'}>💰 Массовое изменение цен</button>
        <button class="btn btn--sm" onclick="BulkEdit.massDelete()" ${approved.length ? '' : 'disabled'}>🗑 Удалить выбранные</button>
      </div>

      ${myProducts.length ? `
        <div class="card">
          <div style="display:flex;align-items:center;gap:8px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:8px">
            <input type="checkbox" id="selectAll" onchange="BulkEdit.toggleAll(this.checked)">
            <label for="selectAll" style="font-size:13px;color:var(--text-2);cursor:pointer">Выбрать все</label>
          </div>
          ${myProducts.map(p => {
            const g = State.getGame(p.gameId) || {name:'Game', icon:'🎮'};
            const st = PRODUCT_STATUS[p.status] || {name: p.status, badge: 'accent'};
            
            let imgUrl = g.img;
            if (!imgUrl && g.appid) {
              imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
            }

            return `
              <div class="admin-row">
                <input type="checkbox" class="product-check" value="${p.id}" style="accent-color:var(--accent)">
                
                <div style="width:36px; height:36px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:bold; color:var(--accent-2)">
                  ${imgUrl 
                    ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
                    : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
                  }
                </div>

                <div class="admin-row__main">
                  <div style="font-weight:600;font-size:14px">${Utils.esc(p.title)}</div>
                  <div class="muted" style="font-size:12px">
                    <span class="badge badge--${st.badge}">${st.name}</span>
                    · ${p.autoIssue ? '⚡ авто' : 'ручная'}
                    · 👁 ${p.views || 0}
                  </div>
                </div>
                <div style="font-weight:700;color:var(--teal);white-space:nowrap">${Utils.formatMoney(p.price)}₽</div>
                <div class="admin-row__actions">
                  <button class="btn btn--sm" onclick="Router.go('product',{id:'${p.id}'})">Открыть</button>
                  ${p.promotedAt ? '<span class="badge badge--gold" style="margin-left:4px;">🚀 В ТОПЕ</span>' : ''}
                  <button class="btn btn--gold btn--sm" style="background:linear-gradient(135deg, #f39c12, #f1c40f); border:none; color:#000;" onclick="Promotion.promoteProduct('${p.id}')">🚀 В топ (100₽)</button>
                  <button class="btn btn--red btn--sm" onclick="Market.removeOwnProduct('${p.id}')">Удалить</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `<div class="empty"><div class="empty__icon">📦</div>У вас пока нет товаров<br><br><button class="btn btn--primary btn--sm" onclick="Router.go('add')">Создать первый</button></div>`}
    `;
  };

  const toggleAll = (checked) => {
    document.querySelectorAll('.product-check').forEach(ch => ch.checked = checked);
  };

  const getSelected = () => {
    return [...document.querySelectorAll('.product-check:checked')].map(ch => ch.value);
  };

  const massPrice = () => {
    const ids = getSelected();
    if(!ids.length){ toast('Выберите товары', 'error'); return; }

    Utils.openModal(`
      <h3 style="margin-bottom:14px">Изменить цены (${ids.length} товаров)</h3>
      <div class="form-row">
        <label>Действие</label>
        <select id="priceAction">
          <option value="percent">Изменить на %</option>
          <option value="fixed">Изменить на фикс. ₽</option>
          <option value="set">Установить точное значение</option>
        </select>
      </div>
      <div class="form-row">
        <label>Значение (можно минус)</label>
        <input id="priceValue" type="number" value="-10" placeholder="-10">
      </div>
      <div class="muted" style="font-size:12px;margin-bottom:12px">
        Пример: -10% снизит все цены на 10%. +100₽ увеличит на 100₽.
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--primary" onclick="BulkEdit.applyPrice('${ids.join(',')}')">Применить</button>
      </div>
    `);
  };

  const applyPrice = (idsStr) => {
    const ids = idsStr.split(',');
    const action = document.getElementById('priceAction').value;
    const value = parseFloat(document.getElementById('priceValue').value);
    if(isNaN(value)){ toast('Некорректное значение', 'error'); return; }

    let changed = 0;
    ids.forEach(id => {
      const p = State.getProduct(id);
      if(!p) return;
      let newPrice = p.price;
      if(action === 'percent') newPrice = Math.round(p.price * (1 + value / 100));
      else if(action === 'fixed') newPrice = p.price + value;
      else if(action === 'set') newPrice = value;
      newPrice = Math.max(1, newPrice);
      State.updateProduct(id, {price: newPrice});
      changed++;
    });

    Utils.closeModal();
    toast(`Изменено цен: ${changed}`, 'success');
    renderPage(document.getElementById('app'));
  };

  const massDelete = () => {
    const ids = getSelected();
    if(!ids.length){ toast('Выберите товары', 'error'); return; }

    Utils.confirmModal(
      'Удалить выбранные?',
      `${ids.length} товаров будут удалены безвозвратно.`,
      () => {
        ids.forEach(id => State.removeProduct(id));
        toast(`Удалено: ${ids.length}`, 'success');
        renderPage(document.getElementById('app'));
      },
      {danger: true, confirmText: 'Удалить'}
    );
  };

  const showStats = () => {
    const u = State.user;
    const orders = State.getSellerOrders(u.login).filter(o => o.status === 'completed');
    const totalSum = orders.reduce((s, o) => s + o.price, 0);
    const productsCount = State.productsBySeller(u.login).length;

    Utils.openModal(`
      <h3 style="margin-bottom:20px;">📊 Ваша статистика</h3>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:20px;">
        <div style="background:var(--bg-3); padding:16px; border-radius:12px; text-align:center;">
          <div style="font-size:24px; font-weight:800; color:var(--teal);">${Utils.formatMoney(totalSum)}₽</div>
          <div style="font-size:12px; color:var(--text-3);">Заработано</div>
        </div>
        <div style="background:var(--bg-3); padding:16px; border-radius:12px; text-align:center;">
          <div style="font-size:24px; font-weight:800; color:var(--accent-2);">${orders.length}</div>
          <div style="font-size:12px; color:var(--text-3);">Успешных сделок</div>
        </div>
        <div style="background:var(--bg-3); padding:16px; border-radius:12px; text-align:center;">
          <div style="font-size:24px; font-weight:800; color:var(--text);">${productsCount}</div>
          <div style="font-size:12px; color:var(--text-3);">Активных товаров</div>
        </div>
        <div style="background:var(--bg-3); padding:16px; border-radius:12px; text-align:center;">
          <div style="font-size:24px; font-weight:800; color:var(--gold);">⭐ ${State.avgRating(u.login) || '—'}</div>
          <div style="font-size:12px; color:var(--text-3);">Рейтинг</div>
        </div>
      </div>
      
      <div style="display:flex; gap:8px; margin-bottom:12px;">
        <button class="btn btn--ghost" style="flex:1; border:1px solid var(--border);" onclick="BulkEdit.exportCSV()">📥 Скачать CSV</button>
        <button class="btn btn--primary" style="flex:1;" onclick="Utils.closeModal()">Закрыть</button>
      </div>
    `);
  };

  const exportCSV = () => {
    const u = State.user;
    const orders = State.getSellerOrders(u.login).filter(o => o.status === 'completed');
    
    let csvContent = "Дата;Товар;Цена;Покупатель\n";
    orders.forEach(o => {
      csvContent += `${Utils.formatDate(o.createdAt)};${o.productTitle};${o.price};${o.buyer}\n`;
    });

    // Скачивание файла
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `sales_${u.login}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast('Файл скачан', 'success');
  };

  return { renderPage, toggleAll, massPrice, applyPrice, massDelete, showStats, exportCSV };

})();

Router.register('my-products', {
  title: 'Мои товары',
  render: (app) => BulkEdit.renderPage(app),
});