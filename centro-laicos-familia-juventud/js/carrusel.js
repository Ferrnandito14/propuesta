(function(){
  /* Carrusel de fotos de Inicio: cambia solo cada 5 s con fundido de 600 ms, empieza por una foto distinta en cada visita
     (la elige un script en la página) y no rota hasta que la persona lleva 1 s aquí. Sin cambio automático con movimiento reducido
     o ahorro de datos: queda estático con sus controles. Sin JavaScript se ve la primera foto. */
  var car = document.querySelector('.car');
  if (!car) return;
  var d = [].slice.call(car.querySelectorAll('.car-d')), pies = [].slice.call(car.querySelectorAll('.car-pie')), pts = [].slice.call(car.querySelectorAll('.car-pts button'));
  var bP = car.querySelector('.car-pausa'), n = d.length, i = typeof window.__carIni === 'number' ? window.__carIni : 0;
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ahorro = navigator.connection && navigator.connection.saveData;
  var pausaManual = !!(reducido || ahorro), encima = false, conFoco = false, timer = null;

  function carga(k){
    var m = d[k].querySelector('img');
    if (m && m.getAttribute('data-src')) {
      if (m.getAttribute('data-srcset')) { m.srcset = m.getAttribute('data-srcset'); m.removeAttribute('data-srcset'); }
      m.src = m.getAttribute('data-src'); m.removeAttribute('data-src');
    }
  }
  function muestra(k){
    i = (k + n) % n;
    d.forEach(function(x, j){ x.classList.toggle('act', j === i); x.setAttribute('aria-hidden', j === i ? 'false' : 'true'); pies[j].classList.toggle('act', j === i); });
    pts.forEach(function(b, j){ if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    carga(i); carga((i + 1) % n);
  }
  function corre(){ return !pausaManual && !encima && !conFoco && !document.hidden; }
  function arranca(){ clearInterval(timer); timer = setInterval(function(){ if (corre()) muestra(i + 1); }, 5000); }
  function etiqueta(){
    bP.textContent = pausaManual ? 'Reanudar' : 'Pausar'; bP.setAttribute('aria-pressed', pausaManual ? 'true' : 'false');
  }

  muestra(i); etiqueta();
  bP.addEventListener('click', function(){ pausaManual = !pausaManual; etiqueta(); if (!pausaManual) arranca(); });
  car.querySelector('.car-ant').addEventListener('click', function(){ muestra(i - 1); });
  car.querySelector('.car-sig').addEventListener('click', function(){ muestra(i + 1); });
  pts.forEach(function(b, j){ b.addEventListener('click', function(){ muestra(j); }); });
  car.addEventListener('mouseenter', function(){ encima = true; });
  car.addEventListener('mouseleave', function(){ encima = false; });
  car.addEventListener('focusin', function(){ conFoco = true; });
  car.addEventListener('focusout', function(e){ if (!car.contains(e.relatedTarget)) conFoco = false; });
  car.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft') { e.preventDefault(); muestra(i - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); muestra(i + 1); }
  });
  if (!reducido && !ahorro) setTimeout(arranca, 1000);
})();
