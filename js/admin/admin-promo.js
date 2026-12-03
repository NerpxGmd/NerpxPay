/* ============================================================
   NERXPAY — Управление промокодами (с купонами на скидку)
   ============================================================ */

const AdminPromo = (() => {

  const render = (c) => {
    const promos = State.getPromos();

    c.innerHTML = `
      <div class="card" style="max-width:520px">
        <div class="card__title">+ Создать промокод</div>
        <div class="form-row"><label>Код</label><input id="pCode" placeholder="NERPX2024"></div>
        
        <div class="form-row">
          <label>Тип</label>
          <select id="pType">
            <option value="balance">Пополнение баланса</option>
            <option value="discount">Скидка на товар (%)</option>
          </select>
        </div>

        <div class="form-row"><label>Значение (₽ или %)</label><input id="pAmount" type="number" value="100" min="1"></div>
        <div class="form-row"><label>Лимит активаций</label><input id="pLimit" type="number" value="10" min="1"></div>
        
        <button class="btn btn--green btn--block" onclick="AdminPromo.create()">Создать</button>
      </div>

      <div class="card">
        <div class="card__title">Активные промокоды (${promos.length})</div>
        ${promos.length ? promos.map(p => `
          <div class="admin-row">
            <div class="admin-row__main">
              <div style="font-weight:700;font-family:monospace;font-size:15px;color:var(--accent-2)">${Utils.esc(p.code)}</div>
              <div class="muted" style="font-size:12px">
                ${p.type === 'discount' ? 'Скидка: ' : 'Баланс: '}
                <b>${p.amount}${p.type === 'discount' ? '%' : '₽'}</b> 
                · Использований: ${p.uses||0}/${p.limit} · Создан ${Utils.formatDate(p.createdAt, false)}
              </div>
            </div>
            <div class="admin-row__actions">
              <button class="btn btn--sm" onclick="Utils.copyToClipboard('${Utils.esc(p.code)}')">📋 Копировать</button>
              <button class="btn btn--red btn--sm" onclick="AdminPromo.remove('${Utils.esc(p.code)}')">Удалить</button>
            </div>
          </div>
        `).join('') : '<div class="empty">Промокодов пока нет</div>'}
      </div>
    `;
  };

  const create = () => {
    const code = document.getElementById('pCode').value.trim().toUpperCase();
    const type = document.getElementById('pType').value;
    const amount = parseInt(document.getElementById('pAmount').value) || 0;
    const limit = parseInt(document.getElementById('pLimit').value) || 1;

    if(!code || code.length < 3){ toast('Код минимум 3 символа', 'error'); return; }
    if(amount < 1){ toast('Значение должно быть > 0', 'error'); return; }
    if(State.getPromo(code)){ toast('Такой код уже есть', 'error'); return; }

    State.addPromo({code, type, amount, limit, uses: 0, usedBy: [], createdAt: Date.now()});
    toast('Промокод создан', 'success');
    render(document.getElementById('adminContent'));
  };

  const remove = (code) => {
    Utils.confirmModal('Удалить промокод?', code, () => {
      State.removePromo(code);
      toast('Удалён', 'success');
      render(document.getElementById('adminContent'));
    }, {danger:true, confirmText:'Удалить'});
  };

  return { render, create, remove };

})();