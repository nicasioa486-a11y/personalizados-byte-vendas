
(function(){
"use strict";
function $(s,el){return (el||document).querySelector(s);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}

var ICONS = {
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  mug:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/></svg>',
  gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4.5.2-4.5-2.3C7.5 3.4 12 3.6 12 8zm0 0s4.5.2 4.5-2.3C16.5 3.4 12 3.6 12 8z"/></svg>',
  tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4L12 2z"/><circle cx="7" cy="7" r="1.6"/></svg>',
  camera:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4c4-2 8 2 12 0v10c-4 2-8-2-12 0"/></svg>',
  car:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11m-14 0h14a2 2 0 0 1 2 2v4h-2.5M5 11a2 2 0 0 0-2 2v4h2.5m0 0a2.5 2.5 0 1 0 5 0m-5 0h5m3.5 0a2.5 2.5 0 1 0 5 0m-5 0h5"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/></svg>'
};

var state = { cat:"todos", query:"", cart:[], current:null, color:null, sizeQty:{}, qty:1 };
var byId = {};
PRODUCTS.forEach(function(p){ byId[p.id]=p; });

/* ---------- catalog ---------- */
var chipsEl = $("#chips"), catalogEl = $("#catalog");
chipsEl.innerHTML = CATEGORIES.map(function(c){
  return '<button type="button" class="chip" data-cat="'+c.id+'" aria-pressed="'+(c.id==="todos")+'">'+esc(c.label)+'</button>';
}).join("");
chipsEl.addEventListener("click",function(e){
  var b = e.target.closest("[data-cat]"); if(!b) return;
  state.cat = b.getAttribute("data-cat");
  chipsEl.querySelectorAll(".chip").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true":"false"); });
  renderCatalog();
});
function normTxt(t){ return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); }
$("#search").addEventListener("input",function(e){ state.query = normTxt(e.target.value.trim()); renderCatalog(); });

function metaLine(p){
  if(p.meta) return p.meta;
  if(p.type==="clothing"){
    var cores = p.colors ? p.colors.length+" cores" : "cores sob consulta";
    return cores+" · tamanhos "+p.sizes[0]+(p.sizeSuffix||"")+" ao "+p.sizes[p.sizes.length-1]+(p.sizeSuffix||"");
  }
  return "Orçamento pelo WhatsApp";
}
function cardHTML(p){
  var thumb = p.img
    ? '<div class="thumb"><img src="'+p.img+'" alt="'+esc(p.name)+' — Personalizados Byte Vendas" loading="lazy"></div>'
    : '<div class="thumb icon-tile" aria-hidden="true">'+(ICONS[p.icon]||ICONS.gift)+'</div>';
  return '<article class="card">'+thumb+'<div class="body"><h4>'+esc(p.name)+'</h4>'+
    '<p class="desc">'+esc(p.desc)+'</p><p class="meta">'+esc(metaLine(p))+'</p>'+
    '<button type="button" class="btn btn-purple add" data-open="'+p.id+'">Pedir orçamento</button></div></article>';
}
function renderCatalog(){
  var q = state.query;
  var html = "", any = false;
  CATEGORIES.slice(1).forEach(function(cat){
    if(state.cat!=="todos" && state.cat!==cat.id) return;
    var items = PRODUCTS.filter(function(p){
      return p.cat===cat.id && (!q || normTxt(p.name+" "+p.desc).indexOf(q)>-1);
    });
    if(!items.length) return;
    any = true;
    html += '<section class="cat-section"><h3>'+esc(cat.label)+'</h3><p class="cat-desc">'+esc(cat.desc)+'</p>'+
      '<div class="grid">'+items.map(cardHTML).join("")+'</div></section>';
  });
  catalogEl.innerHTML = any ? html :
    '<div class="empty"><strong>Nenhum produto encontrado.</strong><br>Tente outra palavra ou chame a loja no WhatsApp — a gente ajuda você a encontrar.</div>';
}
catalogEl.addEventListener("click",function(e){
  var b = e.target.closest("[data-open]"); if(!b) return;
  openProduct(byId[b.getAttribute("data-open")]);
});

/* ---------- sheets ---------- */
var scrim = $("#scrim");
function openSheet(id){
  closeSheets(true);
  var s = $(id); s.hidden = false;
  requestAnimationFrame(function(){ s.classList.add("open"); scrim.classList.add("open"); });
  document.body.style.overflow = "hidden";
}
function closeSheets(keepScrim){
  document.querySelectorAll(".sheet").forEach(function(s){
    s.classList.remove("open");
    setTimeout(function(){ if(!s.classList.contains("open")) s.hidden = true; }, 300);
  });
  if(!keepScrim){ scrim.classList.remove("open"); document.body.style.overflow = ""; }
}
scrim.addEventListener("click",function(){ closeSheets(); });
document.querySelectorAll("[data-close]").forEach(function(b){ b.addEventListener("click",function(){ closeSheets(); }); });
document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheets(); });

