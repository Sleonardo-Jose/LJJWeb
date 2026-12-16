(function(){
var d=document,w=window;
var reduz=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}

/* 1) FUNDO ANIMADO: faixas de luz fluida em canvas 2D, leve */
var hero=$('.hero'),cv=$('.fx-fundo');
if(hero&&cv&&cv.getContext){
  var cx=cv.getContext('2d'),W=0,H=0,t=0,rodando=false,raf=0;
  var movel=w.matchMedia('(max-width:700px)').matches;
  var esc=movel?0.4:0.6, faixas=movel?3:5;
  var cores=[[59,130,246],[124,58,237],[125,180,255],[167,139,250],[37,99,235]];
  function medir(){var r=hero.getBoundingClientRect();W=cv.width=Math.max(2,Math.round(r.width*esc));H=cv.height=Math.max(2,Math.round(r.height*esc))}
  function quadro(){
    cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';cx.lineCap='round';
    for(var i=0;i<faixas;i++){
      var c=cores[i%cores.length],fase=i*1.7+t*(.12+i*.025),ox=(i/faixas)*W;
      for(var k=0;k<3;k++){
        cx.beginPath();
        for(var x=-20;x<=W+20;x+=18){
          var y=H*(.25+.5*(i/faixas))+Math.sin(x/(W*.16)+fase)*H*.12+Math.sin(x/(W*.07)-fase*1.3)*H*.04;
          if(x===-20)cx.moveTo(x,y);else cx.lineTo(x,y);
        }
        cx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(k===0?.05:k===1?.09:.55)*(movel?1.1:1)+')';
        cx.lineWidth=(k===0?H*.07:k===1?H*.025:1.6)*esc/ .6;
        cx.stroke();
      }
    }
    cx.globalCompositeOperation='source-over';
  }
  function laco(){t+=.016;quadro();raf=w.requestAnimationFrame(laco)}
  function ligar(){if(rodando||reduz)return;rodando=true;raf=w.requestAnimationFrame(laco)}
  function parar(){rodando=false;w.cancelAnimationFrame(raf)}
  medir();quadro();hero.classList.add('fx-ok');
  w.addEventListener('resize',function(){medir();quadro()});
  d.addEventListener('visibilitychange',function(){d.hidden?parar():ligar()});
  if('IntersectionObserver' in w){new IntersectionObserver(function(es){es[0].isIntersecting?ligar():parar()}).observe(hero)}else ligar();
}

/* 2) CARROSSEL 3D */
var palco=$('.c3d-palco');
if(palco){
  var itens=$$('.c3d-item',palco),n=itens.length,at=0;
  var pontos=$('.c3d-pontos');
  itens.forEach(function(_,i){var b=d.createElement('button');b.type='button';b.setAttribute('aria-label','Ver projeto '+(i+1));b.addEventListener('click',function(){ir(i)});pontos.appendChild(b)});
  function pos(){
    var larg=Math.min(640,w.innerWidth*.74),passo=larg*.62;
    itens.forEach(function(el,i){
      var dif=i-at;if(dif>n/2)dif-=n;if(dif<-n/2)dif+=n;
      var a=Math.abs(dif),vis=a<=2;
      var tx=dif*passo,ry=-dif*34,tz=-a*140,sc=1-a*.08;
      el.style.transform=reduz?'translateX('+tx+'px) scale('+sc+')':'translateX('+tx+'px) translateZ('+tz+'px) rotateY('+ry+'deg) scale('+sc+')';
      el.style.opacity=vis?(a===0?1:Math.max(.35,.75-a*.2)):0;
      el.style.filter=a===0?'none':'brightness('+(.62-a*.08)+')';
      el.style.zIndex=10-a;el.style.pointerEvents=a===0?'auto':'none';
      el.setAttribute('aria-hidden',a===0?'false':'true');
      $('a',el).tabIndex=a===0?0:-1;
    });
    $$('button',pontos).forEach(function(b,i){b.setAttribute('aria-current',i===at?'true':'false')});
  }
  function ir(i){at=(i+n)%n;pos()}
  $('.c3d-ant').addEventListener('click',function(){ir(at-1)});
  $('.c3d-prox').addEventListener('click',function(){ir(at+1)});
  palco.setAttribute('tabindex','0');
  palco.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){ir(at-1);e.preventDefault()}if(e.key==='ArrowRight'){ir(at+1);e.preventDefault()}});
  /* arrastar/rolar de lado */
  var x0=null;palco.addEventListener('pointerdown',function(e){x0=e.clientX});
  w.addEventListener('pointerup',function(e){if(x0!==null){var dx=e.clientX-x0;if(Math.abs(dx)>50)ir(at+(dx<0?1:-1));x0=null}});
  /* girar enquanto rola a página */
  var ult=0,sec=palco.closest('.c3d');
  if(!reduz){w.addEventListener('scroll',function(){
    var r=sec.getBoundingClientRect(),p=(w.innerHeight-r.top)/(w.innerHeight+r.height);
    if(p<0||p>1)return;var alvo=Math.round(p*(n-1)*1.4-.2);alvo=Math.max(0,Math.min(n-1,alvo));
    if(w.__c3dUser)return;if(alvo!==ult){ult=alvo;ir(alvo)}
  },{passive:true});
  ['pointerdown','keydown'].forEach(function(ev){sec.addEventListener(ev,function(){w.__c3dUser=true})});}
  w.addEventListener('resize',pos);pos();
}

/* 3) ETAPAS FIXADAS NA ROLAGEM */
var pin=$('.pin');
if(pin&&!reduz){
  d.documentElement.classList.add('js-pin');
  var lis=$$('.pin-lista li',pin),bar=$('.pin-barra i',pin),cur=-1;
  function prog(){
    var r=pin.getBoundingClientRect(),tot=r.height-w.innerHeight;
    var p=Math.max(0,Math.min(1,-r.top/tot));
    bar.style.transform='scaleX('+p+')';
    var i=Math.min(lis.length-1,Math.floor(p*lis.length*.999));
    if(i!==cur){cur=i;lis.forEach(function(li,k){li.classList.toggle('on',k===i)})}
  }
  w.addEventListener('scroll',function(){w.requestAnimationFrame(prog)},{passive:true});
  w.addEventListener('resize',prog);prog();
}
})();
