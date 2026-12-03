/* ============================================================
   NERXPAY — Облачная база данных (Firestore)
   ============================================================ */

const CloudDB = (() => {
  const DB_NAME = 'nerpxpay_cloud_db';

  // Ждем, пока Firebase загрузится
  const waitForFirebase = () => {
    return new Promise((resolve) => {
      if (window.FirebaseDB && window.FirebaseDB.db) {
        resolve(window.FirebaseDB);
      } else {
        const interval = setInterval(() => {
          if (window.FirebaseDB && window.FirebaseDB.db) {
            clearInterval(interval);
            resolve(window.FirebaseDB);
          }
        }, 100);
      }
    });
  };

  // Чтение всей базы из облака (одним документом)
  const read = async () => {
    const { db, doc, getDoc } = await waitForFirebase();
    const docRef = doc(db, 'nerxpay', 'main');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      // Если базы нет, возвращаем пустую структуру
      return {
        users: [], products: [], orders: [], reviews: [], chats: {},
        favorites: {}, notifications: {}, promos: [], transactions: [],
        games: [], session: null, version: 1
      };
    }
  };

  // Запись всей базы в облако
  const write = async (data) => {
    const { db, doc, setDoc } = await waitForFirebase();
    const docRef = doc(db, 'nerxpay', 'main');
    await setDoc(docRef, data);
    return true;
  };

  // Обновление конкретной таблицы
  const updateTable = async (tableName, data) => {
    const db = await read();
    db[tableName] = data;
    return write(db);
  };

  return { read, write, updateTable, DB_NAME };
})();