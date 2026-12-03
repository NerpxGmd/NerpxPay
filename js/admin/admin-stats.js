/* ============================================================
   NERXPAY — Статистика
   ============================================================ */

const AdminStats = (() => {

  const render = (c) => {
    const completed = State.orders.filter(o => o.status === 'completed');
    const revenue = completed.reduce((s, o) => s + o.price, 0);
    const commission = Math.round(revenue * 0.05);

    // По дням (последние 14)
    const days = [];
    const today = new Date(); today.setHours(0,0,0,0);
    for(let i = 13; i >= 0; i--){
      const dayStart = today.getTime() - i * 86400000;
      const dayEnd = dayStart + 86400000;
      const dayOrders = completed.filter(o => o.completedAt >= dayStart && o.completedAt < dayEnd);
      days.push({
        date: new Date(dayStart),
        count: dayOrders.length,
        sum: dayOrders.reduce((s,o) => s + o.price, 0),
      });
    }
    const maxSum = Math.max(...days.map(d => d.sum), 1);

    // Топ игр по продажам
    const gameSales = {};
    completed.forEach(o => {
      gameSales[o.gameId] = (gameSales[o.gameId] || 0) + o.price;
    });
    const topGames = Object.entries(gameSales)
      .sort((a,b) => b[1] - a[1])
      .slice(0, 8);

    // Топ продавцов
    const sellerSales = {};
    completed.forEach(o => {
      sellerSales[o.seller] = (sellerSales[o.seller] || 0) + o.price;
    });
    const topSellers = Object.entries(sellerSales)
      .sort((a,b) => b[1] - a[1])
      .slice(0, 8);

    // Топ товаров
    const productSales = {};
    completed.forEach(o => {
      if(!productSales[o.productTitle]) productSales[o.productTitle] = {count:0, sum:0};
      productSales[o.productTitle].count++;
      productSales[o.productTitle].sum += o.price;
    });
    const topProducts = Object.entries(productSales)
      .sort((a,b) => b[1].sum - a[1].sum)
      .slice(0, 8);

    c.innerHTML = `
      <div class="admin-grid" style="margin-bottom:24px">
        <div class="admin-widget"><div class="admin-widget__icon">💵</div><div class="admin-widget__value">${Utils.formatMoney(revenue)}₽</div><div class="admin-widget__label">Оборот</div></div>
        <div class="admin-widget"><div class="admin-widget__icon">💰</div><div class="admin-widget__value">${Utils.formatMoney(commission)}₽</div><div class="admin-widget__label">Комиссия</div></div>
        <div class="admin-widget"><div class="admin-widget__icon">🛒</div><div class="admin-widget__value">${completed.length}</div><div class="admin-widget__label">Сделок</div></div>
        <div class="admin-widget"><div class="admin-widget__icon">📈</div><div class="admin-widget__value">${completed.length ? Math.round(revenue/completed.length) : 0}₽</div><div class="admin-widget__label">Средний чек</div></div>
      </div>

      <div class="card">
        <div class="card__title">📊 Продажи за 14 дней</div>
        <div class="chart" style="display:flex;align-items:flex-end;gap:6px;height:180px;padding:12px 0">
          ${days.map(d => {
            const h = Math.max(4, (d.sum / maxSum) * 160);
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
              <div style="font-size:10px;color:var(--text-3);white-space:nowrap">${d.sum ? Utils.formatMoney(d.sum) : ''}</div>
              <div class="chart-bar" style="height:${h}px;background:linear-gradient(180deg,var(--accent),var(--accent-2));width:100%;border-radius:4px 4px 0 0;min-height:4px" title="${d.date.toLocaleDateString()} — ${Utils.formatMoney(d.sum)}₽ (${d.count})"></div>
              <div style="font-size:10px;color:var(--text-3)">${d.date.getDate()}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-top:16px">
        <div class="card">
          <div class="card__title">🎮 Топ игр</div>
          ${topGames.length ? topGames.map(([gid, sum], i) => {
            const g = State.getGame(gid) || {icon:'❓', name:gid};
            return `<div class="stat-row">
              <span style="width:20px;color:var(--text-3)">${i+1}</span>
              <span>${g.icon} ${Utils.esc(g.name)}</span>
              <span style="margin-left:auto;font-weight:700;color:var(--teal)">${Utils.formatMoney(sum)}₽</span>
            </div>`;
          }).join('') : '<div class="empty" style="padding:20px">Нет продаж</div>'}
        </div>

        <div class="card">
          <div class="card__title">🏆 Топ продавцов</div>
          ${topSellers.length ? topSellers.map(([login, sum], i) => `
            <div class="stat-row">
              <span style="width:20px;color:var(--text-3)">${i+1}</span>
              <span>${Utils.esc(login)}</span>
              <span style="margin-left:auto;font-weight:700;color:var(--teal)">${Utils.formatMoney(sum)}₽</span>
            </div>
          `).join('') : '<div class="empty" style="padding:20px">Нет продавцов</div>'}
        </div>

        <div class="card">
          <div class="card__title">📦 Топ товаров</div>
          ${topProducts.length ? topProducts.map(([title, stats], i) => `
            <div class="stat-row">
              <span style="width:20px;color:var(--text-3)">${i+1}</span>
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${Utils.esc(title)}</span>
              <span style="margin-left:auto;font-weight:700;color:var(--teal);white-space:nowrap">${stats.count}× · ${Utils.formatMoney(stats.sum)}₽</span>
            </div>
          `).join('') : '<div class="empty" style="padding:20px">Нет продаж</div>'}
        </div>
      </div>
    `;
  };

  return { render };

})();