/* ============================================================
   NERXPAY — Авторизация (с исправленным выходом)
   ============================================================ */

const Auth = (() => {

  const getUserIP = async () => {
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      return data.ip;
    } catch(e) {
      return '127.0.0.1';
    }
  };

  const register = ({login, email, pass}) => {
    login = (login || '').trim();
    email = (email || '').trim();
    pass  = pass || '';

    if(!login || login.length < 3){ toast('Логин должен быть от 3 символов', 'error'); return false; }
    if(!/^[a-zA-Z0-9_]+$/.test(login)){ toast('Только латинские буквы, цифры и _', 'error'); return false; }
    if(State.users.some(u => u.login.toLowerCase() === login.toLowerCase())){ toast('Логин уже занят', 'error'); return false; }
    
    if(pass.length < 8){ toast('Пароль должен содержать минимум 8 символов', 'error'); return false; }

    const user = {
      id: Utils.uid('u_'),
      login,
      email: email || '',
      pass: DB.hashPass(pass),
      role: 'user',
      balance: 0,
      createdAt: Date.now(),
      banned: false,
      rating: 0,
      dealsCount: 0,
      verified: false,
      lastIP: 'Загрузка...'
    };

    getUserIP().then(ip => {
      State.updateUser(user.id, { lastIP: ip });
    });

    State.users.push(user);
    State.loginUser(user); // Используем новый метод
    State.save();

    toast('Аккаунт создан', 'success');
    return true;
  };

  const login = ({login, pass}) => {
    login = (login || '').trim();
    pass  = pass || '';

    const user = State.findUser(login);
    
    if(!user || user.pass !== DB.hashPass(pass)){
      toast('Неверный логин или пароль', 'error');
      return false;
    }
    
    if(user.banned){
      toast('Аккаунт заблокирован', 'error');
      return false;
    }

    getUserIP().then(ip => {
      State.updateUser(user.id, { lastIP: ip });
    });

    State.loginUser(user); // Используем новый метод
    State.save();
    toast('Добро пожаловать, ' + user.login, 'success');
    return true;
  };

  const logout = () => {
    if(window.Utils && Utils.confirmModal){
      Utils.confirmModal('Выход', 'Вы уверены?', async () => {
        // Ждем, пока сессия удалится в облаке
        await State.logout(); 
        
        if(window.Utils) Utils.toast('Вы вышли');
        
        // Перезагружаем только после того, как база обновилась
        if(window.Router) Router.go('home'); else location.reload();
      });
    } else {
      State.logout().then(() => location.reload());
    }
  };

  const isAdmin = () => State.user && State.user.role === 'admin';

  const changePassword = (oldPass, newPass) => {
    if(!State.user) return false;
    if(State.user.pass !== DB.hashPass(oldPass)){
      toast('Неверный старый пароль', 'error'); return false;
    }
    
    if(newPass.length < 8){
      toast('Новый пароль должен содержать минимум 8 символов', 'error'); return false;
    }
    
    State.updateUser(State.user.id, {pass: DB.hashPass(newPass)});
    toast('Пароль изменён', 'success');
    return true;
  };

  return { register, login, logout, isAdmin, changePassword };
})();