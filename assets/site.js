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
