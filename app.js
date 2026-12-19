document.addEventListener('DOMContentLoaded', () => {
  const drawer = document.getElementById('nav-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openMenuBtn = document.getElementById('open-menu');
  const closeMenuBtn = document.getElementById('close-menu');
  const bagCountEl = document.getElementById('bag-count');

  // Persistent Bag State
  let bag = JSON.parse(localStorage.getItem('psa_bag') || '[]');
  const updateBagUI = () => {
    if (bagCountEl) bagCountEl.textContent = bag.length;
  };
  updateBagUI();

  // Drawer Controls
  const toggleDrawer = (open) => {
    drawer?.classList.toggle('open', open);
    backdrop?.classList.toggle('open', open);
    drawer?.setAttribute('aria-hidden', String(!open));
  };

  openMenuBtn?.addEventListener('click', () => toggleDrawer(true));
  closeMenuBtn?.addEventListener('click', () => toggleDrawer(false));
  backdrop?.addEventListener('click', () => toggleDrawer(false));

  // Product Detail Modal
  const detailModal = document.getElementById('detail-modal');
  const detailContent = document.getElementById('detail-content');
  const closeDetailBtn = document.getElementById('close-detail');

  document.querySelectorAll('[data-piece]').forEach((card) => {
    card.addEventListener('click', () => {
      const data = JSON.parse(card.getAttribute('data-piece'));
      const imagesHtml = data.images
        .map((src) => `<img src="${src}" alt="${data.alt}" loading="lazy">`)
        .join('');
      const specsHtml = data.specs.map((s) => `<li>${s}</li>`).join('');

      detailContent.innerHTML = `
        <div class="detail-gallery">${imagesHtml}</div>
        <div class="detail-info">
          <p class="piece-era">${data.era} — ${data.origin}</p>
          <h1>${data.title}</h1>
          <p class="piece-price" style="margin-top:0.5rem;">${data.price}</p>
          <p class="detail-notes">${data.description}</p>
          <ul class="detail-specs">${specsHtml}</ul>
          <button class="acquire-btn" id="add-to-bag-btn">Add to Bag — ${data.price}</button>
          <p class="final-sale-note">All archive pieces are final sale · Ships from France with Burnt Norton card</p>
        </div>
      `;

      detailModal.classList.add('open');
      document.body.style.overflow = 'hidden';

      document.getElementById('add-to-bag-btn').addEventListener('click', (e) => {
        if (!bag.some((item) => item.id === data.id)) {
          bag.push({ id: data.id, title: data.title, price: data.price });
          localStorage.setItem('psa_bag', JSON.stringify(bag));
          updateBagUI();
        }
        e.target.textContent = 'Added to Archive Bag';
      });
    });
  });

  closeDetailBtn?.addEventListener('click', () => {
    detailModal.classList.remove('open');
    document.body.style.overflow = '';
  });
});
