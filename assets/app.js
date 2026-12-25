
(function(){
"use strict";
var EMAIL="freeitover@outlook.com";
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function money(v){return "$"+Number(v).toFixed(2)}
function store(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
/* image fallback */
document.addEventListener("error",function(e){
 var t=e.target;
 if(t.tagName==="IMG"&&t.dataset.fallback&&t.src!==t.dataset.fallback){
  var f=t.dataset.fallback;t.removeAttribute("data-fallback");t.src=f;
 }else if(t.tagName==="IMG"&&!t.dataset.ph){
  t.dataset.ph="1";t.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f6efe3'/%3E%3Ctext x='200' y='205' text-anchor='middle' font-family='Georgia' font-size='22' fill='%2312352e'%3EFreeitOver%3C/text%3E%3C/svg%3E";
 }
},true);
/* announcement rotator */
var ann=$("#annText");
if(ann){var msgs=[ann.textContent,
 "Personalized gifts made to order - questions? "+EMAIL],ai=0;
 setInterval(function(){ai=(ai+1)%msgs.length;ann.textContent=msgs[ai]},5000);}
/* mobile menu + back to top */
var burger=$("#burger"),mmenu=$("#mmenu");
if(burger&&mmenu)burger.addEventListener("click",function(){mmenu.classList.toggle("open")});
var topBtn=$("#topBtn");
window.addEventListener("scroll",function(){
 if(topBtn)topBtn.style.display=window.scrollY>600?"block":"none";});
if(topBtn)topBtn.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
/* badges */
function badges(){
 var cart=store("freeitover_cart",[]),wish=store("freeitover_wishlist",[]);
 var n=cart.reduce(function(a,i){return a+(i.qty||1)},0);
 $$("[data-cart-count]").forEach(function(el){el.textContent=n;el.style.display=n?"inline-block":"none"});
 $$("[data-wish-count]").forEach(function(el){el.textContent=wish.length;el.style.display=wish.length?"inline-block":"none"});
 $$("[data-wish]").forEach(function(el){
  var on=wish.indexOf(el.dataset.wish)>=0;
  el.classList.toggle("on",on);
  if(el.classList.contains("wish"))el.textContent=on?"♥":"♡";
 });
}
document.addEventListener("click",function(e){
 var b=e.target.closest?e.target.closest("[data-wish]"):null;
 if(!b)return;
 var wish=store("freeitover_wishlist",[]),sku=b.dataset.wish,i=wish.indexOf(sku);
 if(i>=0)wish.splice(i,1);else wish.push(sku);
 save("freeitover_wishlist",wish);badges();
 if($("#wishGrid"))renderWishlist();
});
badges();
/* mailto forms */
$$("form[data-mailto]").forEach(function(f){
 f.addEventListener("submit",function(e){
  e.preventDefault();
  var lines=[];
  $$("input,textarea,select",f).forEach(function(el){
   if(el.value)lines.push((el.name||el.type)+": "+el.value);});
  var url="mailto:"+EMAIL+"?subject="+encodeURIComponent(f.dataset.mailto)+
   "&body="+encodeURIComponent(lines.join("\n"));
  window.location.href=url;
 });
});
/* category sort (current page) */
var sortSel=$("#sortSel"),grid=$("#grid");
if(sortSel&&grid)sortSel.addEventListener("change",function(){
 var cards=$$(".card",grid);
 function price(c){var m=c.querySelector(".cp").textContent.match(/[\d.]+/);return m?parseFloat(m[0]):0}
 cards.sort(function(a,b){
  if(sortSel.value==="low")return price(a)-price(b);
  if(sortSel.value==="high")return price(b)-price(a);
  if(sortSel.value==="name")return a.querySelector(".ct").textContent.localeCompare(b.querySelector(".ct").textContent);
  return 0;});
 cards.forEach(function(c){grid.appendChild(c)});
});
/* gallery thumbs */
var mainImg=$("#mainImg");
if(mainImg)$$(".thumb").forEach(function(t,i){
 if(i===0)t.classList.add("on");
 t.addEventListener("click",function(){
  $$(".thumb").forEach(function(x){x.classList.remove("on")});
  t.classList.add("on");
  mainImg.dataset.fallback=t.dataset.fallback||"";
  mainImg.src=t.dataset.src;
 });
});
/* product form: dependencies, price, validation, add to cart */
var form=$("#buyForm");
if(form){
 var base=parseFloat(form.dataset.base),qtyEl=$("#qty"),addBtn=$("#addBtn"),
     unitEl=$("#unitPrice"),errEl=$("#formErr");
 function ordinal(label){var m=/^(\d+)(st|nd|rd|th)\b/.exec(label||"");return m?parseInt(m[1],10):null}
 function refreshDeps(){
  var count=null,styleVal="";
  $$(".opt",form).forEach(function(opt){
   var field=opt.querySelector("select,input");
   var label=field?field.dataset.label:"";
   if(opt.classList.contains("collapse")){
    opt.hidden=false;
    var v=field?field.value:"",m=/(\d+)/.exec(v||"");
    count=(v&&m)?parseInt(m[1],10):0;
   }else if(opt.classList.contains("selectnum")){
    var ord=ordinal(label);
    opt.hidden=!(count!==null&&ord!==null&&ord<=count);
   }else if(/^(Sweatshirt|Hoodie|Shirt)$/.test(
       (opt.className.match(/\b(Sweatshirt|Hoodie|Shirt)\b/)||[])[1]||"")){
    var grp=opt.className.match(/\b(Sweatshirt|Hoodie|Shirt)\b/)[1];
    opt.hidden=!(styleVal&&styleVal.indexOf(grp)>=0);
   }else{
    opt.hidden=false;
   }
   if(field&&opt.classList.contains("sti")===false&&/style/i.test(label)&&field.tagName==="SELECT"){
    styleVal=field.value.replace(/T-Shirt/i,"Shirt");
   }
   if(opt.classList.contains("sti")&&field){styleVal=field.value.replace(/T-Shirt/i,"Shirt");}
  });
 }
 function unitPrice(){
  var total=base;
  $$(".opt:not([hidden]) select",form).forEach(function(s){
   var o=s.options[s.selectedIndex];
   if(o&&o.dataset.p)total+=parseFloat(o.dataset.p);});
  $$(".giftbox:checked",form).forEach(function(c){total+=parseFloat(c.dataset.p)});
  return total;
 }
 function refreshPrice(){
  refreshDeps();
  var q=Math.max(1,parseInt(qtyEl.value,10)||1),u=unitPrice();
  unitEl.textContent=money(u);
  addBtn.textContent="Add to Cart - "+money(u*q);
 }
 form.addEventListener("change",refreshPrice);
 form.addEventListener("input",refreshPrice);
 $("#qMinus").addEventListener("click",function(){
  qtyEl.value=Math.max(1,(parseInt(qtyEl.value,10)||1)-1);refreshPrice();});
 $("#qPlus").addEventListener("click",function(){
  qtyEl.value=Math.min(99,(parseInt(qtyEl.value,10)||1)+1);refreshPrice();});
 refreshPrice();
 form.addEventListener("submit",function(e){
  e.preventDefault();refreshDeps();
  var missing=[],choices=[];
  $$(".opt:not([hidden])",form).forEach(function(opt){
   var field=opt.querySelector("select,input[type=text],input[type=file]");
   if(!field)return;
   var label=field.dataset.label||"",val="";
   if(field.type==="file")val=field.files&&field.files[0]?field.files[0].name:"";
   else val=(field.value||"").trim();
   var required=opt.dataset.req==="1"||
     (opt.classList.contains("selectnum")&&!/optional/i.test(label));
   if(required&&!val)missing.push(label);
   if(val)choices.push({label:label,value:val});
  });
  $$(".giftbox:checked",form).forEach(function(c){
   choices.push({label:"Gift add-on",value:c.dataset.label+" (+"+money(c.dataset.p)+")"});});
  if(missing.length){
   errEl.hidden=false;
   errEl.textContent="Please complete: "+missing.slice(0,4).join(", ")+
    (missing.length>4?" and "+(missing.length-4)+" more":"");
   errEl.scrollIntoView({behavior:"smooth",block:"center"});
   return;
  }
  errEl.hidden=true;
  var cart=store("freeitover_cart",[]);
  cart.push({sku:form.dataset.sku,title:form.dataset.title,
   price:Math.round(unitPrice()*100)/100,
   qty:Math.max(1,parseInt(qtyEl.value,10)||1),
   img:form.dataset.img,url:form.dataset.url,options:choices});
  save("freeitover_cart",cart);badges();
  addBtn.textContent="Added ✓ - view cart";
  setTimeout(function(){
   var prefix=form.dataset.url.indexOf("product/")===0?"../":"";
   window.location.href=prefix+"cart.html";},650);
 });
}
/* search + wishlist rendering */
function cardHTML(p,prefix){
 var old=p.o&&p.o>p.p?' <s>'+money(p.o)+'</s>':"";
 return '<div class="card"><button class="wish" data-wish="'+p.sku+
  '" aria-label="Add to wishlist">♡</button><a href="'+prefix+'product/'+p.sku+
  '.html"><img loading="lazy" src="'+p.img+'" alt=""><div class="ct">'+
  p.t.replace(/</g,"&lt;")+'</div><div class="cp">'+money(p.p)+old+'</div></a></div>';
}
var searchGrid=$("#searchGrid");
if(searchGrid&&window.SEARCH_INDEX){
 var q=(new URLSearchParams(location.search).get("q")||"").trim();
 $("#searchInput").value=q;
 var terms=q.toLowerCase().split(/\s+/).filter(Boolean);
 var hits=window.SEARCH_INDEX.filter(function(p){
  var hay=(p.t+" "+p.sku+" "+p.cats.join(" ")).toLowerCase();
  return terms.every(function(t){return hay.indexOf(t)>=0});});
 $("#searchCount").textContent=q?
  hits.length+" result(s) for \""+q+"\"":"Type a keyword to search "+window.SEARCH_INDEX.length+" products.";
 searchGrid.innerHTML=hits.slice(0,96).map(function(p){return cardHTML(p,"")}).join("");
 if(q&&!hits.length)searchGrid.innerHTML='<p class="empty">No products matched. Try "birth flower", "puzzle" or "mug", or email '+EMAIL+'.</p>';
 badges();
}
function renderWishlist(){
 var g=$("#wishGrid");if(!g||!window.SEARCH_INDEX)return;
 var wish=store("freeitover_wishlist",[]);
 var items=window.SEARCH_INDEX.filter(function(p){return wish.indexOf(p.sku)>=0});
 g.innerHTML=items.map(function(p){return cardHTML(p,"")}).join("");
 $("#wishCount").textContent=items.length+" item(s)";
 $("#wishEmpty").style.display=items.length?"none":"block";
 badges();
}
renderWishlist();
/* cart page */
var cartBox=$("#cartItems");
function renderCart(){
 if(!cartBox)return;
 var cart=store("freeitover_cart",[]);
 $("#cartEmpty").style.display=cart.length?"none":"block";
 $("#cartFoot").hidden=!cart.length;
 var total=0;
 cartBox.innerHTML=cart.map(function(it,i){
  total+=it.price*it.qty;
  var opts=(it.options||[]).map(function(o){
   return "<li>"+String(o.label).replace(/</g,"&lt;")+": "+
    String(o.value).replace(/</g,"&lt;")+"</li>"}).join("");
  return '<div class="citem"><a href="'+it.url+'"><img src="'+it.img+'" alt=""></a>'+
   '<div><a class="ci-t" href="'+it.url+'">'+String(it.title).replace(/</g,"&lt;")+'</a>'+
   '<div class="sku">SKU: '+it.sku+'</div><ul>'+opts+'</ul></div>'+
   '<div class="ci-r"><div>'+money(it.price)+' × '+
   '<button data-dec="'+i+'">−</button> '+it.qty+' <button data-inc="'+i+'">+</button></div>'+
   '<div><b>'+money(it.price*it.qty)+'</b></div>'+
   '<button data-del="'+i+'">Remove</button></div></div>';
 }).join("");
 $("#cartTotal").textContent=money(total);
 badges();
}
if(cartBox){
 renderCart();
 cartBox.addEventListener("click",function(e){
  var cart=store("freeitover_cart",[]),b=e.target;
  if(b.dataset.inc!==undefined&&b.dataset.inc!=="")cart[+b.dataset.inc].qty++;
  else if(b.dataset.dec!==undefined&&b.dataset.dec!=="")
   cart[+b.dataset.dec].qty=Math.max(1,cart[+b.dataset.dec].qty-1);
  else if(b.dataset.del!==undefined&&b.dataset.del!=="")cart.splice(+b.dataset.del,1);
  else return;
  save("freeitover_cart",cart);renderCart();
 });
 $("#cartClear").addEventListener("click",function(){
  save("freeitover_cart",[]);renderCart();});
 $("#cartMail").addEventListener("click",function(){
  var cart=store("freeitover_cart",[]),lines=["Hello FreeitOver,","",
   "I would like to inquire about these items:",""],total=0;
  cart.forEach(function(it){
   total+=it.price*it.qty;
   lines.push("- "+it.title+" ("+it.sku+") x"+it.qty+" = "+money(it.price*it.qty));
   (it.options||[]).forEach(function(o){lines.push("    "+o.label+": "+o.value)});});
  lines.push("","Subtotal (before shipping/tax): "+money(total),"",
   "Please confirm production time, shipping and how to pay. Thank you!");
  window.location.href="mailto:"+EMAIL+"?subject="+
   encodeURIComponent("Order inquiry - FreeitOver cart")+
   "&body="+encodeURIComponent(lines.join("\n"));
 });
}
})();
