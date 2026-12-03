/* ============================================================
   NERXPAY — Демо-товары для наполнения маркета
   Автоматически генерируются из игр
   ============================================================ */

const DEMO_SELLERS = [
  'ProGamer', 'SkinLord', 'AnimeStore', 'DotaTrade', 'ValoKing',
  'VBucksShop', 'RobuxKing', 'MCShop', 'SteamReseller', 'GGStore',
  'AccountFarm', 'TopShop', 'FastDeal', 'TrustStore', 'GoldFarm'
];

const DEMO_TITLES = {
  account: [
    'Полный доступ аккаунт',
    'Prime аккаунт с инвентарём',
    'Свежий аккаунт, без бана',
    'Прокачанный аккаунт',
    'Аккаунт с редкими скинами',
    'Смена почты и пароля',
    'Аккаунт высокого уровня',
    'Аккаунт с редкими достижениями',
  ],
  item: [
    'Редкий скин',
    'Легендарный предмет',
    'Эпический нож',
    'Сезонный предмет',
    'Эксклюзивная вещь',
    'Лимитированный скин',
    'Коллекционный предмет',
    'Подарочный предмет',
  ],
  currency: [
    'Пакет валюты',
    'Валюта по выгодному курсу',
    'Внутриигровая валюта',
    'Монеты / кристаллы',
    'Быстрая выдача валюты',
    'Валюта с бонусом',
  ],
  boost: [
    'Прокачка до MAX',
    'Буст рейтинга',
    'Ранг до топа',
    'Услуга прокачки',
    'Выполнение заданий',
  ],
  key: [
    'Ключ активации Steam',
    'Код PlayStation Store',
    'Ключ игры',
    'Подарочный код',
    'Xbox-код',
  ]
};

const DEMO_PRICES = {
  account: [500, 800, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 8000],
  item: [100, 200, 350, 500, 750, 900, 1200, 1800, 2500],
  currency: [150, 300, 500, 750, 1000, 1500, 2000, 3000],
  boost: [400, 700, 1200, 2000, 3500],
  key: [300, 500, 800, 1200, 1800, 2500],
};

/* Генератор демо-товаров */
function generateDemoProducts(){
  const products = [];
  let idCounter = 1;

  GAMES.forEach(game => {
    // У каждой игры генерируем 3-6 товаров разных типов
    const types = ['account', 'item', 'currency', 'boost', 'key'];
    const count = 3 + Math.floor(Math.random() * 4);

    for(let i = 0; i < count; i++){
      const type = types[Math.floor(Math.random() * types.length)];
      const titles = DEMO_TITLES[type];
      const prices = DEMO_PRICES[type];
      const title = titles[Math.floor(Math.random() * titles.length)];
      const price = prices[Math.floor(Math.random() * prices.length)];
      const seller = DEMO_SELLERS[Math.floor(Math.random() * DEMO_SELLERS.length)];

      products.push({
        id: 'dp_' + (idCounter++),
        gameId: game.id,
        title: title,
        price: price,
        type: type,
        seller: seller,
        status: 'approved',
        desc: `Быстрая выдача · Безопасная сделка · Гарант NerpxPay`,
        createdAt: Date.now() - Math.floor(Math.random() * 30) * 86400000,
        views: Math.floor(Math.random() * 500),
        autoIssue: Math.random() > 0.3,
        template: '',
      });
    }
  });

  return products;
}

const DEMO_PRODUCTS = generateDemoProducts();