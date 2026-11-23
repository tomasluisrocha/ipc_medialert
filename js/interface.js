window.MediAlert ??= {};

MediAlert.ui = (() => {
  const paths = {
    pulse:'<path d="M3 12h4l3-6 4 12 3-6h4"/>',
    user:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/>',
    alert:'<path d="M10.3 4.8 3.2 18a1 1 0 0 0 .9 1.5h15.8a1 1 0 0 0 .9-1.5L13.7 4.8a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3h.01"/>',
    duplicate:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>',
    check:'<path d="m5 12 4 4L19 6"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  const count = (n,singular,plural) => `${n} ${n===1?singular:plural}`;
  const badge = (label,tone) => `<span class="badge ${tone}">${label}</span>`;
  const $ = id => document.getElementById(id);

  for (const element of document.querySelectorAll('[data-icon]')) {
    element.innerHTML = icon(element.dataset.icon);
  }

  return { icon, count, badge, $ };
})();
