/* ============================================================
   NERXPAY — Локальная база данных (LocalStorage Engine)
   ============================================================ */

const LocalDB = (() => {
  const DB_NAME = 'nerpxpay_db_v1';

  // Структура базы данных по умолчанию
  const defaultSchema = {
    users: [],
    products: [],
    orders: [],
    reviews: [],
    chats: {},
    favorites: {},
    notifications: {},
    promos: [],
    transactions: [],
    games: [],
    session: null,
    version: 1
  };

  // Чтение всей базы
  const read = () => {
    try {
      const raw = localStorage.getItem(DB_NAME);
      if (!raw) return { ...defaultSchema };
      
      const parsed = JSON.parse(raw);
      // Если в базе не хватает ключей (например, после обновления), добавляем их
      return { ...defaultSchema, ...parsed };
    } catch (e) {
      console.error('Ошибка чтения базы данных, сброс...', e);
      return { ...defaultSchema };
    }
  };

  // Запись всей базы (с резервным копированием)
  const write = (data) => {
    try {
      // 1. Делаем бэкап текущей базы
      const current = localStorage.getItem(DB_NAME);
      if (current) {
        localStorage.setItem(DB_NAME + '_backup', current);
      }

      // 2. Записываем новые данные
      localStorage.setItem(DB_NAME, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Критическая ошибка записи (возможно, переполнение):', e);
      return false;
    }
  };

  // Обновление конкретной таблицы (например, только товаров)
  const updateTable = (tableName, data) => {
    const db = read();
    db[tableName] = data;
    return write(db);
  };

  return { read, write, updateTable, DB_NAME };
})();