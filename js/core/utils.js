/* ============================================================
   NERXPAY — Утилиты (Защищенная версия)
   ============================================================ */

const Utils = (() => {

  /* ---------- Форматирование ---------- */
  const formatMoney = (n) => {
    if(n === null || n === undefined || isNaN(n)) return '0';
    return Number(n).toLocaleString('ru-RU');
  };

  const formatPrice = (n) => formatMoney(n) + ' ₽';

  const formatDate = (ts, withTime = true) => {
    if(!ts) return '—';
    const d = new Date(ts);
    const date = d.toLocaleDateString('ru-RU');
    if(!withTime) return date;
    const time = d.toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'});
    return `${date} ${time}`;
  };

  const timeAgo = (ts) => {
    if(!ts) return '—';
    const diff = Math.floor((Date.now() - ts) / 1000);
    if(diff < 60) return 'только что';
    if(diff < 3600) return Math.floor(diff/60) + ' мин назад';
    if(diff < 86400) return Math.floor(diff/3600) + ' ч назад';
    if(diff < 2592000) return Math.floor(diff/86400) + ' дн назад';
    return formatDate(ts, false);
  };

  /* ---------- Безопасность (XSS Защита) ---------- */
  const esc = (str) => {
    if(str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/javascript:/gi, 'blocked:')
      .replace(/data:/gi, 'blocked:')
      .replace(/on\w+=/gi, 'blocked=');
  };

  const sanitizeUser = (user) => {
    if(!user) return null;
    return {
      id: user.id,
      login: esc(user.login),
      role: user.role,
      verified: !!user.verified,
      banned: !!user.banned,
      rating: user.rating,
      dealsCount: user.dealsCount
    };
  };

  /* ---------- Генерация безопасных ID ---------- */
  const uid = (prefix = '') => {
    // Используем crypto для генерации криптостойкого ID
    const array = new Uint32Array(4);
    window.crypto.getRandomValues(array);
    const rand = array.join('-');
    return prefix + rand.replace(/-/g, '').substring(0, 12);
  };

  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- Защита от спама (Rate Limit) ---------- */
  const limiter = {};
  const rateLimit = (action, ms = 1000) => {
    const now = Date.now();
    if(limiter[action] && now - limiter[action] < ms) {
      return false; // Слишком часто
    }
    limiter[action] = now;
    return true;
  };

  /* ---------- Debounce / Throttle ---------- */
  const debounce = (fn, delay = 300) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  };

  const throttle = (fn, limit = 200) => {
    let waiting = false;
    return (...args) => {
      if(waiting) return;
      fn(...args);
      waiting = true;
      setTimeout(() => waiting = false, limit);
    };
  };

  /* ---------- Безопасный LocalStorage ---------- */
  const storage = {
    get(key, fallback = null){
      try {
        const raw = localStorage.getItem(key);
        if(!raw) return fallback;
        const parsed = JSON.parse(raw);
        // Проверка на прототипное загрязнение
        if (parsed && typeof parsed === 'object') {
           if (parsed.__proto__) delete parsed.__proto__;
           if (parsed.constructor) delete parsed.constructor;
        }
        return parsed;
      } catch(e) {
        console.warn('Битые данные в хранилище, сброс ключа:', key);
        localStorage.removeItem(key);
        return fallback;
      }
    },
    set(key, value){
      try { 
        localStorage.setItem(key, JSON.stringify(value)); 
        return true; 
      } catch(e){ 
        return false; 
      }
    },
    remove(key){
      try { localStorage.removeItem(key); return true; }
      catch(e){ return false; }
    }
  };

  /* ---------- Toast / Модалки (Защищенные) ---------- */
  const toast = (msg, type = 'default') => {
    let el = document.getElementById('toast');
    if(!el){
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.className = 'toast show';
    el.style.borderColor = type === 'error' ? 'var(--red)' : type === 'success' ? 'var(--green)' : 'var(--accent)';
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2800);
  };

  const openModal = (html, opts = {}) => {
    const modal = document.getElementById('modal');
    const content = document.getElementById('modalContent');
    if(!modal || !content) return;
    content.innerHTML = html;
    modal.classList.add('open');
    if(opts.onMount) setTimeout(() => opts.onMount(content), 10);
  };

  const closeModal = () => {
    const modal = document.getElementById('modal');
    if(modal) modal.classList.remove('open');
  };

  const confirmModal = (title, message, onConfirm, opts = {}) => {
    openModal(`
      <h3 style="margin-bottom:12px">${esc(title)}</h3>
      <p class="muted" style="margin-bottom:20px">${esc(message)}</p>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn ${opts.danger ? 'btn--red' : 'btn--primary'}" id="confirmBtn">
          ${esc(opts.confirmText || 'Подтвердить')}
        </button>
      </div>
    `, {
      onMount: (content) => {
        content.querySelector('#confirmBtn').onclick = () => {
          closeModal();
          onConfirm();
        };
      }
    });
  };

  const promptModal = (title, placeholder, onConfirm, defaultValue = '') => {
    openModal(`
      <h3 style="margin-bottom:16px">${esc(title)}</h3>
      <input id="promptInput" class="form-row" style="width:100%;padding:11px 14px;background:var(--bg-3);border:1px solid var(--border);border-radius:10px;color:var(--text);margin-bottom:16px" placeholder="${esc(placeholder)}" value="${esc(defaultValue)}">
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn" onclick="Utils.closeModal()">Отмена</button>
        <button class="btn btn--primary" id="promptOk">ОК</button>
      </div>
    `, {
      onMount: (content) => {
        const input = content.querySelector('#promptInput');
        const ok = content.querySelector('#promptOk');
        input.focus();
        ok.onclick = () => {
          const val = input.value.trim();
          if(val){ closeModal(); onConfirm(val); }
        };
        input.onkeydown = (e) => { if(e.key === 'Enter') ok.click(); };
      }
    });
  };

  /* ---------- Прочее ---------- */
  const scrollTop = () => window.scrollTo({top:0, behavior:'smooth'});
  const copyToClipboard = async (text) => {
    try { await navigator.clipboard.writeText(text); toast('Скопировано', 'success'); } 
    catch(e){ toast('Не удалось скопировать', 'error'); }
  };
  const qs = (key) => new URLSearchParams(window.location.search).get(key);
  const buildQuery = (obj) => {
    const p = new URLSearchParams();
    Object.entries(obj).forEach(([k, v]) => { if(v !== undefined && v !== null && v !== '') p.set(k, v); });
    return p.toString();
  };
  const avatarLetter = (login) => login ? login.charAt(0).toUpperCase() : '?';
  const stars = (rating, max = 5) => '⭐'.repeat(Math.round(rating)) + '☆'.repeat(max - Math.round(rating));
  const pluralize = (n, one, few, many) => {
    const mod10 = n % 10, mod100 = n % 100;
    if(mod10 === 1 && mod100 !== 11) return one;
    if(mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  };

  return {
    formatMoney, formatPrice, formatDate, timeAgo,
    esc, sanitizeUser, uid, randomInt, pick, rateLimit,
    debounce, throttle, storage,
    toast, openModal, closeModal, confirmModal, promptModal,
    scrollTop, copyToClipboard, qs, buildQuery, avatarLetter, stars, pluralize
  };

})();

/* Безопасные глобальные переменные */
window.Utils = Utils;
window.closeModal = Utils.closeModal;
window.openModal = Utils.openModal;
window.toast = Utils.toast;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];