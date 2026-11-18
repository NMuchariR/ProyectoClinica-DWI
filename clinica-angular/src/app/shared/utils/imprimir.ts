export function imprimirPagina(alTerminar?: () => void): void {
  document.body.classList.add('imprimiendo');
  setTimeout(() => {
    window.print();
    document.body.classList.remove('imprimiendo');
    alTerminar?.();
  }, 100);
}
