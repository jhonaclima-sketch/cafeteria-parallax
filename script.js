
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function(v,a,b){ return Math.max(a, Math.min(b, v)); };
  var seg = function(p,a,b){ return clamp((p-a)/(b-a),0,1); };
  var ease = function(t){ return 1-Math.pow(1-t,3); };

  /* marquee */
  var words = ["Latte art","Espresso","Café gelado","Cappuccino","Croissant","Torra fresca","Bolo do dia","Mocha"];
  var half = words.map(function(w){ return "<span>"+w+"</span><i>✦</i>"; }).join("");
  document.getElementById("mq").innerHTML = half + half;

  /* ---------- MENU + CART ---------- */
  var MENU = [
    {id:"latte", cat:"quentes", tag:"Mais pedido", name:"Latte Arte da Casa", desc:"Espresso duplo com leite vaporizado e desenho feito à mão pelo barista.", price:16, img:"xicara.jpg", alt:"Latte com arte no leite"},
    {id:"cappuccino", cat:"quentes", tag:"Clássico", name:"Cappuccino Cremoso", desc:"Espresso, leite vaporizado e espuma densa com toque de cacau.", price:15, img:"xicara.jpg", alt:"Xícara de cappuccino cremoso"},
    {id:"espresso", cat:"quentes", tag:"Intenso", name:"Espresso Especial", desc:"Dose curta e encorpada dos nossos grãos arábica de torra fresca.", price:9, img:"espresso.jpg", alt:"Dose de espresso com crema dourada"},
    {id:"gelado", cat:"gelados", tag:"Refrescante", name:"Café Gelado com Leite", desc:"Café gelado, cubos de gelo cristalino e leite fluindo em nuvens.", price:18, img:"gelado.jpg", alt:"Copo de café gelado com leite e gelo"},
    {id:"frappuccino", cat:"gelados", tag:"Doce na medida", name:"Frappé de Caramelo", desc:"Café batido com gelo, calda de caramelo artesanal e chantilly.", price:21, img:"gelado.jpg", alt:"Frappé gelado de caramelo"},
    {id:"bolo", cat:"doces", tag:"Feito hoje", name:"Bolo do Dia + Café", desc:"Fatia do bolo artesanal do dia acompanhada de café coado fresquinho.", price:19, img:"bolo.jpg", alt:"Fatia de bolo ao lado de xícara de latte"},
    {id:"croissant", cat:"doces", tag:"Fornada da manhã", name:"Croissant Recheado", desc:"Massa folhada crocante com queijo e presunto, servido quentinho.", price:17, img:"croissant.jpg", alt:"Croissant dourado ao lado de cappuccino"},
    {id:"graos250", cat:"doces", tag:"Pra levar", name:"Grãos da Casa 250g", desc:"Pacote dos nossos grãos torrados pra você preparar em casa.", price:38, img:"graos.jpg", alt:"Grãos de café torrados para levar"}
  ];
  var cart = {};
  var grid = document.getElementById("menuGrid");
  var fmt = function(v){ return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); };

  grid.innerHTML = MENU.map(function(m){
    return '<article class="card reveal in" data-cat="'+m.cat+'">'
      + '<div class="ph"><img data-parallax="0.07" src="'+m.img+'" alt="'+m.alt+'"><span class="tag">'+m.tag+'</span></div>'
      + '<div class="bd"><h3>'+m.name+'</h3><p>'+m.desc+'</p>'
      + '<div class="row"><span class="price">'+fmt(m.price)+'</span>'
      + '<button type="button" class="add" data-add="'+m.id+'">Adicionar +</button></div></div></article>';
  }).join("");

  var toastEl = document.getElementById("toast"), toastTimer;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove("show"); }, 2600);
  }

  function renderCart(){
    var lines = document.getElementById("cartLines");
    var ids = Object.keys(cart).filter(function(id){ return cart[id] > 0; });
    var count = 0, total = 0;
    if(!ids.length){
      lines.innerHTML = '<div class="empty">Seu pedido está vazio por enquanto.<br>Escolha algo gostoso no cardápio acima ☕</div>';
    } else {
      lines.innerHTML = ids.map(function(id){
        var m = MENU.filter(function(x){ return x.id===id; })[0];
        count += cart[id]; total += m.price * cart[id];
        return '<div class="cart-line"><div><b>'+m.name+'</b><small>'+fmt(m.price)+' cada</small></div>'
          + '<div class="qty"><button type="button" data-dec="'+id+'" aria-label="Diminuir">−</button>'
          + '<b>'+cart[id]+'</b>'
          + '<button type="button" data-inc="'+id+'" aria-label="Aumentar">+</button></div>'
          + '<b>'+fmt(m.price*cart[id])+'</b></div>';
      }).join("");
    }
    document.getElementById("cartCount").textContent = count;
    document.getElementById("total").textContent = fmt(total);
  }
  renderCart();

  document.addEventListener("click", function(e){
    var add = e.target.closest("[data-add]"), inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if(add){
      var id = add.getAttribute("data-add");
      cart[id] = (cart[id]||0) + 1;
      var m = MENU.filter(function(x){ return x.id===id; })[0];
      add.classList.add("added"); add.textContent = "Adicionado ✓";
      setTimeout(function(){ add.classList.remove("added"); add.textContent = "Adicionar +"; }, 1400);
      toast(m.name + " entrou no seu pedido");
      renderCart();
    }
    if(inc){ cart[inc.getAttribute("data-inc")]++; renderCart(); }
    if(dec){ var d = dec.getAttribute("data-dec"); cart[d] = Math.max(0, cart[d]-1); renderCart(); }
  });

  document.getElementById("cartBtn").addEventListener("click", function(){
    document.getElementById("pedido").scrollIntoView({behavior: reduced ? "auto" : "smooth"});
  });

  /* filters */
  document.getElementById("filters").addEventListener("click", function(e){
    var b = e.target.closest("[data-f]"); if(!b) return;
    this.querySelectorAll("button").forEach(function(x){ x.classList.remove("on"); });
    b.classList.add("on");
    var f = b.getAttribute("data-f");
    grid.querySelectorAll(".card").forEach(function(c){
      c.classList.toggle("hide", f !== "todos" && c.getAttribute("data-cat") !== f);
    });
  });

  /* order -> WhatsApp */
  document.getElementById("orderForm").addEventListener("submit", function(e){
    e.preventDefault();
    var ids = Object.keys(cart).filter(function(id){ return cart[id] > 0; });
    if(!ids.length){ toast("Adicione pelo menos um item do cardápio"); document.getElementById("cardapio").scrollIntoView({behavior:"smooth"}); return; }
    var nome = document.getElementById("nome").value.trim();
    var tipo = document.getElementById("tipo").value;
    var obs = document.getElementById("obs").value.trim();
    var total = 0, lines = ids.map(function(id){
      var m = MENU.filter(function(x){ return x.id===id; })[0];
      total += m.price * cart[id];
      return "• " + cart[id] + "x " + m.name + " — " + fmt(m.price * cart[id]);
    });
    var msg = "Olá, Aroma Café! Sou " + nome + " e quero fazer um pedido:\n\n"
      + lines.join("\n") + "\n\nTotal: " + fmt(total)
      + "\nRecebimento: " + tipo
      + (obs ? "\nObservações: " + obs : "");
    window.open("https://wa.me/5542999999999?text=" + encodeURIComponent(msg), "_blank");
    toast("Abrindo o WhatsApp com seu pedido...");
  });

  /* ---------- STORY ---------- */
  var story = document.getElementById("experiencia");
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var dotsBox = document.getElementById("dots");
  steps.forEach(function(_, i){
    var b = document.createElement("button");
    b.type = "button"; b.textContent = i + 1;
    b.setAttribute("aria-label", "Ir para a etapa " + (i+1));
    b.addEventListener("click", function(){
      var top = story.offsetTop + (story.offsetHeight - window.innerHeight) * (i / (steps.length - 1)) * 0.96;
      window.scrollTo({top: top, behavior: reduced ? "auto" : "smooth"});
    });
    dotsBox.appendChild(b);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);
  var milk = document.getElementById("milk");
  var sugar = document.getElementById("sugar");
  var glass = document.getElementById("stageGlass");
  var stageSteam = document.getElementById("stageSteam");
  var ices = Array.prototype.slice.call(document.querySelectorAll("[data-ice]"));
  var sbeans = Array.prototype.slice.call(document.querySelectorAll("[data-sbean]"));
  var beanBase = [62, 30, 74, 18, 46]; /* % from top where each bean rests */

  function updateStory(){
    var rect = story.getBoundingClientRect();
    var total = story.offsetHeight - window.innerHeight;
    var p = clamp(-rect.top / total, 0, 1);
    var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    steps.forEach(function(s,i){ s.classList.toggle("on", i === idx); });
    dots.forEach(function(d,i){ d.classList.toggle("on", i === idx); });

    /* 01 vapor: strong at start, fades as milk/ice take over */
    var steamAmt = 1 - seg(p, 0.16, 0.34) * 0.85 + seg(p, 0.82, 1) * 0.5;
    stageSteam.style.opacity = clamp(steamAmt, 0.12, 1);
    stageSteam.style.transform = "translateX(-50%) translateY(" + (-seg(p,0,0.2)*26) + "px) scale(" + (1 + seg(p,0,0.2)*0.14) + ")";

    /* 02 leite fluindo */
    var milkP = ease(seg(p, 0.18, 0.34)) * (1 - seg(p, 0.42, 0.52));
    milk.style.transform = "translateX(-50%) scaleY(" + milkP + ")";
    milk.style.opacity = milkP > 0.02 ? 1 : 0;

    /* 03 gelo caindo (staggered, with a little bounce) */
    ices.forEach(function(ice, i){
      var t = seg(p, 0.40 + i*0.045, 0.56 + i*0.045);
      var fall = ease(t);
      var bounce = t > 0.82 && t < 1 ? Math.sin((t-0.82)/0.18*Math.PI) * -12 : 0;
      var restTop = 15 + (i%2)*7;
      ice.style.top = "calc(" + (-14 + fall*(restTop+14)) + "% + " + bounce + "px)";
      ice.style.transform = "rotate(" + (-38 + fall*(18+i*14)) + "deg)";
      ice.style.opacity = t <= 0 ? 0 : 1;
    });

    /* 04 açúcar dissolvendo */
    var sugIn = ease(seg(p, 0.60, 0.70));
    var dissolve = seg(p, 0.70, 0.82);
    sugar.style.top = (-12 + sugIn*34) + "%";
    sugar.style.transform = "rotate(" + (-24 + sugIn*38) + "deg) scale(" + (1 - dissolve*0.92) + ")";
    sugar.style.opacity = sugIn <= 0 ? 0 : (1 - dissolve);
    sugar.style.filter = "blur(" + (dissolve*5) + "px)";

    /* 05 grãos flutuando */
    var beanP = ease(seg(p, 0.78, 1));
    sbeans.forEach(function(b, i){
      var floatY = Math.sin(Date.now()/900 + i*1.7) * 9 * beanP;
      b.style.top = (beanBase[i] + (1-beanP)*46) + "%";
      b.style.transform = "translateY(" + floatY + "px) rotate(" + ((1-beanP)*-70 + i*16) + "deg)";
      b.style.opacity = 0.15 + beanP*0.85;
    });

    /* glass gently zooms through the story */
    glass.style.transform = "translateX(-50%) scale(" + (1 + p*0.055) + ")";
  }

  /* ---------- PARALLAX + PROGRESS ---------- */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var progress = document.getElementById("progress");
  var ticking = false;
  function onScroll(){
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY/max)*100 : 0) + "%";
    if(!reduced){
      parallaxEls.forEach(function(el){
        var r = el.getBoundingClientRect();
        if(r.bottom < 0 || r.top > window.innerHeight) return;
        var speed = parseFloat(el.getAttribute("data-parallax"));
        var offset = (r.top + r.height/2 - window.innerHeight/2) * -speed;
        el.style.transform = "translateY(" + offset.toFixed(1) + "px)";
      });
      var cup = document.querySelector(".cup-img");
      var hero = document.querySelector(".hero");
      if(cup && window.scrollY < hero.offsetHeight){
        cup.style.transform = "translateY(" + (window.scrollY*0.16) + "px) rotate(" + (window.scrollY*0.012) + "deg)";
      }
    }
    updateStory();
    ticking = false;
  }
  window.addEventListener("scroll", function(){
    if(!ticking){ ticking = true; requestAnimationFrame(onScroll); }
  }, {passive:true});
  window.addEventListener("resize", onScroll);
  onScroll();
  if(!reduced) setInterval(function(){ if(window.scrollY > story.offsetTop - window.innerHeight) updateStory(); }, 90);

  /* hero mouse parallax */
  var stage = document.getElementById("cupStage");
  if(!reduced && window.matchMedia("(pointer:fine)").matches){
    document.querySelector(".hero").addEventListener("mousemove", function(e){
      var x = e.clientX / window.innerWidth - 0.5;
      var y = e.clientY / window.innerHeight - 0.5;
      stage.querySelectorAll("[data-depth]").forEach(function(el){
        if(el.classList.contains("cup-img")) return;
        var d = parseFloat(el.getAttribute("data-depth"));
        el.style.transform = "translate(" + (x*d) + "px," + (y*d) + "px)";
      });
    });
  }

  /* reveal */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
  }, {threshold: 0.14});
  document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
})();
