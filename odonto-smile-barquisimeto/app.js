/* © 2026 Fernando Romero. Propuesta Odonto Smile Barquisimeto.
   Promociones con estado calculado por fecha y solicitud de cita que arma el mensaje de WhatsApp. */
(function(){
  var DIA=864e5;
  var hoy=new Date();hoy.setHours(0,0,0,0);
  var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var DCORTO=['dom','lun','mar','mié','jue','vie','sáb'];
  function sumar(n){return new Date(hoy.getTime()+n*DIA)}
  function leer(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
  function corta(d){return d.getDate()+' '+MESES[d.getMonth()].slice(0,3)+'.'}
  function larga(d){return DIAS[d.getDay()]+' '+d.getDate()+' de '+MESES[d.getMonth()]}
  function $(s,c){return (c||document).querySelector(s)}
  function $$(s,c){return [].slice.call((c||document).querySelectorAll(s))}

  /* 1. Promociones: estado según la fecha de fin y orden */
  var vigentes=[];
  $$('.ticket').forEach(function(t){
    var fin=t.dataset.fin==='auto'?sumar(6):t.dataset.fin==='pasada'?sumar(-1):leer(t.dataset.fin);
    var ini=t.dataset.ini==='auto'?sumar(-1):(t.dataset.ini?leer(t.dataset.ini):null);
    var ff=$('[data-fecha-fin]',t),fi=$('[data-fecha-ini]',t);
    if(ff)ff.textContent=t.classList.contains('promo')?corta(fin):larga(fin);
    if(fi&&ini)fi.textContent=larga(ini);
    var quedan=Math.round((fin-hoy)/DIA);
    var est=$('[data-estado]',t),q=$('[data-quedan]',t);
    if(quedan<0){
      est.textContent='Vencida';est.className='estado vencida';t.classList.add('es-vencida');
      q.textContent='Vencida';
    }else{
      est.textContent=quedan<=2?'Vence pronto':'Vigente';
      est.className='estado'+(quedan<=2?' pronto':'');
      q.textContent=quedan===0?'Último día: hoy':quedan===1?'Queda 1 día':'Quedan '+quedan+' días';
      var tit=$('.ticket-t',t).textContent.trim();
      if(vigentes.indexOf(tit)<0)vigentes.push(tit);
    }
  });
  var lista=$('#listaPromos');
  if(lista)$$('.ticket',lista).filter(function(t){return t.classList.contains('es-vencida')}).forEach(function(t){lista.appendChild(t)});

  /* 2. Opciones de la cita */
  var opPromo=$('#opPromo');
  if(!vigentes.length&&opPromo){var fp=opPromo.closest('fieldset');if(fp)fp.hidden=true}
  vigentes.forEach(function(v){
    var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.dataset.v=v;b.textContent=v;
    opPromo.insertBefore(b,opPromo.firstChild);
  });
  var dias=$('#dias');
  /* Próximos 7 días con atención posible: sin domingos ni feriados nacionales de fecha fija (LOTTT) */
  var FERIADOS=['01-01','04-19','05-01','06-24','07-05','07-24','10-12','12-24','12-25','12-31'];
  function feriado(d){var m=('0'+(d.getMonth()+1)).slice(-2),dd=('0'+d.getDate()).slice(-2);return FERIADOS.indexOf(m+'-'+dd)>=0}
  for(var i=1,n=0;n<7&&i<30;i++){
    var d=sumar(i);if(d.getDay()===0||feriado(d))continue;n++;
    var b=document.createElement('button');
    b.type='button';b.setAttribute('aria-pressed','false');b.dataset.v=(i===1?'mañana, ':'el ')+larga(d);
    b.setAttribute('aria-label',(i===1?'mañana, ':'')+larga(d));
    b.innerHTML=DCORTO[d.getDay()]+'<b>'+d.getDate()+'</b>'+MESES[d.getMonth()].slice(0,3);
    dias.appendChild(b);
  }

  var sel={trat:null,promo:null,dia:null,turno:null,pago:null,nivel:null};
  function marcar(grupo,valor){
    var g=$('[data-grupo="'+grupo+'"]');if(!g)return;
    $$('button',g).forEach(function(b){var on=b.dataset.v===valor;b.setAttribute('aria-pressed',on?'true':'false')});
    sel[grupo]=valor;armar();
  }
  $$('[data-grupo]').forEach(function(g){
    g.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      var grupo=g.dataset.grupo;
      if(b.getAttribute('aria-pressed')==='true'){b.setAttribute('aria-pressed','false');sel[grupo]=null;armar();return}
      marcar(grupo,b.dataset.v);
    });
  });
  $$('[data-promo-elegir]').forEach(function(a){a.addEventListener('click',function(){marcar('promo',a.dataset.promoElegir)})});
  $$('[data-trat-elegir]').forEach(function(a){a.addEventListener('click',function(){marcar('trat',a.dataset.tratElegir)})});
  var nombre=$('#nombre');nombre.addEventListener('input',armar);

  function armar(){
    var n=nombre.value.trim();
    var m='Hola'+(n?', soy '+n:'')+'. Quiero pedir una cita';
    m+=sel.trat?' para '+(sel.trat==='Una evaluación, no sé qué necesito'?'una evaluación':sel.trat.toLowerCase())+'.':'.';
    if(sel.promo)m+='\nVengo por la promoción «'+sel.promo+'».';
    if(sel.dia)m+='\nPrefiero '+sel.dia+(sel.turno?', '+sel.turno:'')+'.';
    else if(sel.turno)m+='\nPrefiero '+sel.turno+'.';
    var cs=/Cashea/.test(sel.pago||'');$('#pasoNivel').hidden=!cs;if(sel.pago)m+='\nPensaba pagar '+sel.pago+(cs&&sel.nivel?', soy nivel '+sel.nivel+'. ¿De cuánto sería la inicial?':'.');
    m+='\n¿Qué disponibilidad tienen?';
    $('#mensaje').textContent=m;
    var listo=sel.trat&&sel.dia;
    var faltan=[];if(!sel.trat)faltan.push('el tratamiento');if(!sel.dia)faltan.push('el día');
    $('#falta').textContent=listo?'':'Elige '+faltan.join(' y ')+' para enviar.';
    var a=$('#enviar');
    a.href='https://wa.me/?text='+encodeURIComponent(m);
    a.setAttribute('aria-disabled',listo?'false':'true');
    if(listo)a.removeAttribute('tabindex');else a.setAttribute('tabindex','-1');
  }
  $('#enviar').addEventListener('click',function(e){if(this.getAttribute('aria-disabled')==='true')e.preventDefault()});
  armar();
  $('#formCita').addEventListener('submit',function(e){e.preventDefault()});

  /* 3. Botón flotante: aparece al bajar, se esconde en la sección de cita */
  var flota=$('#flota'),portada=$('#inicio'),cita=$('#cita');
  if('IntersectionObserver' in window){
    var enPortada=true,enCita=false;
    function ver(){flota.classList.toggle('ver',!enPortada&&!enCita)}
    new IntersectionObserver(function(e){enPortada=e[0].isIntersecting;ver()}).observe(portada);
    new IntersectionObserver(function(e){enCita=e[0].isIntersecting;ver()},{rootMargin:'0px 0px -30% 0px'}).observe(cita);
  }
})();
