/* ============================================================
   NERXPAY — Глобальное состояние (Локальная сессия)
   ============================================================ */

const State = (() => {

  const data = {
    user: null, users: [], products: [], orders: [], reviews: [],
    chats: {}, favorites: {}, notifications: {}, promos: [], games: [], transactions: [],
    filters: { cat: 'all', type: 'all', minPrice: '', maxPrice: '', sort: 'new', query: '', onlyOnline: false, onlyAuto: false },
    cart: [], lastPage: 'home', lastParams: {},
  };

  const load = async () => {
    try {
      const d = await DB.load();
      data.users         = Array.isArray(d.users) ? d.users : [];
      data.products      = Array.isArray(d.products) ? d.products : [];
      data.orders        = Array.isArray(d.orders) ? d.orders : [];
      data.reviews       = Array.isArray(d.reviews) ? d.reviews : [];
      data.chats         = typeof d.chats === 'object' ? d.chats : {};
      data.favorites     = typeof d.favorites === 'object' ? d.favorites : {};
      data.profileRequests = Array.isArray(d.profileRequests) ? d.profileRequests : [];
      data.notifications = typeof d.notifications === 'object' ? d.notifications : {};
      data.promos        = Array.isArray(d.promos) ? d.promos : [];
      data.games         = Array.isArray(d.games) ? d.games : [];
      data.transactions  = Array.isArray(d.transactions) ? d.transactions : [];

      // ВАЖНО: Сессия теперь берется ТОЛЬКО из localStorage (у каждого своя)
      const savedSession = localStorage.getItem('nerxpay_session');
      if (savedSession) {
        const session = JSON.parse(savedSession);
        // Находим пользователя в свежих данных из облака
        data.user = data.users.find(u => u.id === session.id) || null;
      } else {
        data.user = null;
      }
    } catch(e) {
      console.error('Ошибка загрузки состояния:', e);
    }
  };

  const save = () => {
    // Сохраняем данные в облако (БЕЗ сессии!)
    DB.saveAll({
      profileRequests: data.profileRequests,
      users: data.users, products: data.products, orders: data.orders, reviews: data.reviews,
      chats: data.chats, favorites: data.favorites, notifications: data.notifications,
      promos: data.promos, games: data.games,
      transactions: data.transactions,
    });
  };

  /* ... остальные методы остаются как были ... */
  const findUser = (loginOrId) => data.users.find(u => u.login === loginOrId || u.id === loginOrId);
  const getUser = (login) => data.users.find(u => u.login === login);
  
  const updateUser = (id, patch) => {
    const u = data.users.find(x => x.id === id);
    if(!u) return null;
    delete patch.id; delete patch.role;
    Object.assign(u, patch);
    if(data.user && data.user.id === id) data.user = u;
    save();
    return u;
  };

  const getProduct = (id) => data.products.find(p => p.id === id);
  const addProduct = (p) => { data.products.unshift(p); save(); return p; };
  const updateProduct = (id, patch) => {
    const p = getProduct(id);
    if(!p) return null;
    Object.assign(p, patch);
    save();
    return p;
  };
  const removeProduct = (id) => { data.products = data.products.filter(p => p.id !== id); save(); };
  const productsByGame = (gameId) => data.products.filter(p => p.gameId === gameId && p.status === 'approved');
  const productsBySeller = (seller) => data.products.filter(p => p.seller === seller);
  const pendingProducts = () => data.products.filter(p => p.status === 'pending');

  const getUserOrders = (userId) => data.orders.filter(o => o.buyerId === userId || o.buyer === userId);
  const getSellerOrders = (sellerLogin) => data.orders.filter(o => o.seller === sellerLogin);
  const addOrder = (o) => { data.orders.unshift(o); save(); return o; };
  const getOrder = (id) => data.orders.find(o => o.id === id);
  const updateOrder = (id, patch) => {
    const o = getOrder(id);
    if(!o) return null;
    Object.assign(o, patch);
    save();
    return o;
  };

  const getReviews = (seller) => data.reviews.filter(r => r.seller === seller);
  const avgRating = (seller) => {
    const r = getReviews(seller);
    if(!r.length) return 0;
    return +(r.reduce((s, x) => s + x.rating, 0) / r.length).toFixed(1);
  };
  const addReview = (review) => { data.reviews.unshift(review); save(); return review; };

  const getFavorites = () => (data.user ? data.favorites[data.user.id] || [] : []);
  const isFavorite = (pid) => getFavorites().includes(pid);
  const toggleFavorite = (pid) => {
    if(!data.user) return false;
    const favs = data.favorites[data.user.id] || [];
    const i = favs.indexOf(pid);
    if(i >= 0) favs.splice(i, 1); else favs.push(pid);
    data.favorites[data.user.id] = favs;
    save();
    return i < 0;
  };

  const getUserNotifications = () => (data.user ? data.notifications[data.user.id] || [] : []);
  const addNotification = (userId, notif) => {
    if(!data.notifications[userId]) data.notifications[userId] = [];
    data.notifications[userId].unshift({
      id: Utils.uid('n_'), date: Date.now(), read: false, ...notif,
    });
    save();
  };
  const markNotifRead = (userId, notifId) => {
    const list = data.notifications[userId] || [];
    const n = list.find(x => x.id === notifId);
    if(n) n.read = true;
    save();
  };
  const unreadCount = () => getUserNotifications().filter(n => !n.read).length;

  const addTransaction = (tx) => {
    data.transactions.unshift({ id: Utils.uid('tx_'), date: Date.now(), ...tx });
    save();
  };
  const getUserTransactions = (userId) => data.transactions.filter(t => t.userId === userId);

  const getGames = () => [...GAMES, ...data.games];
  const getGame = (id) => GAMES_MAP[id] || data.games.find(g => g.id === id);
  const addGame = (g) => { data.games.push(g); save(); return g; };
  const removeGame = (id) => { data.games = data.games.filter(g => g.id !== id); save(); };

  const getPromos = () => data.promos;
  const getPromo = (code) => data.promos.find(p => p.code === code.toUpperCase());
  const addPromo = (p) => { data.promos.push(p); save(); };
  const removePromo = (code) => { data.promos = data.promos.filter(p => p.code !== code); save(); };

  const resetFilters = () => {
    data.filters = { cat: 'all', type: 'all', minPrice: '', maxPrice: '', sort: 'new', query: '', onlyOnline: false, onlyAuto: false };
  };

  // Вход: сохраняем сессию ТОЛЬКО в localStorage этого браузера
  const loginUser = (u) => {
    data.user = u;
    localStorage.setItem('nerxpay_session', JSON.stringify({ id: u.id }));
    save();
  };

  // Выход: удаляем сессию из localStorage
  const logout = () => {
    data.user = null;
    localStorage.removeItem('nerxpay_session');
    save();
  };

  const publicAPI = {
    get user(){ return data.user; },
    get users(){ return data.users; },
    get products(){ return data.products; },
    get orders(){ return data.orders; },
    get reviews(){ return data.reviews; },
    get profileRequests(){ return data.profileRequests; },
    get chats(){ return data.chats; },
    get games(){ return getGames(); }, 
    get filters(){ return data.filters; },
    get transactions(){ return data.transactions; },
    
    loginUser, logout,

    load, save,
    findUser, getUser, updateUser,
    getProduct, addProduct, updateProduct, removeProduct,
    productsByGame, productsBySeller, pendingProducts,
    getUserOrders, getSellerOrders, addOrder, getOrder, updateOrder,
    getReviews, avgRating, addReview,
    getFavorites, isFavorite, toggleFavorite,
    getUserNotifications, addNotification, markNotifRead, unreadCount,
    addTransaction, getUserTransactions,
    getGames, getGame, addGame, removeGame,
    getPromos, getPromo, addPromo, removePromo,
    resetFilters,
  };

  return Object.freeze(publicAPI);

})();