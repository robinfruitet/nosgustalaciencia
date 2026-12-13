// Paneles (<dialog class="sheet">): ventana grande en escritorio, panel que sube desde abajo en móvil.
// Se cierran con ✕, Escape, un clic fuera o (en móvil) deslizando hacia abajo.
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function openSheet(dlg: HTMLDialogElement) {
  if (dlg.open) return;
  dlg.classList.remove('is-closing');
  dlg.style.transform = '';
  dlg.showModal();
  document.documentElement.classList.add('has-sheet');
  dlg.querySelector<HTMLElement>('[data-sheet-scroll]')?.scrollTo(0, 0);
}

export function closeSheet(dlg: HTMLDialogElement) {
  if (!dlg.open || dlg.classList.contains('is-closing')) return;
  if (reduce()) { dlg.close(); return; }
  dlg.classList.add('is-closing');
  let done = false;
  const finish = () => { if (done) return; done = true; dlg.classList.remove('is-closing'); dlg.style.transform = ''; dlg.close(); };
  dlg.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 400);
}

/** Prepara un panel una sola vez: Escape, clic fuera, ✕ y deslizar hacia abajo. */
export function setupSheet(dlg: HTMLDialogElement, onClose?: () => void) {
  if (dlg.dataset.sheetReady) return;
  dlg.dataset.sheetReady = '1';
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(dlg); });
  dlg.addEventListener('close', () => {
    if (!document.querySelector('dialog.sheet[open]')) document.documentElement.classList.remove('has-sheet');
    onClose?.();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeSheet(dlg); });
  dlg.querySelectorAll<HTMLElement>('[data-sheet-close]').forEach((b) => b.addEventListener('click', () => closeSheet(dlg)));

  // Deslizar hacia abajo para cerrar (pantallas táctiles): desde el asa, la cabecera
  // o el contenido cuando ya está arriba del todo.
  const scroller = dlg.querySelector<HTMLElement>('[data-sheet-scroll]');
  let y0 = 0, dy = 0, t0 = 0, dragging = false;
  dlg.addEventListener('touchstart', (e) => {
    const onGrab = (e.target as HTMLElement).closest('[data-sheet-grab]');
    if (!onGrab && scroller && scroller.scrollTop > 0) return;
    y0 = e.touches[0].clientY; dy = 0; t0 = performance.now(); dragging = true;
  }, { passive: true });
  dlg.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0) { dlg.style.transform = ''; return; }
    if (e.cancelable) e.preventDefault();
    dlg.style.transition = 'none';
    dlg.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    dlg.style.transition = '';
    const fast = dy > 40 && dy / (performance.now() - t0) > 0.6;
    if (dy > 110 || fast) { dlg.style.transform = ''; dlg.close(); }
    else dlg.style.transform = '';
  };
  dlg.addEventListener('touchend', end);
  dlg.addEventListener('touchcancel', end);
}