var toastTimer = null;
function toast(msg){
  var t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 3200);
}

/* ---------- product configurator ---------- */
function fieldHTML(f){
  var id = "f-"+f.k, inner = "";
  if(f.type==="select"){
    inner = '<select id="'+id+'" data-field="'+f.k+'">'+f.options.map(function(o){
      return '<option value="'+esc(o)+'">'+esc(o)+'</option>'; }).join("")+'</select>';
  } else if(f.type==="textarea"){
    inner = '<textarea id="'+id+'" data-field="'+f.k+'" placeholder="'+esc(f.ph)+'"></textarea>';
  } else {
    inner = '<input type="'+f.type+'" id="'+id+'" data-field="'+f.k+'" placeholder="'+esc(f.ph)+'">';
  }
  return '<div class="field"><label for="'+id+'">'+esc(f.label)+'</label>'+inner+
    (f.hint ? '<p class="hint">'+esc(f.hint)+'</p>' : '')+'</div>';
}
function radioCards(name, options, checkedIdx, cols2){
  return '<div class="radio-cards'+(cols2?" cols2":"")+'">'+options.map(function(o,i){
    var t = typeof o==="string" ? o : o.t, d = typeof o==="string" ? "" : (o.d||"");
    return '<label class="radio-card"><input type="radio" name="'+name+'" value="'+esc(t)+'"'+(i===checkedIdx?" checked":"")+
      '><span><span class="t">'+esc(t)+'</span>'+(d?'<br><span class="d">'+esc(d)+'</span>':'')+'</span></label>';
  }).join("")+'</div>';
}

