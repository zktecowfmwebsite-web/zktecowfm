document.querySelectorAll('.cta-section .hero-actions .btn').forEach((button) => {
    const label = button.textContent.replace(/\s*→\s*$/, '').trim();
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    button.replaceChildren(document.createTextNode(label), arrow);
  });
