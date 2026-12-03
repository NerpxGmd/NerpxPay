/* ============================================================
   NERXPAY — Кошелёк (с ежедневным бонусом)
   ============================================================ */

const Wallet = (() => {

  const render = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    const txs = State.getUserTransactions(u.id);
    const totalIn = txs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const totalOut = txs.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

    app.innerHTML = `
      <div style="max-width:760px; margin:0 auto; padding-top:20px;">
        <h1 style="font-size:32px; font-weight:800; margin-bottom:24px;">Кошелёк</h1>

        <div style="background:linear-gradient(135deg, #2e6bff, #5a8cff); border-radius:24px; padding:32px; color:#fff; box-shadow:0 20px 40px rgba(46,107,255,0.2); margin-bottom:32px; position:relative; overflow:hidden;">
          <div style="position:absolute; top:-40px; right:-40px; width:200px; height:200px; background:rgba(255,255,255,0.1); border-radius:50%;"></div>
          <div style="font-size:14px; opacity:0.9; margin-bottom:8px;">Текущий баланс</div>
          <div style="font-size:42px; font-weight:800; margin-bottom:24px;">${Utils.formatMoney(u.balance)} ₽</div>
          <div style="display:flex; gap:24px; font-size:13px; opacity:0.85; font-weight:500;">
            <div>↙ Зачислено: ${Utils.formatMoney(totalIn)}₽</div>
            <div>↗ Списано: ${Utils.formatMoney(totalOut)}₽</div>
          </div>
        </div>

        <div style="display:flex; gap:8px; margin-bottom:24px; background:var(--bg-3); padding:6px; border-radius:12px;">
          <button id="tabDeposit" onclick="Wallet.switchTab('deposit')" style="flex:1; padding:12px; border-radius:8px; border:none; font-weight:600; font-size:14px; cursor:pointer; background:var(--accent); color:#fff; transition:0.2s;">Пополнение</button>
          <button id="tabWithdraw" onclick="Wallet.switchTab('withdraw')" style="flex:1; padding:12px; border-radius:8px; border:none; font-weight:600; font-size:14px; cursor:pointer; background:transparent; color:var(--text-2); transition:0.2s;">Вывод</button>
          <button id="tabHistory" onclick="Wallet.switchTab('history')" style="flex:1; padding:12px; border-radius:8px; border:none; font-weight:600; font-size:14px; cursor:pointer; background:transparent; color:var(--text-2); transition:0.2s;">История</button>
        </div>

        <div id="walletContent"></div>
      </div>
    `;

    switchTab('deposit');
  };

  const switchTab = (tab) => {
    const btnDep = document.getElementById('tabDeposit');
    const btnWith = document.getElementById('tabWithdraw');
    const btnHist = document.getElementById('tabHistory');
    
    if(btnDep) {
      btnDep.style.background = tab === 'deposit' ? 'var(--accent)' : 'transparent';
      btnDep.style.color = tab === 'deposit' ? '#fff' : 'var(--text-2)';
    }
    if(btnWith) {
      btnWith.style.background = tab === 'withdraw' ? 'var(--accent)' : 'transparent';
      btnWith.style.color = tab === 'withdraw' ? '#fff' : 'var(--text-2)';
    }
    if(btnHist) {
      btnHist.style.background = tab === 'history' ? 'var(--accent)' : 'transparent';
      btnHist.style.color = tab === 'history' ? '#fff' : 'var(--text-2)';
    }

    const content = document.getElementById('walletContent');
    if(!content) return;

    if(tab === 'deposit')  content.innerHTML = renderDeposit();
    if(tab === 'withdraw') content.innerHTML = renderWithdraw();
    if(tab === 'history')  content.innerHTML = renderHistory();
  };

  const renderDeposit = () => {
    const amounts = [100, 500, 1000, 2000, 5000, 10000];
    return `
      <div class="card" style="padding:32px;">
        <h2 style="font-size:20px; font-weight:700; margin-bottom:8px;">💳 Пополнение баланса</h2>
        <p class="muted" style="margin-bottom:24px; font-size:14px;">Демо-режим: средства зачисляются мгновенно, без реальной оплаты.</p>

        <!-- ЕЖЕДНЕВНЫЙ БОНУС -->
        <div style="background:linear-gradient(135deg, rgba(46,107,255,0.1), rgba(255,215,0,0.1)); border:1px solid var(--gold); padding:16px; border-radius:12px; margin-bottom:24px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <div style="font-weight:700; color:var(--gold); font-size:16px;">🎁 Ежедневный бонус</div>
            <div class="muted" style="font-size:13px;">Заходите каждый день и получайте до 100₽ на баланс!</div>
          </div>
          <button class="btn btn--gold" onclick="Wallet.claimDailyBonus()" id="dailyBonusBtn">Забрать бонус</button>
        </div>

        <div class="form-row" style="margin-bottom:20px;">
          <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Сумма пополнения (₽)</label>
          <input id="depAmount" type="number" min="1" value="500" placeholder="Введите сумму" style="width:100%; padding:14px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); font-size:16px; -moz-appearance: textfield; appearance: textfield;">
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:24px;">
          ${amounts.map(a => `<button class="btn btn--sm btn--ghost" onclick="Wallet.setAmount(${a})" style="border:1px solid var(--border); border-radius:8px; padding:8px 16px;">${Utils.formatMoney(a)}₽</button>`).join('')}
        </div>

        <div class="form-row" style="margin-bottom:24px;">
          <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Способ оплаты</label>
          <select style="width:100%; padding:14px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); font-size:15px; cursor:pointer;">
            <option>Банковская карта</option>
            <option>СБП</option>
            <option>ЮMoney</option>
            <option>Crypto (USDT)</option>
          </select>
        </div>

        <button class="btn btn--green btn--block btn--lg" onclick="Wallet.deposit()" style="border-radius:12px; padding:16px; font-size:16px;">
          Пополнить на <span id="depAmountLabel">500 ₽</span>
        </button>
      </div>
    `;
  };

  const setAmount = (n) => {
    const inp = document.getElementById('depAmount');
    const lbl = document.getElementById('depAmountLabel');
    if(inp) inp.value = n;
    if(lbl) lbl.textContent = Utils.formatMoney(n) + ' ₽';
  };

  document.addEventListener('input', (e) => {
    if(e.target.id === 'depAmount'){
      const lbl = document.getElementById('depAmountLabel');
      if(lbl){
        const v = parseInt(e.target.value) || 0;
        lbl.textContent = Utils.formatMoney(v) + ' ₽';
      }
    }
  });

  const deposit = () => {
    const u = State.user;
    if(!u){ toast('Войдите', 'error'); return; }

    const inp = document.getElementById('depAmount');
    const amount = parseInt(inp?.value) || 0;

    if(!amount || amount < 1){ toast('Введите корректную сумму', 'error'); return; }
    if(amount > 1000000){ toast('Максимум 1 000 000₽ за раз', 'error'); return; }

    const btn = document.querySelector('#walletContent .btn--green');
    if(btn){ btn.disabled = true; btn.textContent = 'Обработка...'; }

    setTimeout(() => {
      State.updateUser(u.id, {balance: u.balance + amount});
      State.addTransaction({ userId: u.id, type: 'deposit', amount: amount, description: 'Пополнение баланса (демо)' });
      
      if(window.Notifications) Notifications.pushToCurrent({ type: 'money', title: 'Баланс пополнен', text: `+${Utils.formatPrice(amount)} зачислено на кошелёк.` });
      
      toast(`+${Utils.formatPrice(amount)} зачислено`, 'success');
      Router.updateHeader();
      switchTab('deposit');
    }, 600);
  };

  const claimDailyBonus = () => {
    const u = State.user;
    const now = Date.now();
    const lastClaim = u.lastBonus || 0;
    const dayMs = 24 * 60 * 60 * 1000;

    if (now - lastClaim < dayMs) {
      const hoursLeft = Math.ceil((dayMs - (now - lastClaim)) / (60 * 60 * 1000));
      toast(`Бонус уже получен. Возвращайтесь через ${hoursLeft} ч.`, 'error');
      return;
    }

    const bonus = Utils.randomInt(10, 100);
    State.updateUser(u.id, { balance: u.balance + bonus, lastBonus: now });
    State.addTransaction({ userId: u.id, type: 'deposit', amount: bonus, description: 'Ежедневный бонус' });
    
    if(window.Notifications) Notifications.pushToCurrent({ type: 'money', title: 'Бонус получен!', text: `+${bonus}₽ зачислено. Приходите завтра!` });
    
    toast(`Вы получили ${bonus}₽!`, 'success');
    Router.updateHeader();
    switchTab('deposit');
  };

  const renderWithdraw = () => {
    return `
      <div class="card" style="padding:32px;">
        <h2 style="font-size:20px; font-weight:700; margin-bottom:8px;">💸 Вывод средств</h2>
        <p class="muted" style="margin-bottom:24px; font-size:14px;">Минимум 500₽. Комиссия 0%. Обработка до 3 рабочих дней.</p>

        <div class="form-row" style="margin-bottom:20px;">
          <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Сумма (₽)</label>
          <input id="wAmount" type="number" min="500" placeholder="500" style="width:100%; padding:14px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); font-size:16px; -moz-appearance: textfield; appearance: textfield;">
        </div>

        <div class="form-row" style="margin-bottom:20px;">
          <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Способ вывода</label>
          <select id="wMethod" style="width:100%; padding:14px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); font-size:15px; cursor:pointer;">
            <option>Банковская карта</option>
            <option>СБП</option>
            <option>ЮMoney</option>
            <option>Crypto (USDT TRC20)</option>
          </select>
        </div>

        <div class="form-row" style="margin-bottom:28px;">
          <label style="font-size:14px; font-weight:600; margin-bottom:8px; display:block;">Реквизиты</label>
          <input id="wReq" placeholder="Номер карты / счёта / кошелька" style="width:100%; padding:14px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); font-size:16px;">
        </div>

        <button class="btn btn--primary btn--block btn--lg" onclick="Wallet.requestWithdraw()" style="border-radius:12px; padding:16px; font-size:16px;">Отправить заявку</button>
      </div>
    `;
  };

  const requestWithdraw = () => {
    const u = State.user;
    if(!u) return;
    const amount = parseInt(document.getElementById('wAmount')?.value) || 0;
    const req = document.getElementById('wReq')?.value?.trim();
    const method = document.getElementById('wMethod')?.value;

    if(amount < 500){ toast('Минимум 500₽', 'error'); return; }
    if(amount > u.balance){ toast('Недостаточно средств', 'error'); return; }
    if(!req || req.length < 4){ toast('Укажите реквизиты', 'error'); return; }

    Utils.confirmModal(
      'Подтвердить вывод?',
      `${Utils.formatPrice(amount)} будут отправлены на ${method}. Обработка до 3 дней.`,
      () => {
        State.updateUser(u.id, {balance: u.balance - amount});
        State.addTransaction({ userId: u.id, type: 'withdraw', amount: -amount, description: `Вывод на ${method}` });
        if(window.Notifications) Notifications.pushToCurrent({ type: 'money', title: 'Заявка на вывод', text: `${Utils.formatPrice(amount)} → ${method}. Ожидайте обработки.` });
        toast('Заявка на вывод создана', 'success');
        Router.updateHeader();
        switchTab('history');
      }
    );
  };

  const renderHistory = () => {
    const u = State.user;
    const txs = State.getUserTransactions(u.id);

    if(!txs.length){
      return `<div class="card"><div class="empty"><div class="empty__icon">📊</div>История пуста</div></div>`;
    }

    const ICONS = { deposit: '💰', purchase: '🛒', sale: '💵', refund: '↩️', withdraw: '💸', fee: '📊' };

    return `
      <div class="card" style="padding:20px;">
        ${txs.map(t => {
          const positive = t.amount > 0;
          return `
            <div style="display:flex; align-items:center; gap:16px; padding:16px 0; border-bottom:1px solid var(--border);">
              <div style="width:44px; height:44px; background:var(--bg-3); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px;">
                ${ICONS[t.type] || '📊'}
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-weight:600; font-size:15px; margin-bottom:4px;">${Utils.esc(t.description)}</div>
                <div style="font-size:12px; color:var(--text-3);">${Utils.formatDate(t.date)}</div>
              </div>
              <div style="font-weight:700; font-size:16px; white-space:nowrap; color:${positive ? 'var(--green)' : 'var(--red)'}">
                ${positive ? '+' : ''}${Utils.formatMoney(t.amount)}₽
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  return { render, switchTab, setAmount, deposit, claimDailyBonus, requestWithdraw };
})();

Router.register('wallet', {
  title: 'Кошелёк',
  render: (app) => Wallet.render(app),
});