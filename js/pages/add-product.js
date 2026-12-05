/* ============================================================
   NERXPAY — Выкладка товара (с аукционом, выкупом и временем)
   ============================================================ */

Router.register('add', {
  title: 'Выложить товар',
  render: (app, params) => {
    if(!State.user){ Router.go('auth'); return; }

    const preselectedGame = params.gameId || 'cs2';
    const games = State.getGames();

    app.innerHTML = `
      <button class="btn btn--sm btn--ghost" onclick="Router.go('home')" style="margin-bottom:20px;">← Назад</button>
      
      <div style="max-width:760px; margin:0 auto;">
        <h1 style="margin:0 0 8px; font-size:28px;">Выложить товар</h1>
        <p class="muted" style="margin-bottom:32px;">Товар появится на маркете после проверки модератором.</p>

        <div class="card" style="padding:28px;">
          
          <div style="margin-bottom:28px;">
            <div style="font-size:16px; font-weight:700; margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <span style="background:var(--accent-soft); color:var(--accent-2); width:24px; height:24px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-size:12px;">1</span>
              Выберите игру
            </div>
            <select id="nGame" class="form-row" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
              ${games.map(g => `<option value="${g.id}" ${g.id === preselectedGame ? 'selected' : ''}>${Utils.esc(g.name)}</option>`).join('')}
            </select>
          </div>

          <div style="margin-bottom:28px;">
            <div style="font-size:16px; font-weight:700; margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <span style="background:var(--accent-soft); color:var(--accent-2); width:24px; height:24px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-size:12px;">2</span>
              Что вы продаете?
            </div>
            <div class="type-grid" id="typeSelector">
              ${PRODUCT_TYPES.map(t => `
                <label class="type-card ${t.id === 'account' ? 'active' : ''}" id="type-${t.id}">
                  <input type="radio" name="type" value="${t.id}" onchange="AddProduct.setType('${t.id}')" ${t.id === 'account' ? 'checked' : ''} style="display:none;">
                  <div style="font-size:24px; margin-bottom:6px;">${t.icon}</div>
                  <div style="font-size:13px; font-weight:600;">${t.name}</div>
                </label>
              `).join('')}
            </div>
          </div>

          <div style="margin-bottom:28px;">
            <div style="font-size:16px; font-weight:700; margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <span style="background:var(--accent-soft); color:var(--accent-2); width:24px; height:24px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-size:12px;">3</span>
              Информация о товаре
            </div>
            
            <div class="form-row" style="margin-bottom:16px;">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Название <span style="color:var(--red)">*</span></label>
              <input id="nTitle" placeholder="Например: Prime аккаунт с инвентарём" maxlength="80" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
            </div>

            <div class="form-row" style="margin-bottom:16px;">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Описание <span style="color:var(--red)">*</span></label>
              <textarea id="nDesc" rows="5" placeholder="Опишите товар: что входит, ограничения, способы выдачи..." style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); resize:vertical;"></textarea>
            </div>

            <div class="form-row" style="margin-bottom:16px;">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Цена (₽) <span style="color:var(--red)">*</span></label>
              <input id="nPrice" type="number" min="1" placeholder="500" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
            </div>

            <div class="form-row" style="margin-bottom:16px;" id="stockRow">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Количество в наличии</label>
              <input id="nStock" type="number" min="1" value="1" placeholder="1" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
            </div>
            
            <div class="form-row" style="margin-bottom:16px;">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Скриншоты (до 5 шт, до 4 МБ каждый)</label>
              <input type="file" id="nImages" accept="image/*" multiple onchange="AddProduct.handleImages(this)" style="display:none;">
              <div onclick="document.getElementById('nImages').click()" style="border: 2px dashed var(--border); border-radius: 12px; padding: 24px; text-align: center; cursor: pointer; transition: all 0.2s; background: var(--bg-3);" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div style="font-size:32px; margin-bottom:8px;">📸</div>
                <div style="font-weight:600; color:var(--text); margin-bottom:4px;">Нажмите, чтобы выбрать фото</div>
                <div class="muted" style="font-size:12px;">Фото загрузятся в облако</div>
              </div>
              <div id="imagePreview" style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;"></div>
            </div>
          </div>

          <!-- АУКЦИОН -->
          ${State.user && State.user.verified ? `
            <div style="margin-bottom:28px; padding:16px; background:var(--bg-3); border-radius:12px; border:1px solid var(--accent);">
              <label style="display:flex; align-items:center; gap:10px; cursor:pointer;">
                <input type="checkbox" id="nAuction" onchange="AddProduct.toggleAuction(this.checked)" style="width:18px; height:18px; accent-color:var(--accent);">
                <span style="font-size:14px; font-weight:600;">🔨 Выставить на аукцион</span>
              </label>
              <p class="muted" style="font-size:12px; margin-top:8px; margin-left:28px;">Покупатели смогут делать ставки. Товар уйдет тому, кто предложит больше.</p>
              
              <div id="auctionSettings" style="display:none; margin-top:16px; padding-top:16px; border-top:1px solid var(--border);">
                <div class="form-row" style="margin-bottom:16px;">
                  <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Цена мгновенного выкупа (₽)</label>
                  <input id="nBuyout" type="number" min="1" placeholder="Например: 5000" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
                  <p class="muted" style="font-size:12px; margin-top:6px;">Если кто-то заплатит эту сумму, аукцион завершится досрочно.</p>
                </div>
                <div class="form-row">
                  <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Длительность аукциона (часов)</label>
                  <input id="nAuctionTime" type="number" min="3" max="24" value="6" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
                  <p class="muted" style="font-size:12px; margin-top:6px;">От 3 до 24 часов.</p>
                </div>
              </div>
            </div>
          ` : ''}

          <div style="margin-bottom:28px; padding-top:24px; border-top:1px solid var(--border);">
            <div style="font-size:16px; font-weight:700; margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <span style="background:var(--accent-soft); color:var(--accent-2); width:24px; height:24px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-size:12px;">4</span>
              Автовыдача <span style="font-size:13px; font-weight:400; color:var(--text-3); margin-left:4px;">(опционально)</span>
            </div>
            
            <label style="display:flex; align-items:center; gap:10px; padding:14px; background:var(--bg-3); border-radius:12px; cursor:pointer; margin-bottom:16px; border:1px solid var(--border);">
              <input type="checkbox" id="nAutoIssue" style="width:18px; height:18px; accent-color:var(--accent);">
              <span style="font-size:14px;">Включить автовыдачу — покупатель мгновенно получит шаблон после оплаты</span>
            </label>

            <div class="form-row">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Шаблон сообщения</label>
              <textarea id="nTemplate" rows="5" placeholder="Спасибо за покупку!&#10;&#10;Логин: {login}&#10;Пароль: {password}" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text); resize:vertical;"></textarea>
            </div>
          </div>

          <button class="btn btn--green btn--block btn--lg" id="submitBtn" style="padding:16px; font-size:16px; border-radius:12px;" onclick="AddProduct.submit()">
            Отправить на модерацию
          </button>
        </div>
      </div>
    `;

    setTimeout(() => document.getElementById('nTitle')?.focus(), 10);
  }
});

