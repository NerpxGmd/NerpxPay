/* ============================================================
   NERXPAY — Категории и типы товаров
   ============================================================ */

const CATEGORIES = [
  {id:'all',     name:'Все игры',        icon:'🎮'},
  {id:'shooter', name:'Шутеры',          icon:'🔫'},
  {id:'moba',    name:'MOBA',            icon:'⚔️'},
  {id:'rpg',     name:'RPG',             icon:'💎'},
  {id:'mmo',     name:'MMO',             icon:'🐉'},
  {id:'sandbox', name:'Песочницы',       icon:'⛏️'},
  {id:'survival',name:'Выживание',       icon:'🔥'},
  {id:'action',  name:'Экшн',            icon:'💥'},
  {id:'battle',  name:'Батл-рояль',      icon:'🏆'},
  {id:'sport',   name:'Спорт',           icon:'⚽'},
  {id:'sim',     name:'Симуляторы',      icon:'🚚'},
  {id:'fight',   name:'Файтинги',        icon:'👊'},
  {id:'party',   name:'Party',           icon:'🎉'},
  {id:'mobile',  name:'Мобильные',       icon:'📱'},
  {id:'service', name:'Сервисы',         icon:'💳'}
];

const CATEGORIES_MAP = {};
CATEGORIES.forEach(c => CATEGORIES_MAP[c.id] = c);

/* Типы товаров */
const PRODUCT_TYPES = [
  {id:'account',  name:'Аккаунт',   icon:'👤'},
  {id:'item',     name:'Предмет',   icon:'🗡️'},
  {id:'currency', name:'Валюта',    icon:'💰'},
  {id:'boost',    name:'Прокачка',  icon:'⚡'},
  {id:'key',      name:'Ключ',      icon:'🔑'},
];

const PRODUCT_TYPES_MAP = {};
PRODUCT_TYPES.forEach(t => PRODUCT_TYPES_MAP[t.id] = t);

/* Статусы товаров */
const PRODUCT_STATUS = {
  pending:   {name:'На модерации', badge:'gold'},
  approved:  {name:'Активен',      badge:'green'},
  rejected:  {name:'Отклонён',     badge:'red'},
  sold:      {name:'Продан',       badge:'red'},
  blocked:   {name:'Заблокирован', badge:'red'},
};

/* Статусы заказов */
const ORDER_STATUS = {
  pending:    {name:'Ожидает выдачи', badge:'gold'},
  completed:  {name:'Завершён',       badge:'green'},
  disputed:   {name:'Спор',           badge:'red'},
  refunded:   {name:'Возврат',        badge:'red'},
  cancelled:  {name:'Отменён',        badge:'red'},
};