function openProduct(p){
  state.current = p; state.sizeQty = {}; state.qty = 1;
  state.color = p.colors ? p.colors[0] : null;
  $("#ps-title").textContent = p.name;
  $("#ps-sub").textContent = p.desc;
  $("#ps-error").textContent = "";
  var h = "";
  if(p.img) h += '<div class="sheet-hero"><img src="'+p.img+'" alt="'+esc(p.name)+'"></div>';
  if(p.note) h += '<div class="note-box">'+esc(p.note)+'</div>';

  if(p.type==="clothing"){
    /* colors */
    h += '<div class="field"><span class="flabel">'+esc(p.colorLabel || "1. Escolha a cor")+'</span>';
    if(p.colors){
      h += '<div class="swatches" id="swatches">'+p.colors.map(function(c){
        return '<button type="button" class="swatch" data-color="'+esc(c)+'" aria-pressed="'+(c===state.color)+'">'+
          '<span class="dot" style="background:'+hexFor(c)+'"></span><span>'+esc(c)+'</span></button>';
      }).join("")+'</div><p class="hint">Cor escolhida: <strong id="color-name">'+esc(state.color)+'</strong>. A disponibilidade da cor é confirmada no atendimento.</p>';
    } else {
      h += '<div class="note-box" style="margin:0">As cores deste modelo são <strong>sob consulta</strong> — escreva a cor que você procura e a loja confirma no atendimento.</div>'+
        '<input type="text" id="color-free" placeholder="Cor desejada (ex.: preto, off-white…)" style="margin-top:10px" aria-label="Cor desejada">';
    }
    h += '</div>';

    /* sizes */
    h += '<div class="field"><span class="flabel">2. Quantidade em cada tamanho</span><div class="sizes">'+
      p.sizes.map(function(sz,i){
        var m = p.measures ? p.measures[i] : "sob consulta";
        return '<div class="size-box"><div class="sz">'+esc(sz)+(p.sizeSuffix||"")+'</div>'+
          '<div class="measure">'+esc(m)+'</div>'+
          '<div class="stepper"><button type="button" data-step="-1" data-size="'+esc(sz)+'" aria-label="Diminuir tamanho '+esc(sz)+'">−</button>'+
          '<span class="qty" id="qty-'+esc(sz)+'">0</span>'+
          '<button type="button" data-step="1" data-size="'+esc(sz)+'" aria-label="Aumentar tamanho '+esc(sz)+'">+</button></div></div>';
      }).join("")+'</div>'+
      '<p class="hint">Medidas da peça em centímetros ('+esc(p.measureLabel.toLowerCase())+'). Pode variar um pouco conforme o modelo. Total: <strong id="size-total">0 peça(s)</strong></p></div>';

    if(p.measures){
      h += '<details class="measures"><summary>Ver tabela de medidas</summary>'+
        '<table class="mtable"><tr><th>Tamanho</th><th>'+esc(p.measureLabel)+'</th></tr>'+
        p.sizes.map(function(sz,i){ return '<tr><td><strong>'+esc(sz)+(p.sizeSuffix||"")+'</strong></td><td>'+esc(p.measures[i])+'</td></tr>'; }).join("")+
        '</table><p class="hint" style="color:var(--muted);font-size:13px;margin-bottom:12px">Meça uma peça que você já tem, deitada, e compare com a tabela.</p></details>';
    } else {
      h += '<div class="note-box">As medidas deste modelo são <strong>sob consulta</strong> — a loja passa a tabela certinha no atendimento.</div>';
    }

    /* art */
    h += '<div class="field"><span class="flabel">3. Arte / estampa</span>'+
      radioCards("art-pos",[
        {t:"Frente",d:"Uma arte na frente da peça"},
        {t:"Costas",d:"Uma arte nas costas"},
        {t:"Frente e costas",d:"Arte dos dois lados"},
        {t:"Logo no peito",d:"Arte pequena no peito, cerca de 10 × 10 cm"},
        {t:"Logo no peito + arte nas costas",d:"Peito pequeno e costas grande"},
        {t:"Sem estampa",d:"Peça lisa, sem personalização"}
      ],0,true)+
      (["machao301","machao-suedine","regata-poli","regata-nadador","regata-canelada"].indexOf(p.id)>-1 ? "" :
      '<label class="radio-card" style="margin-top:9px"><input type="checkbox" id="art-manga" value="Arte na manga">'+
      '<span><span class="t">Arte na manga</span><br><span class="d">Também quero arte na manga, junto com o local escolhido acima — o valor é confirmado no atendimento</span></span></label>')+
      '</div>';
    h += '<div class="field"><label for="art-size">Tamanho da arte</label><select id="art-size">'+
      ["Até A4 (21 × 29,7 cm)","Até A3 (29,7 × 42 cm)","Logo pequeno (cerca de 10 × 10 cm)","Medida personalizada","Não sei — quero sugestão da loja"]
      .map(function(o){return '<option>'+esc(o)+'</option>';}).join("")+'</select>'+
      '<p class="hint">Marcou arte na manga? Conte nas observações abaixo o que vai nela e em qual manga.</p></div>';
    h += '<div class="field"><span class="flabel">Você já tem a arte?</span>'+
      radioCards("art-src",[
        {t:"Tenho a arte — envio pelo WhatsApp",d:"Depois do pedido, você manda o arquivo na conversa"},
        {t:"Preciso que a loja crie a arte",d:"Conte a ideia nas observações abaixo"},
        {t:"É só nome, frase ou logo",d:"Escreva o texto nas observações"}
      ],0,false)+'</div>';
    h += '<div class="field"><label for="art-obs">Observações da arte</label>'+
      '<textarea id="art-obs" placeholder="Ex.: frase “Deus é fiel” em dourado, nome nas costas, logo da igreja no peito…"></textarea></div>';
  } else {
    h += p.fields.map(fieldHTML).join("");
    h += '<div class="field"><span class="flabel">'+esc(p.qtyLabel)+'</span>'+
      '<div class="qty-row"><span class="grow">Quantidade</span><div class="stepper">'+
      '<button type="button" data-qstep="-1" aria-label="Diminuir quantidade">−</button>'+
      '<span class="qty" id="qty-generic">1</span>'+
      '<button type="button" data-qstep="1" aria-label="Aumentar quantidade">+</button></div></div></div>';
    h += '<div class="field"><label for="gen-obs">Observações</label>'+
      '<textarea id="gen-obs" placeholder="Algo mais que a loja precisa saber?"></textarea></div>';
  }
  $("#ps-body").innerHTML = h;
  $("#ps-body").scrollTop = 0;
  openSheet("#product-sheet");
}

