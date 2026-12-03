/* ============================================================
   NERXPAY — Слой данных (Облачный Firestore)
   ============================================================ */

const DB = (() => {

  const hashPass = (pass) => {
    let hash = 0;
    for (let i = 0; i < pass.length; i++) {
      const char = pass.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'h_' + Math.abs(hash);
  };

  // Загрузка (асинхронная)
  const load = async () => {
    return await CloudDB.read();
  };

  // Сохранение (асинхронное)
  const saveAll = async (data) => {
    return await CloudDB.write(data);
  };

  // Остальные save-функции (для совместимости)
  const saveUsers = (v) => CloudDB.updateTable('users', v);
  const saveProducts = (v) => CloudDB.updateTable('products', v);
  const saveOrders = (v) => CloudDB.updateTable('orders', v);
  const saveReviews = (v) => CloudDB.updateTable('reviews', v);
  const saveChats = (v) => CloudDB.updateTable('chats', v);
  const saveFavorites = (v) => CloudDB.updateTable('favorites', v);
  const saveNotifications = (v) => CloudDB.updateTable('notifications', v);
  const savePromos = (v) => CloudDB.updateTable('promos', v);
  const saveGames = (v) => CloudDB.updateTable('games', v);
  const saveSession = (v) => CloudDB.updateTable('session', v);
  const saveTransactions = (v) => CloudDB.updateTable('transactions', v);

  const seedAdmin = async () => {
    const db = await load();
    if (db.users && db.users.some(u => u.role === 'admin')) return;

    if (!db.users) db.users = [];
    db.users.push({
      id: 'admin', login: 'admin', email: 'admin@nerpxpay.local',
      pass: hashPass('admin123'), role: 'admin', balance: 999999,
      createdAt: Date.now(), banned: false, rating: 5, dealsCount: 0, verified: true
    });
    await saveAll(db);
  };

  const seedDemoUsers = async () => {
    const db = await load();
    if (db.users && db.users.length > 1) return;
    if (!db.users) db.users = [];

    const demoSellers = ['ProGamer','SkinLord','AnimeStore','DotaTrade','ValoKing'];
    demoSellers.forEach((login, i) => {
      if(db.users.some(u => u.login === login)) return;
      db.users.push({
        id: 'seller_' + i, login, email: login.toLowerCase() + '@nerpxpay.local',
        pass: hashPass('123456'), role: 'user', balance: Utils.randomInt(0, 20000),
        createdAt: Date.now() - Utils.randomInt(1, 90) * 86400000,
        banned: false, rating: (4 + Math.random()).toFixed(1), dealsCount: Utils.randomInt(5, 500),
        verified: Math.random() > 0.5,
      });
    });
    await saveAll(db);
  };

  const seedProducts = async () => {
    const db = await load();
    if (db.products && db.products.length > 0) return;
    db.products = DEMO_PRODUCTS;
    await saveAll(db);
  };

  const init = async () => {
    try {
      await seedAdmin();
      await seedDemoUsers();
      await seedProducts();
    } catch(e) {
      console.error('Ошибка инициализации БД:', e);
      Utils.toast('Ошибка подключения к базе данных', 'error');
    }
  };

  const resetAll = async () => {
    const empty = {
      users: [], products: [], orders: [], reviews: [], chats: {},
      favorites: {}, notifications: {}, promos: [], transactions: [],
      games: [], session: null, version: 1
    };
    await saveAll(empty);
    await init();
  };

  return {
    load, saveAll, saveUsers, saveProducts, saveOrders, saveReviews, saveChats,
    saveFavorites, saveNotifications, savePromos, saveGames, saveSession, saveTransactions,
    hashPass, init, resetAll
  };

})();