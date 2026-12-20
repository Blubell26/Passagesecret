const openBtn = document.getElementById('openBtn');
const closeBtn = document.getElementById('closeBtn');
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
const pageContent = document.getElementById('pageContent');
const stage = document.getElementById('infoStage');
const email = document.body.dataset.email;

function toggleMenu(isOpen) {
  drawer.classList.toggle('open', isOpen);
  overlay.classList.toggle('open', isOpen);
  drawer.setAttribute('aria-hidden', !isOpen);
}

openBtn.addEventListener('click', () => toggleMenu(true));
closeBtn.addEventListener('click', () => toggleMenu(false));
overlay.addEventListener('click', () => toggleMenu(false));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { toggleMenu(false); closeInfo(); }
});

const policyHTML = `
  <h3>Shipping</h3>
  <p>All domestic and European orders are shipped through La Poste Colissimo with tracking. All international orders ship through DHL Express. We are not responsible for items being lost in shipment, nor when items are marked delivered via tracking but the item is not found by the recipient. Please note that with international orders outside the EU, your purchase may be subject to customs fees, duties, or taxes that you will need to pay upon receiving your order. We are not responsible for any fees concerning customs, duties, or taxes with any purchase. Once the item has left our hands, it is in the care of La Poste or DHL, and all following action will need to be taken directly with the carrier. If for any reason a package is returned to us due to an incorrect address or unclaimed delivery, the shipping fee will have to be paid again in order to send the package out a second time.</p>

  <h3>Returns</h3>
  <p>All items are <em>FINAL SALE</em>. Every piece in the archive is rare and thoughtfully selected. Measurements, quality, material, and photographs are listed in the description of every item to ensure each piece is represented fully. Vintage and antique items may carry slight imperfections due to age and previous wear—please appreciate these pieces for their character.</p>

  <h3>Conditions</h3>
  <p>Please write to <a href="mailto:${email}">${email}</a> with any questions regarding fit, patina, or provenance before acquiring a piece.</p>`;

// Replace YOUR_FORM_URL with the form address from Buttondown, MailerLite or Formspree
const newsletterHTML = `
  <h3>Newsletter</h3>
  <p class="centered">Sign up below to be notified of New Arrivals, Sales, Updates, and More. Thank you for appreciating vintage and timeless beauty.</p>
  <form class="centered" action="YOUR_FORM_URL" method="post">
    <input type="email" name="email" placeholder="Your email address" required aria-label="Your email address">
    <br>
    <button type="submit" class="newsletter-pill-btn">Subscribe</button>
  </form>`;

