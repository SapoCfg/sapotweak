// Interruttore SapoTweak / Kraven: il cursore scorre, la pagina sfuma e si apre l'altra.
(() => {
  "use strict";
  const sw = document.querySelector(".product-switch");
  if (!sw) return;
  const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  sw.addEventListener("click", (e) => {
    const voce = e.target.closest(".ps-item");
    if (!voce || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const prodotto = voce.dataset.product;
    if (prodotto === sw.dataset.attivo) { e.preventDefault(); return; }
    e.preventDefault();
    sw.dataset.attivo = prodotto;
    setTimeout(() => document.body.classList.add("ps-uscita"), ridotto ? 0 : 260);
    setTimeout(() => { window.location.href = voce.href; }, ridotto ? 0 : 620);
  });
  // tornando indietro col browser la pagina deve ricomparire
  window.addEventListener("pageshow", () => {
    document.body.classList.remove("ps-uscita");
    sw.dataset.attivo = sw.dataset.pagina;
  });
})();
