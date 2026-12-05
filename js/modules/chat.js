/* ============================================================
   NERXPAY — Чат (с автоматическим диалогом админа)
   ============================================================ */

const Chat = (() => {

  const renderChats = (app) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    // Находим администратора
    const admin = State.users.find(x => x.role === 'admin');
    let adminChatExists = false;

    const chats = Object.entries(State.chats)
      .filter(([key]) => key.includes(u.login))
      .map(([key, msgs]) => {
        const other = key.split('|').find(x => x !== u.login);
        if (other === admin?.login) adminChatExists = true;
        const last = msgs[msgs.length - 1];
        return {other, last, key, count: msgs.length};
      })
      .sort((a, b) => (b.last?.date || 0) - (a.last?.date || 0));

    // Если чата с админом еще нет в списке, добавляем его принудительно
    if (admin && !adminChatExists && u.login !== admin.login) {
      chats.unshift({ 
        other: admin.login, 
        last: { text: 'Техподдержка NerpxPay. Напишите нам, если возникнут вопросы!', date: Date.now() }, 
        key: 'admin_chat', 
        count: 0 
      });
    }

    app.innerHTML = `
      <h1>Чаты</h1>
      <p class="muted" style="margin-bottom:20px">${chats.length} ${Utils.pluralize(chats.length,'диалог','диалога','диалогов')}</p>

      ${chats.length ? chats.map(c => `
        <div class="chat-preview" onclick="Router.go('chat',{user:'${Utils.esc(c.other)}'})">
          <div class="chat-preview__avatar" style="${c.other === admin?.login ? 'background:linear-gradient(135deg,#ff5c6c,#ffb547);' : ''}">${Utils.avatarLetter(c.other)}</div>
          <div class="chat-preview__body">
            <div class="chat-preview__name">${Utils.esc(c.other)} ${c.other === admin?.login ? '<span class="badge badge--red" style="margin-left:6px">Поддержка</span>' : ''}</div>
            <div class="chat-preview__last">${Utils.esc((c.last?.text || '').slice(0, 80))}</div>
          </div>
          <div class="chat-preview__time">${c.last ? Utils.timeAgo(c.last.date) : ''}</div>
        </div>
      `).join('') : `<div class="empty"><div class="empty__icon">💬</div>Нет диалогов</div>`}
    `;
  };

  const renderChat = (app, params) => {
    const u = State.user;
    if(!u){ Router.go('auth'); return; }

    const other = params.user;
    if(!other || other === u.login){ Router.go('chats'); return; }

    const key = [u.login, other].sort().join('|');
    const msgs = State.chats[key] || [];

    app.innerHTML = `
      <button class="btn btn--sm btn--ghost" onclick="Router.go('chats')">← Все чаты</button>

      <div class="chat-page">
        <div class="chat-page__header">
          <div class="chat-preview__avatar" style="${other === 'admin' ? 'background:linear-gradient(135deg,#ff5c6c,#ffb547);' : ''}">${Utils.avatarLetter(other)}</div>
          <div style="flex:1">
            <div style="font-weight:700">${Utils.esc(other)} ${other === 'admin' ? '<span class="badge badge--red">Поддержка</span>' : ''}</div>
            <div class="muted" style="font-size:12px">${isSellerOnline(other) ? '🟢 Онлайн' : '⚫ Оффлайн'}</div>
          </div>
          <button class="btn btn--sm btn--ghost" onclick="Router.go('profile',{login:'${Utils.esc(other)}'})">Профиль</button>
        </div>

        <div class="chat-page__messages" id="chatMsgs">
          ${msgs.length ? msgs.map(m => chatMsg(m, u.login)).join('') : `<div class="empty">Начните диалог</div>`}
        </div>

        <div class="chat-page__quick">
          ${QUICK_REPLIES.slice(0, 4).map(r => `
            <button class="btn btn--sm btn--ghost" onclick="Chat.insertQuick('${Utils.esc(r.replace(/'/g,"\\'"))}')">${Utils.esc(r.slice(0, 30))}...</button>
          `).join('')}
        </div>

        <div class="chat-page__input">
          <input id="chatInput" placeholder="Сообщение..." onkeydown="if(event.key==='Enter')Chat.send('${Utils.esc(other)}')">
          <button class="btn btn--primary" onclick="Chat.send('${Utils.esc(other)}')">Отправить</button>
        </div>
      </div>
    `;

    const box = document.getElementById('chatMsgs');
    if(box) box.scrollTop = box.scrollHeight;
  };

  const chatMsg = (m, myLogin) => {
    const mine = m.from === myLogin;
    return `
      <div class="chat-msg ${mine ? 'chat-msg--mine' : ''}">
        ${!mine ? `<div class="chat-msg__from">${Utils.esc(m.from)}</div>` : ''}
        <div class="chat-msg__text">${Utils.esc(m.text)}</div>
        <div class="chat-msg__time">${Utils.formatDate(m.date)}</div>
      </div>
    `;
  };

  const insertQuick = (text) => {
    const inp = document.getElementById('chatInput');
    if(inp){ inp.value = text; inp.focus(); }
  };

  const send = (other) => {
    const u = State.user;
    if(!u) return;
    const inp = document.getElementById('chatInput');
    const text = inp?.value?.trim();
    if(!text) return;

    const key = [u.login, other].sort().join('|');
    if(!State.chats[key]) State.chats[key] = [];
    State.chats[key].push({from: u.login, text, date: Date.now()});
    State.save();

    const otherUser = State.getUser(other);
    if(otherUser){
      Notifications.push(otherUser.id, {
        type: 'message',
        title: 'Новое сообщение',
        text: `${u.login}: ${text.slice(0, 50)}`,
      });
    }

    renderChat(document.getElementById('app'), {user: other});
  };

  return { renderChats, renderChat, send, insertQuick };

})();

Router.register('chats', {
  title: 'Чаты',
  render: (app) => Chat.renderChats(app),
});

Router.register('chat', {
  title: 'Чат',
  render: (app, params) => Chat.renderChat(app, params),
});