/* ============================================================
   NERXPAY — Управление играми (с картинками по ссылке)
   ============================================================ */

const AdminGames = (() => {

  const render = (c) => {
    const allGames = State.getGames();
    const customGames = allGames.filter(g => !GAMES.some(x => x.id === g.id));

    c.innerHTML = `
      <div class="card" style="max-width:520px">
        <div class="card__title">+ Добавить игру</div>
        <div class="form-row">
          <label>Название</label>
          <input id="gName" placeholder="Например: Palworld">
        </div>
        <div class="form-row">
          <label>Ссылка на картинку (URL)</label>
          <input id="gImg" placeholder="https://example.com/image.png">
        </div>
        <div class="form-row">
          <label>Категория</label>
          <select id="gCat">
            ${CATEGORIES.filter(x => x.id !== 'all').map(x => `<option value="${x.id}">${x.icon} ${x.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <label>Популярность (0-100)</label>
          <input id="gPop" type="number" min="0" max="100" value="50">
        </div>
        <button class="btn btn--green btn--block" onclick="AdminGames.addGame()">Добавить</button>
      </div>

      <div class="card">
        <div class="card__title">📊 Статистика игр</div>
        <div class="muted" style="margin-bottom:12px">
          Всего: <b style="color:var(--text)">${allGames.length}</b> · Стандартных: ${GAMES.length} · Добавлено админом: ${customGames.length}
        </div>

        <input class="filter-input" id="gameSearch" placeholder="Поиск игры..." oninput="AdminGames.filterGames(this.value)" style="margin-bottom:12px;width:100%;padding:10px 14px">

        <div id="gamesList">
          ${renderGamesList(allGames)}
        </div>
      </div>
    `;
  };

  const renderGamesList = (games) => {
    return games.map(g => {
      const isCustom = !GAMES.some(x => x.id === g.id);
      const productCount = State.products.filter(p => p.gameId === g.id).length;
      
      // Безопасное получение картинки
      let imgUrl = g.img;
      if (!imgUrl && g.appid) {
        imgUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`;
      }

      return `
        <div class="admin-row game-row" data-name="${Utils.esc(g.name.toLowerCase())}">
          
          <!-- КАРТИНКА ИЛИ БУКВА -->
          <div style="width:32px; height:32px; border-radius:8px; overflow:hidden; flex-shrink:0; background:var(--bg-3); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:var(--accent-2);">
            ${imgUrl 
              ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.parentNode.innerText='${g.name ? g.name.substring(0,2).toUpperCase() : '🎮'}'; ">`
              : (g.name ? g.name.substring(0,2).toUpperCase() : '🎮')
            }
          </div>

          <div class="admin-row__main">
            <div style="font-weight:600">${Utils.esc(g.name)}
              ${isCustom ? '<span class="badge badge--accent" style="margin-left:6px;font-size:10px">CUSTOM</span>' : ''}
            </div>
            <div class="muted" style="font-size:12px">
              ${CATEGORIES_MAP[g.cat]?.name || g.cat} · ${productCount} товаров · Поп. ${g.popularity || 0}
            </div>
          </div>
          <div class="admin-row__actions">
            <button class="btn btn--sm" onclick="Router.go('game',{id:'${g.id}'})">Открыть</button>
            ${isCustom ? `<button class="btn btn--red btn--sm" onclick="AdminGames.removeGame('${g.id}')">Удалить</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  };

  const filterGames = (q) => {
    q = q.toLowerCase().trim();
    document.querySelectorAll('.game-row').forEach(row => {
      row.style.display = row.dataset.name.includes(q) ? '' : 'none';
    });
  };

  const addGame = () => {
    const name = document.getElementById('gName').value.trim();
    const img = document.getElementById('gImg').value.trim(); // Берем ссылку
    const cat = document.getElementById('gCat').value;
    const popularity = parseInt(document.getElementById('gPop').value) || 50;

    if(!name || name.length < 2){ toast('Введите название', 'error'); return; }
    if(State.getGames().some(g => g.name.toLowerCase() === name.toLowerCase())){ toast('Игра уже существует', 'error'); return; }

    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Date.now().toString(36).slice(-4);

    // Сохраняем ссылку в поле img, а в icon пишем первую букву
    State.addGame({id, name, img: img, icon: name.charAt(0).toUpperCase(), cat, popularity});
    toast('Игра добавлена', 'success');
    render(document.getElementById('adminContent'));
  };

  const removeGame = (id) => {
    Utils.confirmModal('Удалить игру?', 'Товары этой игры останутся, но перестанут отображаться.', () => {
      State.removeGame(id);
      toast('Игра удалена', 'success');
      render(document.getElementById('adminContent'));
    }, {danger:true, confirmText:'Удалить'});
  };

  return { render, addGame, removeGame, filterGames };

})();