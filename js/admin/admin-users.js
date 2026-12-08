/* ============================================================
   NERXPAY — Управление пользователями (с аватарками)
   ============================================================ */

const AdminUsers = (() => {

  let search = '';
  let sort = 'new';

  const render = (c) => {
    let list = [...State.users];

    if(search){
      const q = search.toLowerCase();
      list = list.filter(u => u.login.toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));
    }

    if(sort === 'balance') list.sort((a,b) => b.balance - a.balance);
    else if(sort === 'deals') list.sort((a,b) => (b.dealsCount||0) - (a.dealsCount||0));
    else list.sort((a,b) => b.createdAt - a.createdAt);

    const totalBalance = State.users.reduce((s,u) => s + (u.balance||0), 0);
    const admins = State.users.filter(u => u.role === 'admin').length;

    c.innerHTML = `
      <div class="admin-grid" style="margin-bottom:20px">
        <div class="admin-widget"><div class="admin-widget__icon">👥</div><div class="admin-widget__value">${State.users.length}</div><div class="admin-widget__label">Пользователей</div></div>
        <div class="admin-widget"><div class="admin-widget__icon">🛡️</div><div class="admin-widget__value">${admins}</div><div class="admin-widget__label">Админов</div></div>
        <div class="admin-widget"><div class="admin-widget__icon">💵</div><div class="admin-widget__value">${Utils.formatMoney(totalBalance)}₽</div><div class="admin-widget__label">Общий баланс</div></div>
      </div>

      <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap">
        <input class="filter-input" style="flex:1;min-width:200px" placeholder="Поиск по логину / email..." value="${Utils.esc(search)}" oninput="AdminUsers.setSearch(this.value)">
        <select class="filter-input" style="max-width:200px" onchange="AdminUsers.setSort(this.value)">
          <option value="new" ${sort==='new'?'selected':''}>Сначала новые</option>
          <option value="balance" ${sort==='balance'?'selected':''}>По балансу</option>
          <option value="deals" ${sort==='deals'?'selected':''}>По сделкам</option>
        </select>
        <button class="btn btn--primary btn--sm" onclick="AdminUsers.createUser()">+ Создать</button>
      </div>

      <div class="card">
        ${list.map(u => userRow(u)).join('') || '<div class="empty">Нет пользователей</div>'}
      </div>
    `;
  };

  const userRow = (u) => {
    const isAdmin = u.role === 'admin';
    const isBanned = u.banned;
    
    // АВАТАРКА В АДМИНКЕ
    const avatarHtml = u.customAvatar 
      ? `<div style="width:40px; height:40px; border-radius:50%; background-image:url('${u.customAvatar}'); background-size:cover; flex-shrink:0;"></div>`
      : `<div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">${Utils.avatarLetter(u.login)}</div>`;

    return `
      <div class="admin-row">
        ${avatarHtml}
        <div class="admin-row__main">
          <div style="font-weight:600">
            ${Utils.esc(u.login)}
            ${isAdmin ? '<span class="badge badge--red" style="margin-left:6px">ADMIN</span>' : ''}
            ${isBanned ? '<span class="badge badge--red" style="margin-left:6px">BANNED</span>' : ''}
            ${u.verified ? '<span class="badge badge--gold" style="margin-left:6px">✓</span>' : ''}
          </div>
          <div class="muted" style="font-size:12px">
            ${Utils.esc(u.email || 'без email')} · ${Utils.formatMoney(u.balance)}₽ · ${u.dealsCount||0} сделок · ${Utils.formatDate(u.createdAt, false)}
          </div>
        </div>
        <div class="admin-row__actions">
          <button class="btn btn--sm" onclick="AdminUsers.editBalance('${u.id}')">💰 Баланс</button>
          <button class="btn btn--sm" onclick="AdminUsers.toggleVerify('${u.id}')">${u.verified?'✓ Снять':'✓ Верифицировать'}</button>
          ${!isAdmin ? `<button class="btn btn--sm ${isBanned?'btn--green':'btn--red'}" onclick="AdminUsers.toggleBan('${u.id}')">${isBanned?'Разбанить':'Забанить'}</button>` : ''}
          ${!isAdmin ? `<button class="btn btn--red btn--sm" onclick="AdminUsers.remove('${u.id}')">Удалить</button>` : ''}
        </div>
      </div>
    `;
  };

  const setSearch = Utils.debounce((v) => { search = v; render(document.getElementById('adminContent')); }, 250);
  const setSort = (v) => { sort = v; render(document.getElementById('adminContent')); };

  const editBalance = (id) => {
    const u = State.users.find(x => x.id === id);
    if(!u) return;
    Utils.promptModal(
      'Изменить баланс',
      `Текущий: ${Utils.formatMoney(u.balance)}₽. Введите новое значение или +сумму/-сумму`,
      (val) => {
        val = val.trim();
        let newBal;
        if(val.startsWith('+') || val.startsWith('-')){
          newBal = u.balance + parseInt(val);
        } else {
          newBal = parseInt(val);
        }
        if(isNaN(newBal) || newBal < 0){ toast('Некорректное значение', 'error'); return; }
        State.updateUser(id, {balance: newBal});
        State.addTransaction({
          userId: id, type: 'deposit', amount: newBal - u.balance,
          description: 'Корректировка администратором',
        });
        toast(`Баланс ${u.login}: ${Utils.formatMoney(newBal)}₽`, 'success');
        render(document.getElementById('adminContent'));
      },
      String(u.balance)
    );
  };

  const toggleBan = (id) => {
    const u = State.users.find(x => x.id === id);
    if(!u) return;
    State.updateUser(id, {banned: !u.banned});
    toast(u.banned ? 'Забанен' : 'Разбанен', 'success');
    render(document.getElementById('adminContent'));
  };

  const toggleVerify = (id) => {
    const u = State.users.find(x => x.id === id);
    if(!u) return;
    State.updateUser(id, {verified: !u.verified});
    toast(u.verified ? 'Верификация снята' : 'Верифицирован', 'success');
    render(document.getElementById('adminContent'));
  };

  const remove = (id) => {
    Utils.confirmModal('Удалить пользователя?', 'Все его товары и заказы останутся, но аккаунт будет удалён.', () => {
      State.users.splice(State.users.findIndex(u => u.id === id), 1);
      State.save();
      toast('Удалён', 'success');
      render(document.getElementById('adminContent'));
    }, {danger:true, confirmText:'Удалить'});
  };

  const createUser = () => {
    Utils.openModal(`
      <h3 style="margin-bottom:14px">Создать пользователя</h3>
      <div class="form-row"><label>Логин</label><input id="cuLogin"></div>
      <div class="form-row"><label>Пароль</label><input id="cuPass" value="123456"></div>
      <div class="form-row"><label>Баланс</label><input id="cuBal" type="number" value="0"></div>
      <div class="form-row"><label>Роль</label>
        <select id="cuRole"><option value="user">Пользователь</option><option value="admin">Админ</option></select>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--primary" onclick="AdminUsers.doCreate()">Создать</button>
      </div>
    `);
  };

  const doCreate = () => {
    const login = document.getElementById('cuLogin').value.trim();
    const pass = document.getElementById('cuPass').value;
    const balance = parseInt(document.getElementById('cuBal').value) || 0;
    const role = document.getElementById('cuRole').value;
    if(!login || login.length < 3){ toast('Логин от 3 символов', 'error'); return; }
    if(State.findUser(login)){ toast('Логин занят', 'error'); return; }
    State.users.push({
      id: Utils.uid('u_'), login, pass: DB.hashPass(pass), role, balance,
      email: '', createdAt: Date.now(), banned: false, verified: false, dealsCount: 0,
    });
    State.save();
    Utils.closeModal();
    toast('Пользователь создан', 'success');
    render(document.getElementById('adminContent'));
  };

  return { render, setSearch, setSort, editBalance, toggleBan, toggleVerify, remove, createUser, doCreate };

})();