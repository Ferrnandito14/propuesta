(function(){
  /* Visor de publicaciones: nada de Instagram se carga hasta que la persona toca una. Sin JavaScript, cada miniatura abre Instagram. */
  var posts = [].slice.call(document.querySelectorAll('.ig-post')), d = document.querySelector('.ig-visor');
  if (!d || !posts.length || typeof d.showModal !== 'function') return;
  var marco = d.querySelector('.ig-marco'), titulo = d.querySelector('.ig-titulo'), ver = d.querySelector('.ig-ver'), lento = d.querySelector('.ig-lento');
  var i = 0, origen = null, reloj = null;
  function muestra(n){
    i = (n + posts.length) % posts.length;
    var a = posts[i];
    clearTimeout(reloj); lento.hidden = true; marco.innerHTML = '';
    var f = document.createElement('iframe');
    f.src = a.getAttribute('data-embed'); f.title = a.getAttribute('data-texto'); f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.setAttribute('allowfullscreen', '');
    f.addEventListener('load', function(){ clearTimeout(reloj); });
    reloj = setTimeout(function(){ lento.hidden = false; }, 8000);
    marco.appendChild(f);
    titulo.textContent = a.getAttribute('data-fecha') + '. ' + a.getAttribute('data-texto');
    ver.href = a.getAttribute('data-url');
  }
  posts.forEach(function(a, n){ a.addEventListener('click', function(e){
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); origen = a; d.showModal(); muestra(n);
  }); });
  d.querySelector('.ig-cerrar').addEventListener('click', function(){ d.close(); });
  d.querySelector('.ig-ant').addEventListener('click', function(){ muestra(i - 1); });
  d.querySelector('.ig-sig').addEventListener('click', function(){ muestra(i + 1); });
  d.addEventListener('keydown', function(e){ if (e.key === 'ArrowLeft') muestra(i - 1); if (e.key === 'ArrowRight') muestra(i + 1); });
  d.addEventListener('click', function(e){ if (e.target === d) d.close(); });
  d.addEventListener('close', function(){ clearTimeout(reloj); marco.innerHTML = ''; if (origen) origen.focus(); });
})();
