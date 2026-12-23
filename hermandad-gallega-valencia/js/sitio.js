/* Menú, carrusel de portada, visor de fotos y formularios que arman el mensaje de WhatsApp. Sin servidor. */
(function(){
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Con JavaScript: la portada entra una sola vez (no corre con «reducir movimiento») */
  document.documentElement.classList.remove("no-js");
  if(!reduce)document.documentElement.classList.add("js-anim");

  /* Menú del teléfono */
  var b=document.querySelector(".burger"),m=document.getElementById("menu");
  if(b&&m){b.addEventListener("click",function(){var a=m.classList.toggle("abierto");b.setAttribute("aria-expanded",a?"true":"false")});}
  if(b&&m){document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m.classList.contains("abierto")){m.classList.remove("abierto");b.setAttribute("aria-expanded","false");b.focus()}});}

  /* Carrusel de portada: cambia cada 8 segundos, se detiene con «reducir movimiento» */
  var hero=document.querySelector(".hero .fotos");
  if(hero){
    var f=hero.querySelectorAll("figure"),ctrl=document.querySelector(".hero .ctrl"),i=0,t=null;
    function ir(n){
      f[i].classList.remove("act");if(ctrl)ctrl.children[i].removeAttribute("aria-current");
      i=(n+f.length)%f.length;
      var img=f[i].querySelector("img[data-src]");if(img){img.src=img.getAttribute("data-src");img.removeAttribute("data-src")}
      f[i].classList.add("act");if(typeof precarga==="function"&&!reduce)setTimeout(function(){precarga(i+1)},4000);if(ctrl)ctrl.children[i].setAttribute("aria-current","true");
    }
    if(ctrl){Array.prototype.forEach.call(f,function(_,k){
      var bt=document.createElement("button");bt.type="button";bt.setAttribute("aria-label","Foto "+(k+1)+" de "+f.length);
      if(k===0)bt.setAttribute("aria-current","true");
      bt.addEventListener("click",function(){ir(k);if(t){clearInterval(t);t=null;var q=ctrl.querySelector(".pausa");if(q){q.textContent="Reanudar";q.setAttribute("aria-pressed","true")}}});ctrl.appendChild(bt);
    });}
    if(ctrl&&f.length>1&&!reduce){
      var pb=document.createElement("button");pb.type="button";pb.className="pausa";pb.textContent="Pausar";pb.setAttribute("aria-pressed","false");
      pb.addEventListener("click",function(){if(t){clearInterval(t);t=null;pb.textContent="Reanudar";pb.setAttribute("aria-pressed","true")}else{t=setInterval(function(){ir(i+1)},8000);pb.textContent="Pausar";pb.setAttribute("aria-pressed","false")}});
      ctrl.appendChild(pb);
    }
    /* Solo se carga la foto siguiente, unos segundos antes de mostrarla */
    function precarga(k){var im=f[k%f.length].querySelector("img[data-src]");if(im){im.src=im.getAttribute("data-src");im.removeAttribute("data-src")}}
    if(f.length>1&&!reduce)setTimeout(function(){precarga(1)},4000);
    if(!reduce&&f.length>1)t=setInterval(function(){ir(i+1)},8000);
  }

  /* Visor de fotos */
  var enl=document.querySelectorAll("a[data-visor]");
  if(enl.length){
    var v=document.createElement("div");v.className="visor";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");v.setAttribute("aria-label","Foto ampliada");
    v.innerHTML='<button type="button">Cerrar</button><img alt=""><p></p>';document.body.appendChild(v);
    var vi=v.querySelector("img"),vp=v.querySelector("p"),vb=v.querySelector("button"),vuelta=null;
    function cerrar(){v.classList.remove("abierto");if(vuelta)vuelta.focus()}
    Array.prototype.forEach.call(enl,function(a){a.addEventListener("click",function(e){
      e.preventDefault();vuelta=a;var im=a.querySelector("img");
      vi.src=a.getAttribute("href");vi.alt=im?im.alt:"";vp.textContent=a.getAttribute("data-visor");v.classList.add("abierto");vb.focus();
    })});
    vb.addEventListener("click",cerrar);v.addEventListener("click",function(e){if(e.target===v)cerrar()});
    document.addEventListener("keydown",function(e){if(!v.classList.contains("abierto"))return;if(e.key==="Escape")cerrar();if(e.key==="Tab"){e.preventDefault();vb.focus()}});
  }

  /* Formularios que arman el mensaje de WhatsApp (módulo 1) */
  Array.prototype.forEach.call(document.querySelectorAll("form.wa"),function(fm){
    var previa=fm.querySelector(".previa");
    function texto(){
      var l=[fm.getAttribute("data-saludo")];
      Array.prototype.forEach.call(fm.querySelectorAll("[data-et]"),function(c){
        var val;
        if(c.type==="checkbox"){val=c.checked?"Sí":"No"}
        else if(c.tagName==="FIELDSET"){val=Array.prototype.map.call(c.querySelectorAll("input:checked"),function(x){return x.value}).join(", ")}
        else{val=(c.value||"").trim()}
        if(c.type==="date"&&val){var p=val.split("-");val=p[2]+"/"+p[1]+"/"+p[0]}
        if(val)l.push(c.getAttribute("data-et")+": "+val);
      });
      return l.join("\n");
    }
    fm.addEventListener("input",function(){if(previa){previa.textContent=texto();previa.classList.add("ver")}});
    fm.addEventListener("submit",function(e){
      e.preventDefault();
      if(!fm.checkValidity()){fm.reportValidity();return}
      var msg=texto();
      if(fm.hasAttribute("data-lista")){agrega(fm)}
      window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");
    });
  });

  /* Lista de solicitudes (módulo 4, sin pago): vista de ejemplo de lo que vería la secretaría */
  function agrega(fm){
    var tb=document.getElementById("lista-solicitudes");if(!tb)return;
    var n=tb.querySelectorAll("tr").length+1,tr=document.createElement("tr");
    var tipo=fm.querySelector("[name=tipo]");var hoy=new Date();
    tr.innerHTML="<td>Solicitud de ejemplo "+n+"</td><td></td><td>"+hoy.toLocaleDateString("es-VE")+"</td><td>Recibida</td>";
    tr.children[1].textContent=tipo?tipo.value:"";
    tb.appendChild(tr);
  }
})();
