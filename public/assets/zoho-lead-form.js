(() => {
  const modal = document.querySelector('[data-zoho-modal]');
  if (!modal) return;

  let trigger = null;
  const close = () => {
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('zoho-modal-open');
    trigger?.focus();
  };
  const loadCaptcha = () => {
    const captcha = modal.querySelector('[data-src]');
    if (captcha && !captcha.src) captcha.src = captcha.dataset.src || '';
  };
  const open = (opener) => {
    trigger = opener || document.activeElement;
    loadCaptcha();
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('zoho-modal-open');
    modal.querySelector('#Company')?.focus();
  };

  document.addEventListener('zoho:open', (event) => open(event.detail));
  document.addEventListener('click', (event) => {
    const opener = event.target.closest('.contact-path-button');
    if (!opener) return;
    event.preventDefault();
    const customerType = opener.closest('.partner')
      ? 'Workforce Management Software Provider'
      : opener.closest('.contact-path') ? 'Workday End User' : '';
    const typeField = modal.querySelector('select[name="LEADCF1"]');
    if (typeField && customerType) typeField.value = customerType;
    open(opener);
  });
  modal.querySelectorAll('[data-zoho-form-close]').forEach((button) => button.addEventListener('click', close));
  document.addEventListener('keydown', (event) => {
    if (modal.getAttribute('aria-hidden') !== 'false') return;
    if (event.key === 'Escape') { close(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')].filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const [first] = focusable;
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  modal.querySelector('[data-zoho-captcha-reload]')?.addEventListener('click', () => {
    const captcha = document.getElementById('imgid4421205000000933108');
    if (captcha) captcha.src = captcha.src.replace(/&d\d+$/, '') + '&d' + Date.now();
  });
  modal.querySelector('form')?.addEventListener('submit', (event) => {
    const form = event.currentTarget;
    if (!form.checkValidity()) { event.preventDefault(); form.reportValidity(); return; }
    form.querySelector('.formsubmit')?.setAttribute('disabled', 'disabled');
  });
})();
