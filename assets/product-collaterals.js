const resourceRows = [...document.querySelectorAll('#resource-grid .zk-download-row')];
  const search = document.querySelector('#resource-search');
  const title = document.querySelector('#results-title');
  const empty = document.querySelector('#resource-empty');
  const modelGroup = document.querySelector('#model-filter-group');
  let product = 'all', model = 'all', type = 'all', query = '';
  const render = () => {
    modelGroup.hidden = product !== 'timeclocks';
    if (product !== 'timeclocks') model = 'all';
    let matching = resourceRows.filter((row) => (product === 'all' || row.dataset.product === product) && (model === 'all' || row.dataset.model === model) && (type === 'all' || row.dataset.type === type) && row.dataset.search.toLowerCase().includes(query.replace(/datasheet/g, 'data sheet').replace(/spec\\s*sheet/g, 'data sheet')));
    resourceRows.forEach((row) => row.hidden = !matching.includes(row));
    title.textContent = model === 'all' ? 'Downloads' : `${modelGroup.querySelector(`[data-filter="${model}"]`).textContent} Downloads`;
    empty.hidden = matching.length > 0;
  };
  const bind = (id, setter) => document.querySelectorAll(`#${id} button`).forEach((button) => button.addEventListener('click', () => { document.querySelectorAll(`#${id} button`).forEach((item) => item.classList.remove('active')); button.classList.add('active'); setter(button.dataset.filter); render(); }));
  bind('product-filters', (value) => product = value); bind('model-filters', (value) => model = value); bind('type-filters', (value) => type = value);
  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); render(); });
  const params = new URLSearchParams(window.location.search);
  const setInitialFilter = (id, value, setValue) => {
    const button = value && document.querySelector(`#${id} [data-filter="${value}"]`);
    if (!button) return;
    document.querySelectorAll(`#${id} button`).forEach((item) => item.classList.toggle('active', item === button));
    setValue(value);
  };
  setInitialFilter('product-filters', params.get('product'), (value) => product = value);
  setInitialFilter('model-filters', params.get('model'), (value) => model = value);
  setInitialFilter('type-filters', params.get('type'), (value) => type = value);
  render();
  if (params.get('jump') === 'filters' || params.has('type')) {
    if (window.location.hash) history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    requestAnimationFrame(() => {
      const filters = document.querySelector('#resource-filters');
      if (!filters) return;
      filters.style.scrollMarginTop = '104px';
      filters.scrollIntoView({ block: 'start' });
    });
  }