function openInfo(type) {
  toggleMenu(false);
  stage.innerHTML = (type === 'newsletter' ? newsletterHTML : policyHTML) +
    '<div class="close-wrap"><button class="newsletter-pill-btn" onclick="closeInfo()">Close</button></div>';
  pageContent.style.display = 'none';
  stage.classList.add('active');
  window.scrollTo(0, 0);

  if (type === 'returns' || type === 'conditions') {
    const heads = stage.querySelectorAll('h3');
    const target = type === 'returns' ? heads[1] : heads[2];
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function closeInfo() {
  stage.classList.remove('active');
  stage.innerHTML = '';
  pageContent.style.display = '';
}

// Selection Bag (Multi-piece localStorage state)
const openBagBtn = document.getElementById('openBagBtn');
const closeBagBtn = document.getElementById('closeBagBtn');
const bagDrawer = document.getElementById('bagDrawer');
const bagItemsEl = document.getElementById('bagItems');
const bagFooterEl = document.getElementById('bagFooter');
const bagCountEl = document.getElementById('bagCount');
const bagTotalEl = document.getElementById('bagTotal');
const bagCheckoutBtn = document.getElementById('bagCheckoutBtn');
const addToBagBtn = document.getElementById('addToBagBtn');
const storeEmail = document.body.dataset.email || 'bonjour@passagesecretarchive.com';

let selection = JSON.parse(localStorage.getItem('psa_selection') || '[]');

function toggleBag(isOpen) {
  if (!bagDrawer) return;
  if (isOpen) {
    selection = JSON.parse(localStorage.getItem('psa_selection') || '[]');
    renderBag();
    if (typeof toggleMenu === 'function') toggleMenu(false);
  }
  bagDrawer.classList.toggle('open', isOpen);
  if (typeof overlay !== 'undefined' && overlay) overlay.classList.toggle('open', isOpen);
  bagDrawer.setAttribute('aria-hidden', !isOpen);
}

function removeFromBag(id) {
  selection = JSON.parse(localStorage.getItem('psa_selection') || '[]')
    .filter(item => String(item.id) !== String(id));
  saveSelection();
  if (addToBagBtn && String(addToBagBtn.dataset.id) === String(id)) {
    addToBagBtn.textContent = 'Add to Bag';
  }
}

function renderBag() {
  if (bagCountEl) bagCountEl.textContent = selection.length;
  if (!bagItemsEl) return;

  if (selection.length === 0) {
    bagItemsEl.innerHTML = '<p class="bag-empty">Your archive selection is empty.</p>';
    if (bagFooterEl) bagFooterEl.style.display = 'none';
    return;
}

  let total = 0;
  bagItemsEl.innerHTML = selection.map(item => {
    total += Number(item.price || 0);
    return `
      <div class="bag-item-wrap">
              <div class="bag-item-delete-bg" data-remove-id="${item.id}">Remove</div>
        <div class="bag-item" data-item-id="${item.id}">
          <img src="${item.image}" alt="${item.title}">
          <div class="bag-item-info">
            <div>
              <div class="bag-item-title">${item.title}</div>
              <div class="bag-item-meta">${item.era} · ${item.displayPrice}</div>
            </div>
            <button type="button" class="bag-remove" data-remove-id="${item.id}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  bagItemsEl.querySelectorAll('[data-remove-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFromBag(btn.dataset.removeId);
    });
  });


  // Attach touch swipe-left gesture to each bag item
  bagItemsEl.querySelectorAll('.bag-item').forEach(row => {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    const id = row.dataset.itemId;

    row.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      currentX = 0;
      isDragging = true;
      row.classList.add('swiping');
    }, { passive: true });

    row.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      const diff = e.touches[0].clientX - startX;
      if (diff < 0) {
        currentX = Math.max(diff, -140);
        row.style.transform = `translateX(${currentX}px)`;
      }
    }, { passive: true });

    row.addEventListener('touchend', () => {
      if (!isDragging) return;
      isDragging = false;
      row.classList.remove('swiping');
      if (currentX <= -105) {
        // Full swipe removes immediately
        row.style.transform = 'translateX(-100%)';
        setTimeout(() => removeFromBag(id), 200);
      } else if (currentX <= -45) {
        // Half swipe snaps open to reveal Remove button
        row.style.transform = 'translateX(-88px)';
      } else {
        row.style.transform = 'translateX(0)';
      }
    });
  });

  if (bagTotalEl) bagTotalEl.textContent = `€${total.toLocaleString('en-US')}`;
  if (bagFooterEl) bagFooterEl.style.display = 'block';

  const subject = encodeURIComponent(
    selection.length === 1
      ? `Acquisition Inquiry: ${selection[0].title}`
      : `Combined Acquisition Inquiry (${selection.length} pieces)`
  );
  const lines = selection.map((item, i) => `${i + 1}. ${item.title} (${item.era}) — ${item.displayPrice}`).join('\n');
  const body = encodeURIComponent(
    `Bonjour,\n\nI would like to acquire the following archive piece(s):\n\n${lines}\n\nSubtotal: €${total.toLocaleString('en-US')}\nShipping destination (City / Country):\n\nMerci.`
  );
  if (bagCheckoutBtn) bagCheckoutBtn.href = `mailto:${storeEmail}?subject=${subject}&body=${body}`;
}

if (openBagBtn) openBagBtn.addEventListener('click', () => toggleBag(true));
if (closeBagBtn) closeBagBtn.addEventListener('click', () => toggleBag(false));
if (typeof overlay !== 'undefined' && overlay) {
  overlay.addEventListener('click', () => toggleBag(false));
}

if (addToBagBtn) {
  if (selection.some(item => item.id === addToBagBtn.dataset.id)) {
    addToBagBtn.textContent = 'In Your Selection';
  }
  addToBagBtn.addEventListener('click', () => {
    const item = {
      id: addToBagBtn.dataset.id,
      title: addToBagBtn.dataset.title,
      era: addToBagBtn.dataset.era,
      price: Number(addToBagBtn.dataset.price || 0),
      displayPrice: addToBagBtn.dataset.displayPrice,
      image: addToBagBtn.dataset.image
    };
    if (!selection.some(existing => existing.id === item.id)) {
      selection.push(item);
      saveSelection();
    }
    addToBagBtn.textContent = 'In Your Selection';
    toggleBag(true);
  });
}
window.addEventListener('pageshow', () => {
  selection = JSON.parse(localStorage.getItem('psa_selection') || '[]');
  renderBag();
  if (addToBagBtn) {
    const inBag = selection.some(item => String(item.id) === String(addToBagBtn.dataset.id));
    addToBagBtn.textContent = inBag ? 'In Your Selection' : 'Add to Bag';
  }
});

renderBag();

// Piece page thumbnail switcher
const pieceMainImg = document.getElementById('pieceMainImg');
const pieceThumbBtns = document.querySelectorAll('.piece-thumb-btn');

if (pieceMainImg && pieceThumbBtns.length > 0) {
  pieceThumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pieceMainImg.src = btn.dataset.src;
      pieceThumbBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}
