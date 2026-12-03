/* ============================================================
   NERXPAY — Похожие товары
   ============================================================ */

const Similar = (() => {

  /* ---------- Поиск похожих товаров ---------- */
  const findSimilar = (product, limit = 4) => {
    if(!product) return [];

    const pool = State.products.filter(p =>
      p.id !== product.id &&
      p.status === 'approved' &&
      (p.gameId === product.gameId || p.type === product.type)
    );

    // Скоринг
    const scored = pool.map(p => {
      let score = 0;
      if(p.gameId === product.gameId) score += 50;
      if(p.type === product.type) score += 30;
      if(p.seller === product.seller) score += 10;
      // Близость цены
      const diff = Math.abs(p.price - product.price) / Math.max(product.price, 1);
      if(diff < 0.3) score += 20;
      if(diff < 0.6) score += 10;
      // Рейтинг продавца
      score += State.avgRating(p.seller) * 2;
      return {p, score};
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(x => x.p);
  };

  /* ---------- Рендер блока ---------- */
  const render = (product) => {
    const list = findSimilar(product, 4);
    if(!list.length) return '';

    return `
      <div style="margin-top:24px">
        <h2 style="margin-bottom:14px;font-size:18px">🔍 Похожие товары</h2>
        <div class="grid grid--products">
          ${list.map(p => Market.productCard(p)).join('')}
        </div>
      </div>
    `;
  };

  return { findSimilar, render };

})();