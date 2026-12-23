/* © 2026 Fernando Romero. Propuesta de diseño para el Salón de Fiesta La Chinita. */
(function(){
  'use strict';
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var quieto=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menú en teléfono */
  var menuBtn=$('.menu-btn'),menu=$('#menu');
  menuBtn.addEventListener('click',function(){
    var abre=menuBtn.getAttribute('aria-expanded')!=='true';
    menuBtn.setAttribute('aria-expanded',abre);menu.classList.toggle('abierto',abre);
  });
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){menuBtn.setAttribute('aria-expanded','false');menu.classList.remove('abierto');});});

  /* Carrusel de portada */
  var slides=$$('[data-slide]'),puntos=$('.puntos'),actual=0,timer=null;
  function ver(i){
    actual=(i+slides.length)%slides.length;
    slides.forEach(function(s,k){s.classList.toggle('activo',k===actual);s.setAttribute('aria-hidden',k===actual?'false':'true');});
    $$('button:not(.pausa)',puntos).forEach(function(b,k){b.setAttribute('aria-current',k===actual?'true':'false');});
  }
  slides.forEach(function(s,k){
    var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Foto '+(k+1)+' de '+slides.length);
    b.addEventListener('click',function(){ver(k);reiniciar();});puntos.insertBefore(b,$('#pausa'));
  });
  var pausa=$('#pausa'),pausado=quieto;
  function reiniciar(){clearInterval(timer);if(!pausado)timer=setInterval(function(){ver(actual+1)},7000);}
  function marcarPausa(){pausa.setAttribute('aria-pressed',pausado);pausa.textContent=pausado?'Reanudar':'Pausar';}
  pausa.addEventListener('click',function(){pausado=!pausado;marcarPausa();reiniciar();});
  var caja=$('.carrusel');
  caja.addEventListener('mouseenter',function(){clearInterval(timer)});caja.addEventListener('mouseleave',reiniciar);
  caja.addEventListener('focusin',function(){clearInterval(timer)});caja.addEventListener('focusout',reiniciar);
  marcarPausa();ver(0);reiniciar();

  /* Visor de fotos */
  var visor=$('#visor'),grupo=[],pos=0;
  function pintarVisor(){
    var el=grupo[pos],img=el.querySelector('img'),pie=el.querySelector('.foto-pie'),vi=$('#visorImg');
    vi.src=img.currentSrc||img.src;vi.alt=img.alt;
    $('#visorPie').textContent=pie?pie.textContent:'';
    $('#visorCont').textContent=(pos+1)+' de '+grupo.length;
  }
  $$('.galeria button.foto').forEach(function(b){
    b.addEventListener('click',function(){
      grupo=$$('button.foto',b.parentElement);pos=grupo.indexOf(b);pintarVisor();
      if(visor.showModal)visor.showModal();else visor.setAttribute('open','');
    });
  });
  $('#visorPrev').addEventListener('click',function(){pos=(pos-1+grupo.length)%grupo.length;pintarVisor();});
  $('#visorSig').addEventListener('click',function(){pos=(pos+1)%grupo.length;pintarVisor();});
  $('#visorCerrar').addEventListener('click',function(){visor.close?visor.close():visor.removeAttribute('open');});
  visor.addEventListener('click',function(e){if(e.target===visor)visor.close();});
  visor.addEventListener('keydown',function(e){if(e.key==='ArrowRight')$('#visorSig').click();if(e.key==='ArrowLeft')$('#visorPrev').click();});

  /* Calendario de fechas libres (ocupadas de ejemplo) */
  var MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var AÑO=2027,mes=0,elegida=null;
  var fFecha=$('#fFecha');
  function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function deIso(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
  function largo(d){return DIAS[d.getDay()]+' '+d.getDate()+' de '+MESES[d.getMonth()].toLowerCase()+' de '+d.getFullYear()}
  /* Ocupadas de ejemplo: reparto fijo, sobre todo viernes y sábados */
  function ocupadaEjemplo(d){
    var dia=d.getDay(),n=(d.getDate()*7+d.getMonth()*13)%10;
    if(dia===6)return n<6;
    if(dia===5)return n<3;
    if(dia===0)return n<2;
    return n===0&&d.getDate()%4===0;
  }
  function pintarCal(){
    $('#calMes').textContent=MESES[mes]+' '+AÑO;
    $('#calPrev').disabled=mes===0;$('#calSig').disabled=mes===11;
    var g=$('#calGrid');g.innerHTML='';
    var primero=new Date(AÑO,mes,1),vacios=(primero.getDay()+6)%7,total=new Date(AÑO,mes+1,0).getDate();
    for(var v=0;v<vacios;v++)g.appendChild(document.createElement('span'));
    for(var d=1;d<=total;d++){
      var f=new Date(AÑO,mes,d),b=document.createElement('button'),oc=ocupadaEjemplo(f);
      b.type='button';b.textContent=d;b.dataset.f=iso(f);
      b.setAttribute('aria-label',largo(f)+(oc?', ocupada (ejemplo)':', libre'));
      if(oc){b.className='ocupada';b.setAttribute('aria-disabled','true');}
      if(elegida===iso(f)){b.classList.add('elegida');b.setAttribute('aria-pressed','true');}
      g.appendChild(b);
    }
  }
  $('#calGrid').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||b.classList.contains('ocupada'))return;
    elegida=b.dataset.f;fFecha.value=elegida;pintarCal();armar();
    var out=$('#calElegida');out.innerHTML='';
    out.appendChild(document.createTextNode('Elegiste el '+largo(deIso(elegida))+'. '));
    var a=document.createElement('a');a.href='#cotizar';a.textContent='Seguir con la cotización';out.appendChild(a);
    /* Compartir la fecha con la familia o guardarla en el teléfono */
    var ac=document.createElement('span');ac.className='cal-acciones';
    var c=document.createElement('a');c.target='_blank';c.rel='noopener';c.textContent='Consultarla con la familia';
    c.href='https://wa.me/?text='+encodeURIComponent('¿Qué les parece el '+largo(deIso(elegida))+' para la fiesta en el Salón La Chinita? Miren el salón aquí: '+location.href.split('#')[0]);
    var g=document.createElement('a'),d2=deIso(elegida);d2.setDate(d2.getDate()+1);
    g.textContent='Guardar en mi calendario';g.download='fiesta-la-chinita.ics';
    g.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//La Chinita//Fecha//ES','BEGIN:VEVENT','UID:'+elegida+'@la-chinita','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;VALUE=DATE:'+elegida.replace(/-/g,''),'DTEND;VALUE=DATE:'+iso(d2).replace(/-/g,''),'SUMMARY:Posible fecha de la fiesta, Salón La Chinita','DESCRIPTION:Falta confirmarla con el salón.','END:VEVENT','END:VCALENDAR'].join('\r\n'));
    ac.appendChild(c);ac.appendChild(g);out.appendChild(ac);
  });
  $('#calPrev').addEventListener('click',function(){if(mes>0){mes--;pintarCal();}});
  $('#calSig').addEventListener('click',function(){if(mes<11){mes++;pintarCal();}});
  pintarCal();

  /* Cotización: arma el mensaje de WhatsApp */
  var form=$('#formCotizar'),vista=$('#vistaMsg'),err=$('#formError');
  var hoy=new Date();fFecha.min=iso(hoy)>'2027-01-01'?iso(hoy):'2027-01-01';fFecha.max='2027-12-31';
  function mensaje(){
    var tipo=$('#fTipo').value,fecha=fFecha.value,inv=$('#fInvitados').value.trim(),paq=$('#fPaquete').value,nom=$('#fNombre').value.trim();
    var extras=$$('input[name=extra]:checked',form).map(function(c){return c.value.charAt(0).toLowerCase()+c.value.slice(1)});
    var l=['Hola, quiero cotizar un evento en el Salón La Chinita.'];
    l.push('Tipo de evento: '+(tipo||'por definir'));
    l.push('Fecha: '+(fecha?largo(deIso(fecha)):'por definir'));
    l.push('Invitados: '+(inv||'por definir'));
    l.push('Paquete: '+(paq||'aún no sé'));
    if(extras.length)l.push('Quiero sumar: '+(extras.length>1?extras.slice(0,-1).join(', ')+' y '+extras[extras.length-1]:extras[0]));
    if(nom)l.push('Mi nombre: '+nom);
    l.push('¿Está libre esa fecha y qué incluye?');
    return l.join('\n');
  }
  function armar(){vista.textContent=mensaje();}
  form.addEventListener('input',armar);form.addEventListener('change',function(){
    if(fFecha.value&&fFecha.value.slice(0,4)==='2027'){var fd=deIso(fFecha.value);mes=fd.getMonth();if(ocupadaEjemplo(fd)){elegida=null;err.textContent='Ese día aparece ocupado en el calendario de ejemplo. Elige otro o pregúntale al salón.';err.hidden=false;}else{elegida=fFecha.value;err.hidden=true;}pintarCal();}
    armar();
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!$('#fTipo').value&&!fFecha.value){err.textContent='Elige al menos el tipo de evento o la fecha.';err.hidden=false;$('#fTipo').focus();return;}
    if(fFecha.value&&ocupadaEjemplo(deIso(fFecha.value))){err.textContent='Ese día aparece ocupado en el calendario de ejemplo. Elige otro o pregúntale al salón.';err.hidden=false;fFecha.setAttribute('aria-invalid','true');fFecha.focus();return;}
    if(fFecha.value&&(fFecha.value<fFecha.min||fFecha.value>fFecha.max)){err.textContent='Elige una fecha de 2027: es la agenda que está abierta.';err.hidden=false;fFecha.setAttribute('aria-invalid','true');fFecha.focus();return;}
    err.hidden=true;fFecha.removeAttribute('aria-invalid');
    window.open('https://wa.me/?text='+encodeURIComponent(mensaje()),'_blank','noopener');
  });
  $$('[data-paquete]').forEach(function(a){a.addEventListener('click',function(){$('#fPaquete').value=a.dataset.paquete;if(a.dataset.paquete==='Plan 15 años')$('#fTipo').value='15 años';armar();});});
  armar();

  /* Botón flotante: se esconde cuando el formulario está a la vista */
  var flota=$('.flota');
  if('IntersectionObserver' in window){
    var vis={};
    var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting});flota.classList.toggle('oculta',!!(vis.cotizar||vis.inicio));},{threshold:.15});
    io.observe($('#cotizar'));io.observe($('#inicio'));
  }

})();
