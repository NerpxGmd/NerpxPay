/* ============================================================
   NERXPAY — Выкладка товара (сжатие фото + красивый дизайн)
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
          
          <!-- 1. ИГРА -->
          <div style="margin-bottom:28px;">
            <div style="font-size:16px; font-weight:700; margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <span style="background:var(--accent-soft); color:var(--accent-2); width:24px; height:24px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-size:12px;">1</span>
              Выберите игру
            </div>
            <select id="nGame" class="form-row" style="width:100%; padding:14px; font-size:15px; background:var(--bg-3); border:1px solid var(--border); border-radius:12px; color:var(--text);">
              ${games.map(g => `<option value="${g.id}" ${g.id === preselectedGame ? 'selected' : ''}>${Utils.esc(g.name)}</option>`).join('')}
            </select>
          </div>

          <!-- 2. ТИП -->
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

          <!-- 3. ИНФОРМАЦИЯ -->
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
            
            <!-- КРАСИВАЯ ЗАГРУЗКА СКРИНШОТОВ -->
            <div class="form-row" style="margin-bottom:16px;">
              <label style="font-size:14px; font-weight:600; color:var(--text); margin-bottom:8px; display:block;">Скриншоты (до 5 шт, до 4 МБ каждый)</label>
              
              <input type="file" id="nImages" accept="image/*" multiple onchange="AddProduct.handleImages(this)" style="display:none;">
              
              <div onclick="document.getElementById('nImages').click()" style="border: 2px dashed var(--border); border-radius: 12px; padding: 24px; text-align: center; cursor: pointer; transition: all 0.2s; background: var(--bg-3);" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div style="font-size:32px; margin-bottom:8px;">📸</div>
                <div style="font-weight:600; color:var(--text); margin-bottom:4px;">Нажмите, чтобы выбрать фото</div>
                <div class="muted" style="font-size:12px;">Мы автоматически сожмем их для быстрой загрузки</div>
              </div>
              
              <div id="imagePreview" style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;"></div>
            </div>
          </div>

          <!-- 4. АВТОВЫДАЧА -->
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
              <div style="font-size:12px; color:var(--text-3); margin-top:6px;">Доступные переменные: {login}, {password}, {email}, {key}, {orderId}</div>
            </div>
            
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
              <button type="button" class="btn btn--sm btn--ghost" onclick="AddProduct.fillTemplate('account')" style="border:1px solid var(--border);">Шаблон: Аккаунт</button>
              <button type="button" class="btn btn--sm btn--ghost" onclick="AddProduct.fillTemplate('item')" style="border:1px solid var(--border);">Шаблон: Предмет</button>
              <button type="button" class="btn btn--sm btn--ghost" onclick="AddProduct.fillTemplate('key')" style="border:1px solid var(--border);">Шаблон: Ключ</button>
            </div>
          </div>

          <button class="btn btn--green btn--block btn--lg" style="padding:16px; font-size:16px; border-radius:12px;" onclick="AddProduct.submit()">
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
  let uploadedImages = [];

  const setType = (t) => { 
    currentType = t; 
    document.querySelectorAll('.type-card').forEach(el => el.classList.remove('active'));
    const el = document.getElementById('type-' + t);
    if (el) el.classList.add('active');
  };

  const fillTemplate = (type) => {
    const list = AUTO_ISSUE_TEMPLATES[type];
    if(!list) return;
    document.getElementById('nTemplate').value = list[0];
    document.getElementById('nAutoIssue').checked = true;
  };

  // СЖАТИЕ И ОБРАБОТКА КАРТИНОК
  const handleImages = (input) => {
    const files = Array.from(input.files);
    const preview = document.getElementById('imagePreview');

    if (uploadedImages.length + files.length > 5) {
      toast('Можно прикрепить не более 5 картинок', 'error');
      return;
    }

    files.forEach(file => {
      // Лимит исходного файла 4 МБ
      if (file.size > 4 * 1024 * 1024) {
        toast(`Файл ${file.name} слишком большой (макс 4 МБ)`, 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Создаем canvas для сжатия
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Уменьшаем до max 800px по большей стороне
          const maxSize = 800;
          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Конвертируем в JPEG с качеством 0.7 (сильно сжимает без потери качества на глаз)
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          
          uploadedImages.push(compressedBase64);

          // Добавляем превью
          const div = document.createElement('div');
          div.style.cssText = 'width:80px; height:80px; border-radius:8px; overflow:hidden; border:1px solid var(--border); position:relative;';
          div.innerHTML = `
            <img src="${compressedBase64}" style="width:100%; height:100%; object-fit:cover;">
            <button onclick="this.parentNode.remove()" style="position:absolute; top:2px; right:2px; background:rgba(255,0,0,0.8); color:#fff; border:none; border-radius:50%; width:20px; height:20px; font-size:12px; cursor:pointer;">✕</button>
          `;
          preview.appendChild(div);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
    
    // Очищаем инпут, чтобы можно было выбрать те же файлы снова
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

    if(!title){ toast('Введите название', 'error'); return; }
    if(title.length < 4){ toast('Название слишком короткое', 'error'); return; }
    if(!desc){ toast('Введите описание', 'error'); return; }
    if(!price || price < 10){ toast('Цена минимум 10₽', 'error'); return; }
    if(autoIssue && !template){ toast('Заполните шаблон автовыдачи', 'error'); return; }

    const product = {
      id: Utils.uid('p_'),
      gameId: currentGame,
      title,
      desc,
      price,
      type: currentType,
      seller: State.user.login,
      status: 'pending',
      autoIssue,
      template: autoIssue ? template : '',
      createdAt: Date.now(),
      views: 0,
      images: uploadedImages // Сохраненные сжатые картинки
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

  return { setType, fillTemplate, handleImages, submit };

})();