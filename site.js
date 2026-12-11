(function(){
var d=document,w=window;
var reduz=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}

/* menu mobile */
var b=$('.menu-btn'),m=$('#menu');
if(b&&m){
  b.addEventListener('click',function(){var o=m.classList.toggle('aberto');b.setAttribute('aria-expanded',o?'true':'false')});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('aberto')){m.classList.remove('aberto');b.setAttribute('aria-expanded','false');b.focus()}});
  $$('a',m).forEach(function(a){a.addEventListener('click',function(){m.classList.remove('aberto');b.setAttribute('aria-expanded','false')})});
}

/* barra de progresso, cabecalho e botao de voltar ao topo */
var prog=d.createElement('div');prog.className='progresso';prog.setAttribute('aria-hidden','true');d.body.appendChild(prog);
var topo=$('.topo');
var tb=d.createElement('button');tb.type='button';tb.className='topo-btn';tb.setAttribute('aria-label','Voltar ao topo');
tb.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
tb.addEventListener('click',function(){w.scrollTo({top:0,behavior:reduz?'auto':'smooth'})});
d.body.appendChild(tb);
var tick=false;
function onScroll(){
  if(tick)return;tick=true;
  w.requestAnimationFrame(function(){
    var y=w.pageYOffset||d.documentElement.scrollTop,h=d.documentElement.scrollHeight-w.innerHeight;
    prog.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';
    if(topo)topo.classList.toggle('rolou',y>10);
    tb.classList.toggle('vis',y>700);
    tick=false;
  });
}
w.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* revelar ao rolar */
var rev=$$('.revelar');
if(rev.length){
  if('IntersectionObserver' in w&&!reduz){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    rev.forEach(function(el,i){var p=el.parentElement;if(p&&p.classList.contains('grade')){el.style.setProperty('--d',(Array.prototype.indexOf.call(p.children,el)%4)*.08+'s')}io.observe(el)});
    setTimeout(function(){rev.forEach(function(el){el.classList.add('vis')})},4000);
  }else{rev.forEach(function(el){el.classList.add('vis')})}
}

/* brilho que segue o cursor nos cartoes */
$$('.cartao,.modelo,.passos li,.canais a').forEach(function(el){
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')});
});

/* palavra que alterna no hero */
var rot=$('[data-rot]');
if(rot){
  var ws=(rot.getAttribute('data-rot')||'').split('|').filter(Boolean),i=0,j=0,apaga=false;
  if(reduz||ws.length<2){rot.textContent=ws[0]||rot.textContent}
  else{
    (function ciclo(){
      var p=ws[i];
      if(!apaga){j++;rot.textContent=p.slice(0,j);if(j===p.length){apaga=true;return void setTimeout(ciclo,1700)}setTimeout(ciclo,80)}
      else{j--;rot.textContent=p.slice(0,j);if(j===0){apaga=false;i=(i+1)%ws.length;return void setTimeout(ciclo,300)}setTimeout(ciclo,40)}
    })();
  }
}

/* vitrine do hero */
var vit=$('.vitrine');
if(vit){
  var sl=$$('.slide',vit),bt=$$('.pontos button',vit),nome=$('.vit-nome a',vit),url=$('.janela span',vit),cur=0,tm=null;
  function ir(n){
    cur=(n+sl.length)%sl.length;
    sl.forEach(function(s,k){s.classList.toggle('ativo',k===cur);s.setAttribute('aria-hidden',k===cur?'false':'true');s.tabIndex=k===cur?0:-1});
    bt.forEach(function(x,k){if(k===cur)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});
    var a=sl[cur];if(nome){nome.textContent=a.getAttribute('data-nome');nome.href=a.getAttribute('href')}
    if(url)url.textContent=a.getAttribute('data-url')||'';
  }
  function auto(){clearInterval(tm);if(!reduz)tm=setInterval(function(){ir(cur+1)},4500)}
  bt.forEach(function(x,k){x.addEventListener('click',function(){ir(k);auto()})});
  vit.addEventListener('mouseenter',function(){clearInterval(tm)});
  vit.addEventListener('mouseleave',auto);
  vit.addEventListener('focusin',function(){clearInterval(tm)});
  ir(0);auto();
}

/* filtro de modelos */
var fl=$('.filtros');
if(fl){
  var fb=$$('button',fl),cards=$$('.modelo[data-cat]'),vz=$('.vazio');
  fb.forEach(function(x){x.addEventListener('click',function(){
    fb.forEach(function(y){y.setAttribute('aria-pressed',y===x?'true':'false')});
    var c=x.getAttribute('data-f'),n=0;
    cards.forEach(function(k){var ok=c==='todos'||k.getAttribute('data-cat').split(' ').indexOf(c)>-1;k.hidden=!ok;if(ok)n++});
    if(vz)vz.hidden=n>0;
  })});
}

/* monte seu pedido */
var mt=$('#monte');
if(mt){
  var out=$('#resumo-txt',mt),link=$('#monte-wa',mt),num=mt.getAttribute('data-wa');
  function val(nm){var r=mt.querySelector('input[name="'+nm+'"]:checked');return r?r.value:''}
  function vals(nm){return $$('input[name="'+nm+'"]:checked',mt).map(function(x){return x.value})}
  function atual(){
    var neg=val('neg'),tipo=val('tipo'),rec=vals('rec');
    var t='Olá! Quero um orçamento.';
    var l=[];
    if(neg)l.push('Meu negócio: '+neg);
    if(tipo)l.push('Preciso de: '+tipo);
    if(rec.length)l.push('Recursos: '+rec.join(', '));
    var resumo=l.length?l.join(' · '):'Escolha as opções acima para montar a sua mensagem.';
    out.textContent=resumo;
    if(link)link.href='https://wa.me/'+num+'?text='+encodeURIComponent(l.length?t+' '+l.join('. ')+'.':t);
  }
  mt.addEventListener('change',atual);atual();
}
})();
