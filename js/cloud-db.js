/* ============================================================
   NERXPAY — Облачная база данных (Firestore)
   ============================================================ */

const CloudDB = (() => {
  const DB_NAME = 'nerpxpay_cloud_db';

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

  const read = async () => {
    const { db, doc, getDoc } = await waitForFirebase();
    const docRef = doc(db, 'nerxpay', 'main');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return {
        users: [], products: [], orders: [], reviews: [], chats: {},
        favorites: {}, notifications: {}, promos: [], transactions: [],
        games: [], version: 1
        // ВАЖНО: поля session здесь больше нет
      };
    }
  };

  const write = async (data) => {
    const { db, doc, setDoc } = await waitForFirebase();
    const docRef = doc(db, 'nerxpay', 'main');
    // Удаляем session, если оно вдруг там оказалось, перед записью
    if (data.session) delete data.session;
    await setDoc(docRef, data);
    return true;
  };

  const updateTable = async (tableName, data) => {
    const db = await read();
    db[tableName] = data;
    return write(db);
  };

  return { read, write, updateTable, DB_NAME };
})();