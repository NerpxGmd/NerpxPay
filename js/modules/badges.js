/* ============================================================
   NERXPAY — Система бейджей
   ============================================================ */

const Badges = (() => {

  const TYPES = {
    new:      {label: 'NEW',        color: 'accent', icon: '🆕'},
    verified: {label: 'Проверен',   color: 'gold',   icon: '✓'},
    top:      {label: 'ТОП',        color: 'gold',   icon: '🏆'},
    fast:     {label: 'Быстрый',    color: 'green',  icon: '⚡'},
    reliable: {label: 'Надёжный',   color: 'green',  icon: '🛡️'},
    online:   {label: 'Онлайн',     color: 'green',  icon: '🟢'},
  };

  const getUserBadges = (user) => {
    if(!user) return [];
    const badges = [];
    const now = Date.now();
    const weekMs = 7 * 86400000;

    // Новый
    if(now - user.createdAt < weekMs) badges.push('new');
    // Верифицирован
    if(user.verified) badges.push('verified');
    // ТОП по сделкам
    if((user.dealsCount || 0) >= 50) badges.push('top');
    // Быстрый
    if((user.dealsCount || 0) >= 20 && State.avgRating(user.login) >= 4.5) badges.push('fast');
    // Надёжный
    if((user.dealsCount || 0) >= 100 && State.avgRating(user.login) >= 4.8) badges.push('reliable');
    // Онлайн
    if(isSellerOnline(user.login)) badges.push('online');

    return badges;
  };

  const render = (user) => {
    const badges = getUserBadges(user);
    if(!badges.length) return '';
    return badges.map(b => {
      const t = TYPES[b];
      if(!t) return '';
      return `<span class="badge badge--${t.color}">${t.icon} ${t.label}</span>`;
    }).join(' ');
  };

  const renderProductBadges = (p) => {
    const badges = [];
    if(p.autoIssue) badges.push('<span class="badge badge--green">⚡ Авто</span>');
    if(p.verified) badges.push('<span class="badge badge--gold">✓ Проверен</span>');
    if(p.createdAt > Date.now() - 86400000) badges.push('<span class="badge badge--accent">🆕 Новый</span>');
    return badges.join(' ');
  };

  return { TYPES, getUserBadges, render, renderProductBadges };

})();