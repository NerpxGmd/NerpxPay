/* ============================================================
   NERXPAY — Уведомления (с переходом в чат)
   ============================================================ */

const Notifications = (() => {

  const ICONS = {
    success: '✅', info: 'ℹ️', warning: '⚠️', order: '📦',
    money: '💰', message: '💬', review: '⭐', system: '🔔',
  };

  const togglePanel = () => {
    const panel = document.getElementById('notifPanel');
    if(!panel) return;
    panel.classList.toggle('open');
    if(panel.classList.contains('open')) renderPanel();
  };

  const renderPanel = () => {
    const list = document.getElementById('notifList');
    if(!list) return;

    const items = State.getUserNotifications();

    if(!items.length){
      list.innerHTML = `<div class="empty"><div class="empty__icon">🔔</div>Нет уведомлений</div>`;
      return;
    }

    list.innerHTML = items.map(n => `
      <div style="display:flex; gap:12px; padding:12px; border-radius:12px; cursor:pointer; transition:background 0.2s; background: ${n.read ? 'transparent' : 'var(--bg-3)'}; margin-bottom:8px;" 
           onclick="Notifications.handleClick('${n.id}', '${n.type}')" 
           onmouseover="this.style.background='var(--bg-4)'" 
           onmouseout="this.style.background='${n.read ? 'transparent' : 'var(--bg-3)'}'">
        <div style="font-size:20px; flex-shrink:0; margin-top:2px;">${ICONS[n.type] || ICONS.system}</div>
        <div style="flex:1; min-width:0;">
          <div style="font-weight:600; font-size:14px; margin-bottom:2px; color:${n.read ? 'var(--text-2)' : 'var(--text)'};">${Utils.esc(n.title || 'Уведомление')}</div>
          <div style="font-size:13px; color:var(--text-3); line-height:1.4; margin-bottom:4px;">${Utils.esc(n.text || '')}</div>
          <div style="font-size:11px; color:var(--text-3); opacity:0.7;">${Utils.timeAgo(n.date)}</div>
        </div>
      </div>
    `).join('');
  };

  const handleClick = (id, type) => {
    if(!State.user) return;
    State.markNotifRead(State.user.id, id);
    renderPanel();
    updateBadge();

    // Если уведомление о сообщении, открываем чаты
    if(type === 'message'){
      togglePanel(); // Закрываем панель
      Router.go('chats');
    }
  };

  const updateBadge = () => {
    const badge = document.getElementById('notifBadge');
    if(!badge) return;
    const count = State.unreadCount();
    if(count > 0){
      badge.textContent = count > 99 ? '99+' : count;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  };

  const push = (userId, notif) => {
    State.addNotification(userId, notif);
    if(State.user && State.user.id === userId) updateBadge();
  };

  const pushToCurrent = (notif) => {
    if(State.user) push(State.user.id, notif);
  };

  return { togglePanel, renderPanel, handleClick, updateBadge, push, pushToCurrent };

})();