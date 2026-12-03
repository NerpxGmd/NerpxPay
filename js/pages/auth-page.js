/* ============================================================
   NERXPAY — Страница входа / регистрации (пароль 8+)
   ============================================================ */

Router.register('auth', {
  title: 'Вход и регистрация',
  render: (app) => {
    if(State.user){
      Router.go('home', {}, true);
      return;
    }

    app.innerHTML = `
      <div style="display:flex; justify-content:center; align-items:center; min-height:calc(100vh - 200px); padding: 20px;">
        <div style="width:100%; max-width:420px; background:var(--bg-2); border:1px solid var(--border); border-radius:24px; padding:32px; box-shadow: 0 20px 50px rgba(0,0,0,0.4);">
          
          <div style="text-align:center; margin-bottom:24px;">
            <div style="font-size:32px; margin-bottom:8px;">🔐</div>
            <h2 style="font-size:24px; font-weight:800; margin-bottom:4px;">Добро пожаловать</h2>
            <p class="muted" style="font-size:14px;">Войдите или создайте аккаунт в NerpxPay</p>
          </div>

          <div class="tabs" style="margin-bottom:24px; justify-content:center;">
            <button class="tabs__btn active" id="tabLogin" onclick="AuthPage.switchTab('login')" style="flex:1; border-radius:12px;">Вход</button>
            <button class="tabs__btn" id="tabRegister" onclick="AuthPage.switchTab('register')" style="flex:1; border-radius:12px;">Регистрация</button>
          </div>

          <div id="authForm"></div>

          <div class="muted" style="margin-top:24px; padding-top:20px; border-top:1px solid var(--border); font-size:13px; text-align:center;">
            <div style="margin-bottom:8px; font-weight:600; color:var(--text);">Демо-режим</div>
            <div style="background:var(--bg-3); padding:10px; border-radius:10px; font-size:12px;">
              Используйте тестовые данные для входа в систему.
            </div>
          </div>
        </div>
      </div>
    `;

    AuthPage.renderForm('login');
  }
});

const AuthPage = (() => {

  let mode = 'login';

  const switchTab = (m) => {
    mode = m;
    document.getElementById('tabLogin')?.classList.toggle('active', m === 'login');
    document.getElementById('tabRegister')?.classList.toggle('active', m === 'register');
    renderForm(m);
  };

  const renderForm = (m) => {
    const form = document.getElementById('authForm');
    if(!form) return;

    if(m === 'login'){
      form.innerHTML = `
        <div class="form-row">
          <label>Логин</label>
          <input id="fLogin" placeholder="Ваш логин" autocomplete="username" style="padding:12px 14px;">
        </div>
        <div class="form-row">
          <label>Пароль</label>
          <input id="fPass" type="password" placeholder="Пароль" autocomplete="current-password" style="padding:12px 14px;">
        </div>
        <button class="btn btn--primary btn--block btn--lg" style="margin-top:10px;" onclick="AuthPage.submitLogin()">Войти</button>
      `;
      setTimeout(() => {
        const p = document.getElementById('fPass');
        const l = document.getElementById('fLogin');
        if(p) p.onkeydown = (e) => { if(e.key === 'Enter') submitLogin(); };
        if(l) l.focus();
      }, 10);
    } else {
      // Генерируем случайную капчу
      const a = Utils.randomInt(1, 10);
      const b = Utils.randomInt(1, 10);

      form.innerHTML = `
        <div class="form-row">
          <label>Логин</label>
          <input id="rLogin" placeholder="Буквы, цифры, _" autocomplete="username" style="padding:12px 14px;">
        </div>
        <div class="form-row">
          <label>Email (необязательно)</label>
          <input id="rEmail" type="email" placeholder="you@example.com" autocomplete="email" style="padding:12px 14px;">
        </div>
        <div class="form-row">
          <label>Пароль</label>
          <input id="rPass" type="password" placeholder="Минимум 8 символов" autocomplete="new-password" style="padding:12px 14px;">
        </div>
        <div class="form-row">
          <label>Повторите пароль</label>
          <input id="rPass2" type="password" placeholder="Повтор" autocomplete="new-password" style="padding:12px 14px;">
        </div>
        
        <div class="form-row" style="background:var(--bg-3); padding:12px; border-radius:12px; border:1px solid var(--border);">
          <label style="display:flex; justify-content:space-between; align-items:center;">
            <span>Защита от ботов</span>
            <span style="color:var(--accent-2); font-weight:700; font-size:16px;" id="captchaQ">${a} + ${b} = ?</span>
          </label>
          <input id="rCaptcha" type="number" placeholder="Введите ответ" style="margin-top:8px; padding:10px 14px;" data-answer="${a + b}">
        </div>

        <button class="btn btn--primary btn--block btn--lg" style="margin-top:10px;" onclick="AuthPage.submitRegister()">Создать аккаунт</button>
      `;
      setTimeout(() => document.getElementById('rLogin')?.focus(), 10);
    }
  };

  const submitLogin = () => {
    const login = document.getElementById('fLogin').value;
    const pass = document.getElementById('fPass').value;
    if(!login || !pass){ toast('Заполните поля', 'error'); return; }

    if(Auth.login({login, pass})){
      const back = State.lastPage && State.lastPage !== 'auth' ? State.lastPage : 'home';
      const backParams = State.lastParams || {};
      Router.go(back, backParams, true);
    }
  };

  const submitRegister = () => {
    const login = document.getElementById('rLogin').value;
    const email = document.getElementById('rEmail').value;
    const pass = document.getElementById('rPass').value;
    const pass2 = document.getElementById('rPass2').value;

    if(pass !== pass2){ toast('Пароли не совпадают', 'error'); return; }

    // Проверка капчи
    const captchaInput = document.getElementById('rCaptcha');
    const userAnswer = parseInt(captchaInput.value);
    const correctAnswer = parseInt(captchaInput.dataset.answer);

    if(userAnswer !== correctAnswer) {
      toast('Неверный ответ на капчу. Попробуйте снова.', 'error');
      return;
    }

    if(Auth.register({login, email, pass})){
      Router.go('home', {}, true);
    }
  };

  return { switchTab, renderForm, submitLogin, submitRegister };

})();