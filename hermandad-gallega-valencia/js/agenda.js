/* Agenda de la propuesta. Los eventos con ej:true son de ejemplo; los demás salen de las noticias publicadas en hermandadgallega.net. */
(function(){
  var EV=[
    {id:"musica-tasca",d:"2026-12-19",dia:"19",mes:"dic",t:"Noche de música en vivo en la Tasca Rías de Galicia",estado:"anunciado",cat:"Tasca",lugar:"Tasca Rías de Galicia",ej:true,
     txt:"La Tasca tiene música en vivo las noches de los fines de semana. Aquí iría el artista de esa noche, la hora y si hace falta reservar.",enlace:"tasca/#reservar",enlaceTxt:"Reservar mesa"},
    {id:"navidad-club",d:"2026-12-20",dia:"20",mes:"dic",t:"Fiesta de Navidad del club",estado:"anunciado",cat:"Club",lugar:"Áreas sociales del club",ej:true,
     txt:"El club ya ha recibido la Navidad con música, luces y fuegos artificiales. Esta ficha muestra cómo se anunciaría la de este año, con programa, hora y acceso de invitados."},
    {id:"padel-navidad",d:"2026-12-07",dia:"7",mes:"dic",t:"Copa Navidad de Pádel HGV 2026",estado:"encurso",cat:"Deportes",lugar:"Canchas de pádel",ej:true,
     txt:"La edición de 2025 fue la sexta y arrancó con más de 100 atletas en 7 categorías. La de 2026 se mostraría así, con cuadros y resultados por categoría."},
    {id:"escuelas-2027",d:"2027-01-11",dia:"11",mes:"ene",t:"Inscripciones de las escuelas deportivas 2027",estado:"inscripcion",cat:"Deportes",lugar:"Secretaría de Deporte",ej:true,
     txt:"Ajedrez, baloncesto, béisbol menor, karate, natación, patinaje artístico, voleibol y más. Requisitos y costos por confirmar con el club.",enlace:"deportes/#inscribirse",enlaceTxt:"Pedir información"},
    {id:"aires-da-terra",d:"2027-03-20",dia:"20",mes:"mar",t:"Aniversario de la Agrupación Folklórica Aires da Terra",estado:"anunciado",cat:"Cultura",lugar:"Salón Balaídos",ej:true,
     txt:"Aires da Terra nació en marzo de 1981. Aquí iría la semana de aniversario con muiñeiras, gaita y pandereta, y los horarios de cada presentación."},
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
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  /* Franja de lo próximo */
  var fr=document.getElementById("franja-lista");
  if(fr){
    fr.innerHTML=EV.filter(function(e){return e.estado!=="realizado"}).sort(function(a,b){return a.d<b.d?-1:1}).map(function(e){
      return '<a href="'+raiz+'agenda/#'+e.id+'">'+esc(e.dia+" "+e.mes)+' · '+esc(e.t)+(e.ej?' (ejemplo)':'')+'</a>';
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
        '<span class="estado '+e.estado+'">'+NOMBRE[e.estado]+'</span> '+(e.ej?'<span class="marca-ej">Fecha de ejemplo</span>':'')+
        '<h3>'+esc(e.t)+'</h3><p class="meta">'+esc(e.cat)+' · '+esc(e.lugar)+'</p>'+
        '<details><summary>Ver ficha</summary><p style="margin-top:8px">'+esc(e.txt)+'</p>'+
        (e.enlace?'<p><a href="'+raiz+e.enlace+'">'+esc(e.enlaceTxt)+'</a></p>':'')+
        (e.fuente?'<p class="meta">Fuente: <a href="'+e.fuente+'" rel="noopener">noticia en hermandadgallega.net</a></p>':'')+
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
  if(location.hash){var el=document.getElementById(location.hash.slice(1));if(el){var d=el.querySelector("details");if(d)d.open=true;el.scrollIntoView()}}
})();
