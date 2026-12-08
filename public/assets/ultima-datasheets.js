const modelDatasheets = {
    '#ultima10': 'assets/Ext_U10-Datasheet_2026_v3.2-USP.pdf',
    '#ultima7': 'assets/Ext_U7-Datasheet_2026_v3.2-USP.pdf',
    '#ultima7p': 'assets/Ext_U7P-Datasheet_2026_v3.2-USP.pdf',
    '#ultima5': 'assets/Ext_U5-Datasheet_2026_v3.2-USP.pdf',
  };
  document.querySelectorAll('#models .text-link.green').forEach((link) => {
    const datasheet = modelDatasheets[link.getAttribute('href')];
    if (!datasheet) return;
    link.href = datasheet;
    link.removeAttribute('download');
    link.target = '_blank';
    link.rel = 'noopener';
    link.replaceChildren(document.createTextNode('Download Datasheet '), Object.assign(document.createElement('span'), { textContent: '→', ariaHidden: 'true' }));
  });
  document.querySelectorAll('a[href$=".pdf"]').forEach((link) => {
    link.removeAttribute('download');
    link.target = '_blank';
    link.rel = 'noopener';
  });