$("#ps-body").addEventListener("click",function(e){
  var sw = e.target.closest("[data-color]");
  if(sw){
    state.color = sw.getAttribute("data-color");
    document.querySelectorAll("#swatches .swatch").forEach(function(x){
      x.setAttribute("aria-pressed", x===sw ? "true":"false"); });
    var cn = $("#color-name"); if(cn) cn.textContent = state.color;
    return;
  }
  var st = e.target.closest("[data-step]");
  if(st){
    var sz = st.getAttribute("data-size"), d = parseInt(st.getAttribute("data-step"),10);
    state.sizeQty[sz] = Math.max(0, Math.min(999,(state.sizeQty[sz]||0)+d));
    document.getElementById("qty-"+sz).textContent = state.sizeQty[sz];
    var total = Object.keys(state.sizeQty).reduce(function(a,k){return a+state.sizeQty[k];},0);
    $("#size-total").textContent = total+" peça(s)";
    return;
  }
  var qs = e.target.closest("[data-qstep]");
  if(qs){
    state.qty = Math.max(1, Math.min(9999, state.qty + parseInt(qs.getAttribute("data-qstep"),10)));
    $("#qty-generic").textContent = state.qty;
  }
});

function radioVal(name){
  var r = document.querySelector('input[name="'+name+'"]:checked');
  return r ? r.value : "";
}

$("#ps-add").addEventListener("click",function(){
  var p = state.current, lines = [], err = $("#ps-error");
  err.textContent = "";
  if(p.type==="clothing"){
    var chosen = p.sizes.filter(function(sz){ return (state.sizeQty[sz]||0)>0; });
    if(!chosen.length){ err.textContent = "Escolha a quantidade em pelo menos um tamanho (toque no +)."; return; }
    var color = state.color;
    if(!p.colors){
      var free = ($("#color-free")||{}).value || "";
      color = free.trim() ? free.trim()+" (a confirmar)" : "Sob consulta";
    }
    lines.push("Cor: "+color);
    lines.push("Tamanhos: "+chosen.map(function(sz){
      return sz+(p.sizeSuffix||"")+" × "+state.sizeQty[sz]; }).join(", "));
    var total = chosen.reduce(function(a,sz){return a+state.sizeQty[sz];},0);
    lines.push("Total de peças: "+total);
    var pos = radioVal("art-pos");
    var mangaEl = document.getElementById("art-manga");
    var manga = !!(mangaEl && mangaEl.checked);
    lines.push("Arte: "+pos);
    if(manga) lines.push("Arte na manga: Sim — também quero arte na manga (valor confirmado no atendimento)");
    if(pos!=="Sem estampa" || manga){
      lines.push("Tamanho da arte: "+$("#art-size").value);
      lines.push("Arte: "+radioVal("art-src"));
    }
    var obs = $("#art-obs").value.trim();
    if(obs) lines.push("Obs. da arte: "+obs);
  } else {
    p.fields.forEach(function(f){
      var el = document.querySelector('[data-field="'+f.k+'"]');
      var v = el ? el.value.trim() : "";
      if(v) lines.push(f.label+": "+v);
    });
    lines.push(p.qtyLabel+": "+state.qty);
    var gobs = $("#gen-obs").value.trim();
    if(gobs) lines.push("Observações: "+gobs);
  }
  state.cart.push({name:p.name, lines:lines});
  updateCartCount();
  closeSheets();
  toast("✓ "+p.name+" adicionado ao seu pedido.");
});

/* ---------- cart ---------- */
function updateCartCount(){ $("#cart-count").textContent = state.cart.length; }
$("#open-cart").addEventListener("click",openCart);
$("#cart-continue").addEventListener("click",function(){ closeSheets(); });

