(function(){
  /* El reproductor de Facebook se carga solo cuando la persona pulsa reproducir. */
  [].forEach.call(document.querySelectorAll('.fb'), function(caja){
    var boton = caja.querySelector('.fb-play');
    if (!boton) return;
    boton.addEventListener('click', function(){
      var f = document.createElement('iframe');
      f.src = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(caja.getAttribute('data-href')) + '&show_text=false';
      f.title = 'Viviendo en Familia, Radio María Venezuela';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.setAttribute('allowfullscreen', '');
      caja.innerHTML = '';
      caja.appendChild(f);
      f.focus();
    });
  });
})();
