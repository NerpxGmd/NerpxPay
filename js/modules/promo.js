/* ============================================================
   NERXPAY — Модуль активации промокодов (для пользователей)
   ============================================================ */

const Promo = (() => {

  /* ---------- Активация промокода ---------- */
  const activate = (code) => {
    const u = State.user;
    if(!u){ 
      toast('Войдите в аккаунт', 'error'); 
      Router.go('auth'); 
      return; 
    }

    code = (code || '').trim().toUpperCase();
    if(!code){ 
      toast('Введите код', 'error'); 
      return; 
    }

    const promo = State.getPromo(code);
    
    if(!promo){ 
      toast('Неверный промокод', 'error'); 
      return; 
    }
    
    if(promo.uses >= promo.limit){ 
      toast('Лимит активаций исчерпан', 'error'); 
      return; 
    }
    
    if(promo.usedBy && promo.usedBy.includes(u.id)){ 
      toast('Вы уже активировали этот код', 'error'); 
      return; 
    }

    // Начисление
    promo.uses = (promo.uses || 0) + 1;
    if(!promo.usedBy) promo.usedBy = [];
    promo.usedBy.push(u.id);

    State.updateUser(u.id, {balance: u.balance + promo.amount});
    
    State.addTransaction({
      userId: u.id,
      type: 'deposit',
      amount: promo.amount,
      description: `Промокод ${code}`,
    });
    
    State.save();

    if(window.Notifications){
      Notifications.pushToCurrent({
        type: 'money',
        title: 'Промокод активирован',
        text: `+${Utils.formatPrice(promo.amount)} зачислено`,
      });
    }

    toast(`+${Utils.formatPrice(promo.amount)} за промокод`, 'success');
    Router.updateHeader();
    
    // Обновляем страницу кошелька, если мы на ней
    if(State.lastPage === 'wallet'){
      Router.go('wallet', {}, true);
    }
  };

  /* ---------- Генерация случайного промокода (для админа) ---------- */
  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for(let i = 0; i < 8; i++){
      code += chars[Utils.randomInt(0, chars.length - 1)];
    }
    return code;
  };

  return { activate, generateCode };

})();