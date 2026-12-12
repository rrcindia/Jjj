
const ROOT="";
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>Number(String(s||'').replace(/[^\d.]/g,''))||0,rs=n=>'₹'+n.toLocaleString('en-IN');
const GROUPS={Drinkware:['Tumbler','Stanley Quencher','Stanley IceFlow','Stanley Vitalize','Bottle','Travel Mug','Warm Tiffin','Ceramic Tumbler'],Tableware:['Coffee Mug','Glassware','Glass Tumbler Set','Carafe Set','Glass Bottle Set','Tea Glass Set','Coffee Glass Set','Gift Set'],Lighting:['Table Lamps','Wall Sconces'],Decor:['Accessory','Personalised']};
const ld=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let PRODUCTS=BASE_PRODUCTS.slice(),bag=ld('nestasia_bag'),wish=ld('nestasia_wishlist');
const soldOut=p=>p.soldOut===true||p.available===false||/sold out|out of stock|unavailable/i.test(p.stock||'');
const imgs=p=>[...new Set([p.image,...(p.gallery||[]),...(p.variants||[]).map(v=>v&&v.image)].filter(Boolean))];
const pct=p=>{const a=num(p.price),b=num(p.oldPrice);return b>a&&a?Math.round((b-a)/b*100):0};
const byId=id=>PRODUCTS.find(p=>String(p.id)===String(id));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
function cardHTML(p){const d=pct(p);return `<div class="card"><a href="product.html?id=${encodeURIComponent(p.id)}"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(p.image)}" alt="${esc(p.name)}"></a><div class="b"><div style="min-height:44px">${esc(p.name)}</div><b>${esc(p.price)}</b>${p.oldPrice?`<span class="old">${esc(p.oldPrice)}</span>`:''}${d?` <span class="off">${d}% off</span>`:''}<div class="off">${soldOut(p)?'Sold out':esc(p.stock||'In stock')}</div><div class="bar"><a class="btn" href="product.html?id=${encodeURIComponent(p.id)}">View Product</a><button class="btn o" onclick="toggleWish('${p.id}')" aria-label="Wishlist">♡</button></div></div></div>`}
function toggleWish(id){id=String(id);wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];sv('nestasia_wishlist',wish);counts()}
function addBag(id,v=0,q=1){const x=bag.find(r=>String(r.id)===String(id)&&(r.variant||0)===v);x?x.qty+=q:bag.push({id,variant:v,qty:q});sv('nestasia_bag',bag);counts();alert('Added to cart')}
function counts(){const a=$('#cc'),b=$('#wc');if(a)a.textContent=bag.reduce((n,x)=>n+x.qty,0);if(b)b.textContent=wish.length}
function orderId(){return 'NST'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase()}
function waOpen(lines,extra){const id=orderId();let t=0;const body=lines.map(l=>{const sub=num(l.price)*l.qty;t+=sub;return `Product: ${l.name}\nProduct ID: ${l.id}\nColour / Variant: ${l.vn}\nQuantity: ${l.qty}\nPrice: ${l.price}`}).join('\n\n');
 const msg=`Hello NESTASIA! I would like to buy:\n\nOrder ID: ${id}\n\n${body}\n\nTotal: ${rs(t)}${extra?'\n'+extra:''}\n\nPlease confirm availability and delivery details.`;
 window.open('https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(msg),'_blank','noopener')}
function chrome(){document.body.insertAdjacentHTML('afterbegin',`<div id="ld">NESTASIA</div><header><button class="ic" id="bk" onclick="goBack()" aria-label="Back" style="background:none;border:0;font-size:20px;cursor:pointer">←</button><a class="logo" href="index.html">NESTASIA</a><nav><a href="index.html">Home</a><a href="shop.html">Shop</a><a href="categories.html">Categories</a><a href="about.html">About Us</a><a href="services.html">Services</a><a href="contact.html">Contact</a></nav><a class="ic" href="shop.html?focus=1">🔍</a><a class="ic" href="account.html">Account</a><a class="ic" href="wishlist.html">♡<sup id="wc"></sup></a><a class="ic" href="cart.html">Cart<sup id="cc"></sup></a></header>`);
 document.body.insertAdjacentHTML('beforeend',`<footer><div class="g"><div><b>SHOP</b><a href="shop.html">All Products</a><a href="categories.html">Categories</a><a href="shop.html?sort=new">New Arrivals</a><a href="shop.html?sort=discount">Best Sellers</a></div><div><b>CUSTOMER SERVICE</b><a href="contact.html">Contact Us</a><a href="tracking.html">Order Tracking</a><a href="account.html">My Account</a><a href="faq.html">FAQs</a><a href="shipping-policy.html">Shipping Policy</a><a href="return-policy.html">Return &amp; Refund Policy</a></div><div><b>ABOUT</b><a href="about.html">About NESTASIA</a><a href="services.html">Our Services</a><a href="privacy-policy.html">Privacy Policy</a><a href="terms.html">Terms &amp; Conditions</a></div></div></footer>`);counts();addEventListener('load',()=>document.body.classList.add('ready'));setTimeout(()=>document.body.classList.add('ready'),1500)}
// live sync: same Firestore "products" collection + same merge rules as the original site (admin edits appear everywhere)
function live(cb){try{if(!firebase.apps.length)firebase.initializeApp(FIREBASE_CONFIG);firebase.firestore().collection('products').onSnapshot(s=>{const m={};s.forEach(d=>m[d.id]=d.data());const ids=new Set(BASE_PRODUCTS.map(p=>String(p.id)));
 PRODUCTS=BASE_PRODUCTS.map(p=>m[p.id]?Object.assign({},p,m[p.id]):p).concat(Object.keys(m).filter(k=>!ids.has(k)).map(k=>m[k])).filter(p=>!p.deleted&&p.name);cb()},e=>cb())}catch(e){}}
function start(render){chrome();render();live(render)}

function goBack(){if(history.length>1&&document.referrer&&document.referrer.indexOf(location.host)>-1)history.back();else location.href=ROOT+"index.html"}
