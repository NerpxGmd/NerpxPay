/* ============================================================
   NERXPAY — Настройки профиля (центрированные)
   ============================================================ */

Router.register('settings', {
  title: 'Настройки',
  render: (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    app.innerHTML = `
      <div style="max-width:640px; margin: 0 auto; padding-top: 20px;">
        <h1 style="text-align: center; margin-bottom: 24px;">Настройки</h1>

        <div class="card">
          <div class="card__title">👤 Профиль</div>
          <div style="display:flex;gap:16px;align-items:center;margin-bottom:20px;flex-wrap:wrap; justify-content:center;">
            <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;color:#fff">
              ${Utils.avatarLetter(u.login)}
            </div>
            <div style="text-align: center;">
              <div style="font-weight:700;font-size:18px">${Utils.esc(u.login)}</div>
              <div class="muted" style="font-size:13px">
                ${u.role === 'admin' ? '<span class="badge badge--red">ADMIN</span>' : ''}
                ${u.verified ? '<span class="badge badge--gold">✓ Проверен</span>' : ''}
                Регистрация: ${Utils.formatDate(u.createdAt, false)}
              </div>
            </div>
          </div>

          <div class="form-row">
            <label>Email</label>
            <input id="sEmail" value="${Utils.esc(u.email || '')}" placeholder="you@example.com">
          </div>
          <button class="btn btn--primary btn--block" onclick="Settings.saveProfile()">Сохранить</button>
        </div>

        <div class="card">
          <div class="card__title">🔐 Смена пароля</div>
          <div class="form-row">
            <label>Старый пароль</label>
            <input id="sOldPass" type="password" placeholder="Текущий пароль">
          </div>
          <div class="form-row">
            <label>Новый пароль</label>
            <input id="sNewPass" type="password" placeholder="Минимум 8 символов">
          </div>
          <div class="form-row">
            <label>Повторите новый пароль</label>
            <input id="sNewPass2" type="password" placeholder="Повтор">
          </div>
          <button class="btn btn--primary btn--block" onclick="Settings.changePass()">Изменить пароль</button>
        </div>

        <div class="card" style="border-color:var(--gold);">
          <div class="card__title" style="color:var(--gold)">🛡️ Верификация личности</div>
          <p class="muted" style="font-size:13px; margin-bottom:12px; text-align: center;">
            Подтвердите личность, чтобы получить золотую галочку и повысить доверие покупателей.
          </p>
          <div style="text-align: center;">
            ${u.verified 
              ? '<span class="badge badge--gold" style="padding:8px 16px; font-size:14px;">✓ Вы верифицированы</span>'
              : '<button class="btn btn--gold" onclick="Settings.requestVerify()">Отправить заявку (Демо)</button>'
            }
          </div>
        </div>

        <div class="card" style="border-color:var(--red)">
          <div class="card__title" style="color:var(--red)">⚠️ Опасная зона</div>
          <p class="muted" style="font-size:13px;margin-bottom:12px; text-align: center;">
            Очистить все локальные данные (демо). Вернутся демо-аккаунты и товары.
          </p>
          <button class="btn btn--red btn--block" onclick="Settings.resetAll()">Сбросить всё</button>
        </div>
      </div>
    `;
  }
});

const Settings = (() => {

  const saveProfile = () => {
    const u = State.user;
    if(!u) return;
    const email = document.getElementById('sEmail').value.trim();
    if(email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      toast('Некорректный email', 'error');
      return;
    }
    if(email && State.users.some(x => x.email === email && x.id !== u.id)){
      toast('Email занят', 'error');
      return;
    }
    State.updateUser(u.id, {email});
    toast('Сохранено', 'success');
  };

  const changePass = () => {
    const oldP = document.getElementById('sOldPass').value;
    const newP = document.getElementById('sNewPass').value;
    const newP2 = document.getElementById('sNewPass2').value;

    if(newP !== newP2){ toast('Пароли не совпадают', 'error'); return; }
    
    if(Auth.changePassword(oldP, newP)){
      document.getElementById('sOldPass').value = '';
      document.getElementById('sNewPass').value = '';
      document.getElementById('sNewPass2').value = '';
    }
  };

  const requestVerify = () => {
    const u = State.user;
    State.updateUser(u.id, { verified: true });
    toast('Заявка одобрена автоматически (Демо)!', 'success');
    Router.go('settings', {}, true);
  };

  const resetAll = () => {
    Utils.confirmModal(
      'Сбросить ВСЕ данные?',
      'Все пользователи, товары, заказы, отзывы и чаты будут удалены. Вернутся демо-данные.',
      () => {
        DB.resetAll();
        State.load();
        toast('Данные сброшены', 'success');
        Router.go('home');
      },
      {danger:true, confirmText:'Сбросить'}
    );
  };

  return { saveProfile, changePass, requestVerify, resetAll };

})();