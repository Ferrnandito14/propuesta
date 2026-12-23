/* © 2026 Fernando Romero. Propuesta de diseño. Sin dependencias y sin servidor. */
(function(){
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* Menú del teléfono */
  var abrir=$('.abrir'),menu=$('#menu');
  if(abrir&&menu){
    abrir.addEventListener('click',function(){var v=menu.classList.toggle('ver');abrir.setAttribute('aria-expanded',v?'true':'false');abrir.textContent=v?'Cerrar':'Menú';});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('ver')){menu.classList.remove('ver');abrir.setAttribute('aria-expanded','false');abrir.textContent='Menú';abrir.focus();}});
  }

  /* Aviso de la propuesta */
  var aviso=$('#nodoAviso'),t;
  function avisar(txt){if(!aviso)return;aviso.textContent=txt;aviso.classList.add('ver');clearTimeout(t);t=setTimeout(function(){aviso.classList.remove('ver')},4800);}
  var TXT_WA='En la versión final, este mensaje llega al WhatsApp de la Cámara. En la propuesta, WhatsApp le pide elegir a quién enviarlo.';
  function abrirWA(msg){avisar(TXT_WA);window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank','noopener');}
  document.addEventListener('click',function(e){var l=e.target.closest('a[href^="https://wa.me/"]');if(l)avisar(TXT_WA);});
  $$('a[aria-disabled=true]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();avisar('Documento por recibir de la Cámara. En la versión final aquí se descarga.');});});

  /* Agenda por fecha: lo que ya pasó cambia solo a «Fecha pasada» y lo próximo va primero */
  var hoy=new Date();hoy.setHours(0,0,0,0);
  function fecha(el){var f=el.getAttribute('data-fecha');if(!f)return null;var p=f.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
  $$('.lista-agenda').forEach(function(lista){
    var fs=$$('.ficha',lista);
    fs.forEach(function(x){var d=fecha(x),e=x.getAttribute('data-estado');
      if(d&&d<hoy&&e!=='realizado'){x.setAttribute('data-estado','realizado');var t=$('[data-estado-txt]',x);if(t){t.className='estado e-realizado';t.textContent='Fecha pasada';}}});
    function grupo(x){var d=fecha(x);if(!d)return 3;return d>=hoy?0:2;}
    fs.sort(function(a,b){var ga=grupo(a),gb=grupo(b);if(ga!==gb)return ga-gb;var da=fecha(a),db=fecha(b);if(!da||!db)return 0;return ga===0?da-db:db-da;});
    fs.forEach(function(x){lista.appendChild(x);});
    var max=+lista.getAttribute('data-max')||0;
    if(max){fs.forEach(function(x,i){x.hidden=i>=max;});}
  });
  /* Filtros de la agenda */
  var chips=$$('[data-filtro]'),fichas=$$('.lista-agenda .ficha[data-estado]');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(o){o.setAttribute('aria-pressed',o===c?'true':'false')});
    var f=c.getAttribute('data-filtro'),n=0;
    fichas.forEach(function(x){var ok=f==='todos'||x.getAttribute('data-estado').indexOf(f)>-1;x.hidden=!ok;if(ok)n++;});
    var cont=$('#cuentaAgenda');if(cont)cont.textContent=n+(n===1?' actividad':' actividades');
  });});

  /* Directorio de afiliados (datos de ejemplo) */
  var dir=$('#directorio');
  if(dir){
    var A=[
      ['Comercio de ejemplo A','Comercio','Libertador','Venta de víveres al mayor y al detal.'],
      ['Industria de ejemplo B','Industria','Campo Elías','Fabricación de alimentos procesados.'],
      ['Posada de ejemplo C','Turismo','Santos Marquina','Alojamiento y paquetes turísticos.'],
      ['Productora de ejemplo D','Agro','Miranda','Hortalizas para el mercado nacional.'],
      ['Tecnología de ejemplo E','Tecnología','Libertador','Desarrollo de software y soporte.'],
      ['Servicios de ejemplo F','Servicios','Alberto Adriani','Asesoría contable y fiscal.'],
      ['Ferretería de ejemplo G','Comercio','Alberto Adriani','Materiales de construcción y ferretería.'],
      ['Lácteos de ejemplo H','Industria','Rangel','Quesos y derivados de la leche.'],
      ['Agencia de ejemplo I','Turismo','Libertador','Excursiones al páramo y a la Sierra Nevada.'],
      ['Cooperativa de ejemplo J','Agro','Rangel','Papa, zanahoria y fresas de temporada.'],
      ['Imprenta de ejemplo K','Servicios','Campo Elías','Impresión comercial y publicitaria.'],
      ['Clínica de equipos de ejemplo L','Tecnología','Alberto Adriani','Reparación de equipos y redes.']
    ];
    var q=$('#bTexto'),s=$('#bSector'),m=$('#bMunicipio'),out=$('#listaAfiliados'),cuenta=$('#cuentaAfiliados');
    function norm(x){return x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
    function pintar(){
      var tq=norm(q.value.trim()),ts=s.value,tm=m.value;
      var r=A.filter(function(a){return (!ts||a[1]===ts)&&(!tm||a[2]===tm)&&(!tq||norm(a.join(' ')).indexOf(tq)>-1)});
      out.innerHTML='';
      if(!r.length){out.innerHTML='<div class="vacio" style="grid-column:1/-1">No hay afiliados con esa búsqueda. Pruebe con otro sector o municipio.</div>';}
      r.forEach(function(a){
        var d=document.createElement('article');d.className='afiliado';
        d.innerHTML='<span class="sector"></span><h3></h3><p></p><p class="nota"></p>';
        d.querySelector('.sector').textContent=a[1];d.querySelector('h3').textContent=a[0];
        d.querySelectorAll('p')[0].textContent=a[3];d.querySelectorAll('p')[1].textContent='Municipio '+a[2]+' · Dato de ejemplo';
        out.appendChild(d);
      });
      cuenta.textContent=r.length+(r.length===1?' afiliado':' afiliados')+' de ejemplo';
    }
    [q,s,m].forEach(function(e){e.addEventListener('input',pintar)});
    pintar();
  }

  /* Formularios que arman el mensaje de WhatsApp */
  function val(f,n){var e=f.elements[n];if(!e)return '';if(e.length&&!e.tagName){for(var i=0;i<e.length;i++)if(e[i].checked)return e[i].value;return ''}return (e.value||'').trim();}
  $$('form[data-wa]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var err=$('.error',f),falta=[];
      $$('[required]',f).forEach(function(c){var v=c.type==='radio'?val(f,c.name):c.value.trim();if(!v){var l=f.querySelector('label[for="'+c.id+'"]')||c.closest('fieldset')&&c.closest('fieldset').querySelector('legend');var tx=l?l.textContent.replace('*','').trim():c.name;if(falta.indexOf(tx)<0)falta.push(tx);}});
      if(falta.length){err.textContent='Falta: '+falta.join(', ')+'.';var p=$$('[required]',f).filter(function(c){return c.type==='radio'?!val(f,c.name):!c.value.trim()})[0];if(p)p.focus();return;}
      err.textContent='';
      var tipo=f.getAttribute('data-wa'),msg;
      if(tipo==='afiliacion'){
        msg='Hola, quiero afiliar mi empresa a la Cámara de Comercio e Industria del Estado Mérida.\n\n'+
          'Empresa: '+val(f,'empresa')+'\nRIF: '+val(f,'rif')+'\nSector: '+val(f,'sector')+
          '\nPersona de contacto: '+val(f,'contacto')+requisitos()+'\n\n¿Me indican la cuota y a dónde envío las copias de los requisitos?';
      }else{
        var arch=f.elements.comprobante&&f.elements.comprobante.files[0];
        msg='Hola, quiero inscribirme en: '+val(f,'actividad')+'.\n\n'+
          'Nombre: '+val(f,'nombre')+'\nEmpresa: '+(val(f,'empresa')||'Sin empresa')+'\n¿Afiliado solvente?: '+val(f,'afiliado')+
          '\nForma de pago: '+val(f,'pago')+(val(f,'referencia')?'\nReferencia: '+val(f,'referencia'):'')+
          (arch?'\nComprobante: lo adjunto en este chat ('+arch.name+').':'');
        var lista=$('#listaInscritos');
        if(lista){var vieja=lista.querySelector('tr.mia');if(vieja)lista.removeChild(vieja);var tr=document.createElement('tr');tr.className='mia';tr.innerHTML='<td></td><td></td><td><span class="estado e-curso">Por verificar</span></td>';tr.children[0].textContent=val(f,'nombre')+' (usted, solo en este navegador)';tr.children[1].textContent=val(f,'pago');lista.appendChild(tr);}
      }
      abrirWA(msg);
    });
  });
  /* Requisitos que la empresa marca como listos */
  function requisitos(){var t=$$('[data-req]'),si=t.filter(function(c){return c.checked}),no=t.filter(function(c){return !c.checked}),n=function(l){return l.map(function(c){return c.getAttribute('data-req')}).join(', ')};
    if(!si.length)return '';return '\nYa tengo: '+n(si)+'.'+(no.length?'\nMe falta: '+n(no)+'.':'');}
  $$('[data-lista-ayuda]').forEach(function(p){p.hidden=false;});
  var comp=$('#comprobante');
  if(comp){comp.addEventListener('change',function(){var n=$('#nombreComprobante');n.textContent=comp.files[0]?'Archivo listo: '+comp.files[0].name+'. En la propuesta no se sube a ningún servidor.':'';});}
})();