function openCart(){
  $("#cart-error").textContent = "";
  var sendBtn = $("#cart-send");
  sendBtn.disabled = !state.cart.length;
  sendBtn.style.opacity = state.cart.length ? "1" : ".45";
  var h = "";
  if(!state.cart.length){
    h = '<div class="empty"><strong>Seu pedido ainda está vazio.</strong><br>Escolha um produto no catálogo e toque em “Pedir orçamento”.</div>';
  } else {
    h += state.cart.map(function(item,i){
      return '<div class="cart-item"><h4>'+(i+1)+'. '+esc(item.name)+'</h4><ul>'+
        item.lines.map(function(l){ return '<li>'+esc(l)+'</li>'; }).join("")+'</ul>'+
        '<button type="button" class="remove" data-remove="'+i+'">Remover este item</button></div>';
    }).join("");
    h += '<div class="field" style="margin-top:20px"><label for="c-name">Seu nome *</label>'+
      '<input type="text" id="c-name" placeholder="Como podemos te chamar?" autocomplete="name"></div>';
    h += '<div class="field"><label for="c-phone">Seu WhatsApp</label>'+
      '<input type="tel" id="c-phone" placeholder="(00) 00000-0000" autocomplete="tel"></div>';
    h += '<div class="field"><label for="c-date">Data em que você precisa</label>'+
      '<input type="date" id="c-date"><p class="hint">A data de entrega é confirmada no atendimento.</p></div>';
    h += '<div class="field"><span class="flabel">Retirada ou envio?</span>'+
      radioCards("c-delivery",[
        {t:"Retirada em Jacupiranga/SP",d:"Você busca na loja"},
        {t:"Envio para meu endereço",d:"Frete calculado à parte, conforme o destino"}
      ],0,true)+'</div>';
    h += '<div id="ship-fields" hidden>'+
      '<div class="field"><label for="c-city">Cidade e estado</label><input type="text" id="c-city" placeholder="Ex.: Registro/SP"></div>'+
      '<div class="field"><label for="c-cep">CEP</label><input type="text" id="c-cep" placeholder="00000-000" inputmode="numeric"></div></div>';
    h += '<div class="field"><label for="c-obs">Observações do pedido</label>'+
      '<textarea id="c-obs" placeholder="Ex.: é para um evento da igreja, preciso de ajuda com a arte…"></textarea></div>';
    h += '<div class="field"><span class="flabel">Resumo que será enviado</span>'+
      '<div class="summary-box" id="summary-preview"></div></div>';
  }
  $("#cart-body").innerHTML = h;
  $("#cart-body").scrollTop = 0;
  openSheet("#cart-sheet");
  if(state.cart.length){ bindCartForm(); updatePreview(); }
}
function bindCartForm(){
  ["c-name","c-phone","c-date","c-city","c-cep","c-obs"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("input",updatePreview);
  });
  document.querySelectorAll('input[name="c-delivery"]').forEach(function(r){
    r.addEventListener("change",function(){
      $("#ship-fields").hidden = radioVal("c-delivery").indexOf("Envio")!==0;
      updatePreview();
    });
  });
}
$("#cart-body").addEventListener("click",function(e){
  var rm = e.target.closest("[data-remove]");
  if(!rm) return;
  state.cart.splice(parseInt(rm.getAttribute("data-remove"),10),1);
  updateCartCount();
  openCart();
});

function orderRef(){
  var d = new Date(), pad = function(n){return (n<10?"0":"")+n;};
  return "BV-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"-"+Math.floor(1000+Math.random()*9000);
}
var currentRef = orderRef();
function buildMessage(){
  var name = ($("#c-name")||{}).value || "";
  var phone = ($("#c-phone")||{}).value || "";
  var date = ($("#c-date")||{}).value || "";
  var delivery = radioVal("c-delivery");
  var city = ($("#c-city")||{}).value || "";
  var cep = ($("#c-cep")||{}).value || "";
  var obs = ($("#c-obs")||{}).value || "";
  var L = [];
  L.push("Olá, Personalizados Byte Vendas! Quero um orçamento.");
  L.push("Pedido: "+currentRef);
  L.push("");
  state.cart.forEach(function(item,i){
    L.push((i+1)+") "+item.name);
    item.lines.forEach(function(l){ L.push("   • "+l); });
    L.push("");
  });
  if(name.trim()) L.push("Nome: "+name.trim());
  if(phone.trim()) L.push("Meu WhatsApp: "+phone.trim());
  if(date){
    var parts = date.split("-");
    L.push("Data em que preciso: "+parts[2]+"/"+parts[1]+"/"+parts[0]);
  }
  if(delivery) L.push("Entrega: "+delivery);
  if(delivery.indexOf("Envio")===0){
    if(city.trim()) L.push("Cidade/UF: "+city.trim());
    if(cep.trim()) L.push("CEP: "+cep.trim());
  }
  if(obs.trim()) L.push("Observações: "+obs.trim());
  L.push("");
  L.push("Aguardo o orçamento. Obrigado(a)!");
  return L.join("\n");
}
function updatePreview(){
  var el = $("#summary-preview");
  if(el) el.textContent = buildMessage();
}
$("#cart-send").addEventListener("click",function(){
  var err = $("#cart-error"); err.textContent = "";
  if(!state.cart.length){ err.textContent = "Adicione pelo menos um produto ao pedido."; return; }
  var name = ($("#c-name")||{}).value || "";
  if(!name.trim()){ err.textContent = "Preencha seu nome para a loja saber quem está pedindo."; $("#c-name").focus(); return; }
  var url = "https://wa.me/"+WA+"?text="+encodeURIComponent(buildMessage());
  window.open(url,"_blank");
  toast("Abrindo o WhatsApp com seu pedido prontinho…");
});

renderCatalog();
updateCartCount();
})();