const AddProduct = (() => {

  let currentGame = 'cs2';
  let currentType = 'account';
  let uploadedImageUrls = [];

  const setType = (t) => { 
    currentType = t; 
    document.querySelectorAll('.type-card').forEach(el => el.classList.remove('active'));
    const el = document.getElementById('type-' + t);
    if (el) el.classList.add('active');
    
    const stockRow = document.getElementById('stockRow');
    if (stockRow) {
      stockRow.style.display = (t === 'account' || t === 'item') ? 'block' : 'none';
    }
  };

  const toggleAuction = (isChecked) => {
    const settings = document.getElementById('auctionSettings');
    if (settings) {
      settings.style.display = isChecked ? 'block' : 'none';
    }
  };

  const handleImages = async (input) => {
    const files = Array.from(input.files);
    const preview = document.getElementById('imagePreview');
    const submitBtn = document.getElementById('submitBtn');

    if (uploadedImageUrls.length + files.length > 5) {
      toast('Можно прикрепить не более 5 картинок', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Загрузка фото...';

    for (const file of files) {
      if (file.size > 4 * 1024 * 1024) {
        toast(`Файл ${file.name} слишком большой (макс 4 МБ)`, 'error');
        continue;
      }

      const div = document.createElement('div');
      div.style.cssText = 'width:80px; height:80px; border-radius:8px; overflow:hidden; border:1px solid var(--border); position:relative; opacity:0.5;';
      div.innerHTML = `<img src="${URL.createObjectURL(file)}" style="width:100%; height:100%; object-fit:cover;"><div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.5); color:#fff; font-size:10px;">Загрузка...</div>`;
      preview.appendChild(div);

      try {
        const url = await CloudStorage.uploadFile(file);
        uploadedImageUrls.push(url);
        div.style.opacity = '1';
        div.innerHTML = `<img src="${url}" style="width:100%; height:100%; object-fit:cover;"><button onclick="this.parentNode.remove()" style="position:absolute; top:2px; right:2px; background:rgba(255,0,0,0.8); color:#fff; border:none; border-radius:50%; width:20px; height:20px; font-size:12px; cursor:pointer;">✕</button>`;
      } catch (e) {
        div.innerHTML = `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:var(--red); color:#fff; font-size:10px;">Ошибка</div>`;
      }
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Отправить на модерацию';
    input.value = '';
  };

  const submit = () => {
    if(!State.user) return;

    currentGame = document.getElementById('nGame').value;
    const title = document.getElementById('nTitle').value.trim();
    const desc = document.getElementById('nDesc').value.trim();
    const price = parseInt(document.getElementById('nPrice').value);
    const autoIssue = document.getElementById('nAutoIssue').checked;
    const template = document.getElementById('nTemplate').value.trim();
    const isAuction = document.getElementById('nAuction') ? document.getElementById('nAuction').checked : false;
    
    let buyout = 0;
    let auctionHours = 0;

    if (isAuction) {
      buyout = document.getElementById('nBuyout') ? parseInt(document.getElementById('nBuyout').value) : 0;
      auctionHours = document.getElementById('nAuctionTime') ? parseInt(document.getElementById('nAuctionTime').value) : 3;
      
      if (auctionHours < 3) auctionHours = 3;
      if (auctionHours > 24) auctionHours = 24;
      
      if (buyout && buyout <= price) { toast('Цена выкупа должна быть выше стартовой', 'error'); return; }
    }

    let stock = 999999;
    if (currentType === 'account' || currentType === 'item') {
      stock = parseInt(document.getElementById('nStock').value) || 1;
    }

    if(!title){ toast('Введите название', 'error'); return; }
    if(!desc){ toast('Введите описание', 'error'); return; }
    if(!price || price < 10){ toast('Цена минимум 10₽', 'error'); return; }

    const product = {
      id: Utils.uid('p_'),
      gameId: currentGame,
      title,
      desc,
      price,
      stock: stock,
      type: currentType,
      seller: State.user.login,
      status: 'pending',
      autoIssue,
      template: autoIssue ? template : '',
      createdAt: Date.now(),
      views: 0,
      images: uploadedImageUrls,
      isAuction: isAuction,
      buyout: buyout,
      auctionEnds: isAuction ? Date.now() + (auctionHours * 3600000) : null
    };

    State.addProduct(product);

    State.users.filter(u => u.role === 'admin').forEach(admin => {
      Notifications.push(admin.id, {
        type: 'warning',
        title: 'Новый товар на модерации',
        text: `«${title}» от ${State.user.login} — ${Utils.formatPrice(price)}`,
      });
    });

    toast('Товар отправлен на модерацию', 'success');
    Router.go('game', {id: currentGame});
  };

  return { setType, toggleAuction, handleImages, submit };

})();