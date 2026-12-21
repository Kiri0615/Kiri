/* Stock final de la web (Navidad a la Malagueña).
   Son las cajitas, paquetes y botellas que quedan LIBRES: el stock del panel
   (Compras → Stock ahora) menos lo que ya piden los pedidos confirmados que aún no
   están montados. Cuando cambie el panel, se cambian estos números y se publica.
   Si un número llega a 0, la web deja de ofrecer esa opción. */
window.NM_STOCK = {
  actualizado: '2026-12-21',
  items: {
    pestinos_miel: 15,    // 22 en stock − 4 confirmados − 3 confirmados sin elegir tipo (los contamos como miel)
    pestinos_azucar: 13,  // 13 − 0
    borr_cabello: 17,     // 24 − 7
    borr_batata: 11,      // 11 − 0
    roscos_fritos: 30,    // 37 − 7
    roscos_vino: 28,      // 35 − 7
    mantecados: 17,       // 18 − 1
    anis: 5,              // 5 − 0
    vino: 8,              // 9 − 1
    mazapanes: 2,         // 3 − 1
    hojaldrinas: 2,       // 3 − 1
    turron: 1             // 2 − 1
  }
};
/* Lo que lleva cada caja. Devuelve cuántas cajas iguales se pueden montar con lo que queda. */
window.nmUsa = function (caja, p, b, bebida) {
  var usa = ['pestinos_' + p, 'borr_' + b, 'roscos_fritos', 'roscos_vino'];
  if (caja === 'sobremesa' || caja === 'mesa-llena') usa.push('mantecados', bebida);
  if (caja === 'mesa-llena') usa.push('mazapanes', 'hojaldrinas', 'turron');
  return usa;
};
/* window.NM_USADO (opcional) = lo que ya gastan las otras cajas del mismo pedido */
window.nmCajasPosibles = function (caja, p, b, bebida) {
  var s = (window.NM_STOCK || {}).items, u = window.NM_USADO || {};
  if (!s) return 99;
  return Math.max(0, Math.min.apply(null, window.nmUsa(caja, p, b, bebida).map(function (k) { return (s[k] == null ? 0 : s[k]) - (u[k] || 0); })));
};
/* Aplica el stock a un formulario con radios caja / p / b / bebida:
   tacha las opciones agotadas, cambia la elección si estaba agotada y devuelve
   cuántas cajas iguales a la elegida se pueden pedir (0 = no queda ninguna). */
(function () {
  var OPC = { caja: ['siempre', 'sobremesa', 'mesa-llena'], p: ['miel', 'azucar'], b: ['cabello', 'batata'], bebida: ['anis', 'vino'] };
  var ORDEN = ['caja', 'p', 'b', 'bebida'];
  function mejor(fijo) {
    // Máximo de cajas posible dejando libres las elecciones que no están fijadas
    var m = 0;
    (fijo.caja ? [fijo.caja] : OPC.caja).forEach(function (c) {
      (fijo.p ? [fijo.p] : OPC.p).forEach(function (p) {
        (fijo.b ? [fijo.b] : OPC.b).forEach(function (b) {
          (fijo.bebida ? [fijo.bebida] : OPC.bebida).forEach(function (be) {
            m = Math.max(m, window.nmCajasPosibles(c, p, b, be));
          });
        });
      });
    });
    return m;
  }
  window.nmQuedaAlguna = function () { return !window.NM_STOCK || mejor({}) > 0; };
  var estilo = false;
  window.nmAplicarStock = function (fm) {
    if (!window.NM_STOCK) return 99;
    if (!estilo) {
      estilo = true;
      var st = document.createElement('style');
      st.textContent = 'label:has(> input[data-agotado]){opacity:.45;cursor:not-allowed}label:has(> input[data-agotado]) span{text-decoration:line-through}';
      document.head.appendChild(st);
    }
    var fijo = {};
    ORDEN.forEach(function (k) {
      var radios = [].slice.call(fm.querySelectorAll('input[name="' + k + '"]'));
      if (!radios.length) return;
      radios.forEach(function (r) {
        var prueba = {}; for (var x in fijo) prueba[x] = fijo[x];
        prueba[k] = r.value;
        var sin = mejor(prueba) === 0;
        r.disabled = sin;
        if (sin) r.setAttribute('data-agotado', ''); else r.removeAttribute('data-agotado');
      });
      var elegido = fm.querySelector('input[name="' + k + '"]:checked');
      if (!elegido || elegido.disabled) {
        var libre = radios.filter(function (r) { return !r.disabled; })[0];
        if (libre) { libre.checked = true; elegido = libre; }
      }
      if (elegido) fijo[k] = elegido.value;
    });
    // Las cajas sin bebida no gastan botella
    if (fijo.caja === 'siempre') delete fijo.bebida;
    return mejor(fijo);
  };
  /* Texto de aviso según el idioma de la página */
  window.nmTextoStock = function (max, n) {
    var en = (document.documentElement.lang || '').indexOf('en') === 0;
    if (max <= 0) return en ? 'Sold out: we have no boxes left. Message us on WhatsApp in case one turns up.' : 'Agotadas: ya no nos quedan cajas. Escríbenos por WhatsApp por si se libera alguna.';
    if (n >= max) return en ? (max === 1 ? 'Only 1 box like this left.' : 'Only ' + max + ' boxes like this left.') : (max === 1 ? 'Solo queda 1 caja así.' : 'Solo quedan ' + max + ' cajas así.');
    if (max <= 5) return en ? 'Last ' + max + ' boxes like this.' : 'Últimas ' + max + ' cajas así.';
    return en ? 'Last few boxes: only a handful left.' : 'Últimas unidades: nos quedan muy pocas cajas.';
  };
})();
