/* Agenda de la propuesta. pc:true = evento real con fecha por confirmar. Los demás salen de la web del club, su Instagram o la prensa (fuenteTxt). */
(function(){
  var EV=[
    {id:"fiesta-celeste",d:"2026-12-18",dia:"18",mes:"dic",t:"Fiesta Celeste del fútbol",estado:"anunciado",cat:"Deportes",lugar:"Salón de Usos Múltiples",
     txt:"Fiesta de fin de año de la familia del fútbol del club, a las 5:30 p.m.",fuente:"ig",fuenteTxt:"Fuente: afiche publicado en Instagram @hermandadg_val el 11 de diciembre de 2026.",img:"afiche-fiesta-celeste",iw:640,ih:801,alt:"Afiche de la Fiesta Celeste del 18 de diciembre"},
    {id:"fin-de-ano-tasca",d:"2026-12-30",dia:"",mes:"fin de año",t:"Gran Fiesta de Fin de Año en la Tasca Rías de Galicia",estado:"anunciado",cat:"Tasca",lugar:"Tasca Rías de Galicia",pc:true,hasta:"2026-12-31",
     txt:"Anunciada por el club en diciembre. Fecha y entradas por confirmar.",fuente:"ig",fuenteTxt:"Fuente: publicación en Instagram @hermandadgallegaoficial del 9 de diciembre de 2026.",enlace:"tasca/#reservar",enlaceTxt:"Reservar mesa"},
    {id:"cierre-cultural",d:"2026-12-10",dia:"",mes:"dic",t:"Cierre cultural: Aires da Terra y Flamenco",estado:"anunciado",cat:"Cultura",lugar:"Plaza de los Gallegos Ilustres",pc:true,hasta:"2026-12-17",
     txt:"Jueves a las 7:30 p.m., entrada libre para socios y público en general. El afiche no trae el día del mes.",fuente:"ig",fuenteTxt:"Fuente: afiche publicado en Instagram @hermandadgallegaoficial el 7 de diciembre de 2026.",img:"afiche-cierre-cultural",iw:540,ih:960,alt:"Afiche del cierre cultural Aires da Terra y Flamenco"},
    {id:"tenis-navidad",d:"2026-11-10",dia:"10",mes:"nov",t:"Copa Navidad de Tenis 2026",estado:"encurso",cat:"Deportes",lugar:"Canchas de tenis",
     txt:"Torneo de fin de año en las canchas del club. Arrancó en noviembre; fecha de cierre por confirmar.",fuente:"ig",fuenteTxt:"Fuente: publicación en Instagram @hermandadgallegaoficial del 10 de noviembre de 2026.",img:"copa-navidad-tenis",iw:480,ih:480,alt:"Pieza de la Copa Navidad de tenis 2026"},
    {id:"copa-baloncesto",d:"2026-12-21",dia:"21",mes:"dic",t:"Final de la Copa Navidad de Baloncesto",estado:"realizado",cat:"Deportes",lugar:"Canchas del club",
     txt:"Seis categorías y más de 24 equipos.",fuente:"https://www.instagram.com/p/DhNMIcxGPdi/",fuenteTxt:"Fuente: Instagram @hermandadgallegaoficial, 21 de diciembre de 2026.",img:"copa-navidad-baloncesto",iw:1200,ih:897,alt:"Equipo de baloncesto adulto con el trofeo"},
    {id:"finales-bolas",d:"2026-12-10",dia:"10",mes:"dic",t:"Finales de bolas criollas",estado:"realizado",cat:"Deportes",lugar:"Canchas de bolas criollas",
     txt:"Campeones: Valkirias en femenino y Vikingos en masculino. El 11 de diciembre hubo celebración junto al Salón Balaídos.",fuente:"https://www.instagram.com/p/Dg-g6nMGCmK/",fuenteTxt:"Fuente: Instagram @hermandadgallegaoficial, 15 de diciembre de 2026.",img:"bolas-criollas-femenino",iw:1200,ih:900,alt:"Equipo femenino de bolas criollas"},
    {id:"concierto-salsa",d:"2026-12-05",dia:"5",mes:"dic",t:"Concierto de salsa en el club",estado:"realizado",cat:"Club",lugar:"Sede del club",
     txt:"Noche de salsa en vivo. El club publicó cómo se vivió el 7 de diciembre.",fuente:"ig",fuenteTxt:"Fuente: Instagram @hermandadgallegaoficial, 7 de diciembre de 2026."},
    {id:"capilla",d:"2026-10-25",dia:"25",mes:"oct",t:"Primera piedra de la capilla del club",estado:"realizado",cat:"Fe y tradición",lugar:"Club",
     txt:"Tras la misa mensual del club se colocó la primera piedra de la Capilla de la Hermandad.",fuente:"https://fm.uc.edu.ve/2026/11/04/hermandad-gallega-de-valencia-iniciara-construccion-de-su-capilla/13/",fuenteTxt:"Fuente: Universitaria 104.5 FM (Universidad de Carabobo), 4 de noviembre de 2026."},
    {id:"deporcampus",d:"2026-07-20",dia:"20",mes:"jul",t:"DeporCampus 2026 del Deportivo de La Coruña",estado:"realizado",cat:"Deportes",lugar:"Canchas del club",
     txt:"Del 20 al 24 de julio, más de 70 niños entrenaron con el campus del Deportivo de La Coruña, junto a la Hermandad de Caracas.",fuente:"http://noticiasenvenezuela.com/deporcampus-2026-finalizo-en-la-hermandad-gallega-de-valencia/",fuenteTxt:"Fuente: Noticias en Venezuela, julio de 2026."},
    {id:"ramos-2026",d:"2026-03-29",dia:"",mes:"2026",t:"Bendición de las palmas en el Salón Balaídos",estado:"realizado",cat:"Fe y tradición",lugar:"Salón Balaídos",
     txt:"El club abrió la Semana Santa con la bendición de las palmas y la misa en el Salón Balaídos. Asistieron más de 120 personas.",fuente:"https://hermandadgallega.net/post.php?p=196"},
    {id:"padel-2025",d:"2025-11-24",dia:"24",mes:"nov 2025",t:"6ta. Copa Navidad de Pádel HGV",estado:"realizado",cat:"Deportes",lugar:"Canchas de pádel",
     txt:"Más de 100 atletas inscritos en 7 categorías: masculina 6ta., 5ta., 4ta. y +50; femenina 6ta. y 5ta.; mixta Suma 11.",fuente:"https://hermandadgallega.net/post.php?p=194"},
    {id:"uam-2025",d:"2025-11-24",dia:"24",mes:"nov 2025",t:"Copa Arturo Michelena 2025 de mamás futboleras",estado:"realizado",cat:"Deportes",lugar:"Club",
     txt:"Cuatro equipos en todos contra todos, con el equipo local Mamás Celestes. Los dos primeros jugaron la gran final.",fuente:"https://hermandadgallega.net/post.php?p=195"},
    {id:"asofut-2025",d:"2025-04-12",dia:"12",mes:"abr 2025",t:"1er. Gran Festival 2025 de la Asociación de Fútbol de Carabobo",estado:"realizado",cat:"Deportes",lugar:"Cancha Manuel Freire y dos terrenos más",
     txt:"Más de 90 equipos y 48 partidos en los tres terrenos del complejo deportivo, el 12 y 13 de abril.",fuente:"https://hermandadgallega.net/post.php?p=189"}
  ];
  var NOMBRE={anunciado:"Anunciado",inscripcion:"Inscripción abierta",encurso:"En curso",realizado:"Realizado"};
  var raiz=document.documentElement.getAttribute("data-raiz")||"";
  /* Estado según la fecha de hoy: lo anunciado con fecha ya pasada se muestra como realizado */
  var hoy=new Date(),h=hoy.getFullYear()+"-"+("0"+(hoy.getMonth()+1)).slice(-2)+"-"+("0"+hoy.getDate()).slice(-2);
  EV.forEach(function(e){
    if(e.ej||e.estado==="realizado"||e.estado==="encurso")return;
    var limite=e.pc?e.hasta:e.d;
    if(limite&&limite<h){e.estado="realizado";e.auto=true}
  });
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  /* Franja de lo próximo */
  var fr=document.getElementById("franja-lista");
  if(fr){
    fr.innerHTML=EV.filter(function(e){return e.estado!=="realizado"}).sort(function(a,b){return a.d<b.d?-1:1}).map(function(e){
      return '<a href="'+raiz+'agenda/#'+e.id+'">'+esc(e.estado==="encurso"?"Desde "+e.dia+" "+e.mes:(e.dia+" "+e.mes).trim())+' · '+esc(e.t)+(e.estado==="encurso"?" (cierre por confirmar)":"")+(e.ej?' (ejemplo)':'')+(e.pc?' (fecha por confirmar)':'')+'</a>';
    }).join("");
  }

  /* Lista de la agenda */
  var lista=document.getElementById("agenda-lista");
  if(!lista)return;
  function pinta(filtro){
    var orden=EV.slice().sort(function(a,b){
      var ra=a.estado==="realizado",rb=b.estado==="realizado";
      if(ra!==rb)return ra?1:-1;
      return ra?(a.d<b.d?1:-1):(a.d<b.d?-1:1);
    });
    lista.innerHTML=orden.filter(function(e){return filtro==="todos"||e.estado===filtro}).map(function(e){
      return '<article class="evento" id="'+e.id+'"><div class="fecha"><b>'+esc(e.dia||"·")+'</b><span>'+esc(e.mes)+'</span></div><div class="info">'+
        '<span class="estado '+e.estado+'">'+(e.auto?'Ya pasó':NOMBRE[e.estado])+'</span> '+(e.ej?'<span class="marca-ej">Fecha de ejemplo</span>':'')+(e.pc?'<span class="marca-ej">Fecha por confirmar</span>':'')+
        '<h3>'+esc(e.t)+'</h3><p class="meta">'+esc(e.cat)+' · '+esc(e.lugar)+'</p>'+
        '<details><summary>Ver ficha</summary><p style="margin-top:8px">'+esc(e.txt)+'</p>'+
        (e.enlace?'<p><a href="'+raiz+e.enlace+'">'+esc(e.enlaceTxt)+'</a></p>':'')+
        (e.img?'<img src="'+raiz+'f/'+e.img+'.webp" alt="'+esc(e.alt)+'" width="'+e.iw+'" height="'+e.ih+'" loading="lazy" class="afiche">':'')+
        (e.fuente?'<p class="meta">'+(/^https?:/.test(e.fuente)&&e.fuente.indexOf("hermandadgallega.net")<0?'<a href="'+e.fuente+'" rel="noopener">'+esc(e.fuenteTxt)+'</a>':esc(e.fuenteTxt||"Nota original en la web del club."))+'</p>':'')+
        '</details></div></article>';
    }).join("")||'<p>No hay eventos con ese estado.</p>';
  }
  var botones=document.querySelectorAll("[data-filtro]");
  Array.prototype.forEach.call(botones,function(b){
    b.addEventListener("click",function(){
      Array.prototype.forEach.call(botones,function(x){x.setAttribute("aria-pressed","false")});
      b.setAttribute("aria-pressed","true");pinta(b.getAttribute("data-filtro"));
    });
  });
  pinta("todos");
  function abre(){if(!location.hash)return;var el=document.getElementById(location.hash.slice(1));if(el){var d=el.querySelector("details");if(d)d.open=true;el.scrollIntoView()}}
  abre();window.addEventListener("hashchange",abre);
})();
