/* ============================================================
   NERXPAY — Промо-баннеры (управляются админом)
   ============================================================ */

const PromoBanners = (() => {

  const KEY = 'np_promo_banners';

  const getBanners = () => Utils.storage.get(KEY, []);

  const saveBanners = (banners) => Utils.storage.set(KEY, banners);

  /* ---------- Добавление баннера ---------- */
  const addBanner = ({title, text, cta, link, gradient, icon}) => {
    const banners = getBanners();
    banners.push({
      id: Utils.uid('bn_'),
      title: title || 'Заголовок',
      text: text || '',
      cta: cta || 'Перейти',
      link: link || 'market',
      gradient: gradient || 'linear-gradient(135deg,#7c5cff,#9b7bff)',
      icon: icon || '🎁',
      active: true,
      createdAt: Date.now(),
    });
    saveBanners(banners);
  };

  const removeBanner = (id) => {
    saveBanners(getBanners().filter(b => b.id !== id));
  };

  const toggleBanner = (id) => {
    const banners = getBanners();
    const b = banners.find(x => x.id === id);
    if(b) b.active = !b.active;
    saveBanners(banners);
  };

  /* ---------- Рендер на главной ---------- */
  const renderBanners = () => {
    const active = getBanners().filter(b => b.active);
    if(!active.length) return '';

    return `
      <div style="margin-bottom:28px;display:grid;gap:12px">
        ${active.map(b => `
          <div class="promo-banner" style="background:${b.gradient}" onclick="Router.go('${Utils.esc(b.link)}')">
            <div style="font-size:42px">${b.icon}</div>
            <div style="flex:1;min-width:200px">
              <div style="font-size:20px;font-weight:800;margin-bottom:4px">${Utils.esc(b.title)}</div>
              <div style="font-size:14px;opacity:.9">${Utils.esc(b.text)}</div>
            </div>
            <button class="btn" style="background:rgba(255,255,255,.2);border:none;color:#fff">
              ${Utils.esc(b.cta)} →
            </button>
          </div>
        `).join('')}
      </div>
    `;
  };

  /* ---------- Админ: управление баннерами ---------- */
  const renderAdmin = () => {
    const banners = getBanners();
    const gradients = [
      {id: 1, label: 'Фиолетовый', value: 'linear-gradient(135deg,#7c5cff,#9b7bff)'},
      {id: 2, label: 'Бирюзовый',  value: 'linear-gradient(135deg,#4fd1c5,#38b2ac)'},
      {id: 3, label: 'Золотой',    value: 'linear-gradient(135deg,#ffb547,#f59e0b)'},
      {id: 4, label: 'Зелёный',    value: 'linear-gradient(135deg,#3ddc84,#22c55e)'},
      {id: 5, label: 'Розовый',    value: 'linear-gradient(135deg,#ec4899,#f472b6)'},
      {id: 6, label: 'Синий',      value: 'linear-gradient(135deg,#4a9eff,#2563eb)'},
    ];

    return `
      <div class="card" style="max-width:560px">
        <div class="card__title">+ Новый баннер</div>
        <div class="form-row"><label>Заголовок</label><input id="bnTitle" placeholder="Скидки на CS2"></div>
        <div class="form-row"><label>Текст</label><input id="bnText" placeholder="Скидки до 30% на все аккаунты"></div>
        <div class="form-row"><label>Кнопка</label><input id="bnCta" value="Перейти"></div>
        <div class="form-row"><label>Ссылка (страница)</label>
          <select id="bnLink">
            <option value="market">Маркет</option>
            <option value="top">Топы</option>
            <option value="live">Сейчас покупают</option>
            <option value="faq">FAQ</option>
          </select>
        </div>
        <div class="form-row"><label>Иконка</label><input id="bnIcon" value="🎁" maxlength="4"></div>
        <div class="form-row"><label>Цвет</label>
          <select id="bnGrad">
            ${gradients.map(g => `<option value="${g.value}">${g.label}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn--green btn--block" onclick="PromoBanners.create()">Создать баннер</button>
      </div>

      <div class="card">
        <div class="card__title">Существующие баннеры (${banners.length})</div>
        ${banners.length ? banners.map(b => `
          <div class="admin-row">
            <div style="width:60px;height:36px;border-radius:8px;background:${b.gradient};flex-shrink:0"></div>
            <div class="admin-row__main">
              <div style="font-weight:600">${b.icon} ${Utils.esc(b.title)}</div>
              <div class="muted" style="font-size:12px">${Utils.esc(b.text)} · ${b.active ? '✅ активен' : '⏸ отключён'}</div>
            </div>
            <div class="admin-row__actions">
              <button class="btn btn--sm" onclick="PromoBanners.toggle('${b.id}')">${b.active ? 'Выкл' : 'Вкл'}</button>
              <button class="btn btn--red btn--sm" onclick="PromoBanners.remove('${b.id}')">Удалить</button>
            </div>
          </div>
        `).join('') : '<div class="empty">Нет баннеров</div>'}
      </div>
    `;
  };

  const create = () => {
    addBanner({
      title: document.getElementById('bnTitle').value.trim(),
      text: document.getElementById('bnText').value.trim(),
      cta: document.getElementById('bnCta').value.trim(),
      link: document.getElementById('bnLink').value,
      gradient: document.getElementById('bnGrad').value,
      icon: document.getElementById('bnIcon').value.trim() || '🎁',
    });
    toast('Баннер создан', 'success');
    AdminPanel.setTab('banners');
  };

  const toggle = (id) => {
    toggleBanner(id);
    AdminPanel.setTab('banners');
  };

  const remove = (id) => {
    Utils.confirmModal('Удалить баннер?', '', () => {
      removeBanner(id);
      toast('Удалён', 'success');
      AdminPanel.setTab('banners');
    }, {danger:true, confirmText:'Удалить'});
  };

  return { getBanners, renderBanners, renderAdmin, create, toggle, remove };

})();