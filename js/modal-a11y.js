(function () {
  const sel = '#confirm_modal, #basalt_inspection_modal, #kronos_inspection_modal, #interactive_experience_modal';
  const items = 'button, a[href], input, select, textarea, iframe, [tabindex]:not([tabindex="-1"])';
  let open = null, back = null;
  const shown = m => { const c = getComputedStyle(m); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .5; };
  const focusable = () => [...open.querySelectorAll(items)].filter(e => e.offsetParent !== null);
  document.querySelectorAll(sel).forEach(m => new MutationObserver(() => setTimeout(() => {
    if (shown(m) && open !== m) { back = document.activeElement; open = m; (focusable()[0] || m).focus(); }
    else if (!shown(m) && open === m) { open = null; if (back) back.focus(); }
  }, 450)).observe(m, { attributes: true, attributeFilter: ['class', 'style'] }));
  document.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape' && open.id === 'confirm_modal') closeConfirmModal();
    if (e.key !== 'Tab') return;
    const f = focusable(), first = f[0], last = f[f.length - 1];
    if (!first) return;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
