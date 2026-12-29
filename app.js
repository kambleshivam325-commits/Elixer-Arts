const db=SUPABASE_URL.startsWith('https://')?supabase.createClient(SUPABASE_URL,SUPABASE_KEY):null;
const $=s=>document.querySelector(s);
const get=(s,k,d)=>{try{return JSON.parse(window[s].getItem(k))??d}catch{return d}};
const put=(s,k,v)=>{try{window[s].setItem(k,JSON.stringify(v));return true}catch{return false}};
let works=[],admin=false,editing=null;
const saved={cart:get('localStorage','cart',[]),wish:get('localStorage','wish',[])};
const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const card=(w,l)=>`<article class="card">${w.img?`<img class="art" src="${w.img}" alt="${esc(w.title)}">`:'<div class="art blank"></div>'}<strong>${esc(w.title)}</strong><br>${[w.cat,w.medium,w.size].filter(Boolean).map(esc).join(', ')}<br>${money(w.price)}<p>${esc(w.desc)}</p>${l=='admin'?`<button data-edit="${w.id}">Edit</button><button data-del="${w.id}">Delete</button>`:l?`<button data-rm="${l}" data-i="${w.id}">Remove</button>`:`<button data-add="cart" data-i="${w.id}">Add to cart</button><button data-add="wish" data-i="${w.id}">Wishlist</button>`}</article>`;
const blanks=n=>`<div class="grid">${'<div class="art blank" role="img" aria-label="Empty artwork space"></div>'.repeat(n)}</div>`;
const grid=(a,l,n=6)=>a.length?`<div class="grid">${a.map(w=>card(w,l)).join('')}</div>`:blanks(n);
const list=(k,title)=>{const a=works.filter(w=>saved[k].includes(w.id));return `<h1>${title}</h1><br>`+(a.length?grid(a,k)+(k=='cart'?`<h2>Total ${money(a.reduce((s,w)=>s+ +w.price,0))}</h2><a class="btn" href="#contact">Enquire to buy</a>`:''):'<p>Nothing here yet. <a href="#gallery">Browse the gallery</a>.</p>')};
const field=(t,l,n='',v='',req=true)=>`<input type="${t}" name="${n}" aria-label="${l}" placeholder="${l}" value="${esc(v)}" ${req?'required':''}>`;
const form=(id,title,note,fields,label)=>`<div class="narrow"><h1>${title}</h1><p>${note}</p><form id="${id}">${fields}<button>${label}</button></form><p id="msg" role="status"></p></div>`;
function adminPage(){if(!admin)return '<h1>Admin only</h1><p><a href="#login">Log in with the admin email</a>.</p>';
const w=works.find(x=>x.id===editing)||{};
return form('art',w.id?'Edit artwork':'Add artwork','Changes are visible to all visitors.',
`<input type="file" name="file" accept="image/*" aria-label="Artwork image">${field('text','Title','title',w.title)}<select name="cat" aria-label="Category">${['Portfolio','Pencil Sketch','Painting'].map(c=>`<option ${w.cat==c?'selected':''}>${c}</option>`).join('')}</select>${field('text','Medium','medium',w.medium,false)}${field('text','Size','size',w.size,false)}${field('number','Price in ₹','price',w.price)}<textarea name="desc" rows="3" aria-label="Description" placeholder="Description">${esc(w.desc)}</textarea>`,w.id?'Save changes':'Add artwork')+`<button data-out="1">Log out</button><h2>Your artworks</h2>${works.length?grid(works,'admin'):'<p>No artworks yet.</p>'}`}
const pages={
home:()=>`<section class="hero"><div><h1>Colour that stays with you</h1><p>Original art by Shivam Kamble.</p><a class="btn" href="#gallery">View artworks</a></div><div class="drop" aria-hidden="true"></div></section><h2>About Elixer Art</h2><p>Elixer Art is where Shivam Kamble turns moods, seasons and memories into art. Every piece is made to bring a little life into the room it lives in.</p><h2>Featured works</h2>${grid(works.slice(0,3),'',3)}`,
gallery:()=>`<h1>Gallery</h1><input id="q" type="search" aria-label="Search artworks" placeholder="Search by title"><br><br><div id="res">${grid(works)}</div>`,
wishlist:()=>list('wish','Wishlist'),
cart:()=>list('cart','Cart'),
contact:()=>form('demo','Buy or commission','Tell me which piece you like or what you want made.',field('text','Your name')+field('email','Your email')+'<textarea rows="4" aria-label="Message" placeholder="Message" required></textarea>','Send enquiry'),
login:()=>form('login','Log in','For the site owner.',field('email','Email','email')+field('password','Password','password'),'Log in'),
admin:adminPage};
const paths={home:'M3 11l9-8 9 8M5 10v10h14V10',gallery:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4',wishlist:'M12 20C-4 10 6-1 12 7c6-8 16 3 0 13z',cart:'M3 4h3l2 11h10l3-8H7M9 20h.01M17 20h.01',contact:'M3 5h18v14H3zM3 6l9 7 9-7',login:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-8 15-8 16 0',admin:'M4 20h4L19 9l-4-4L4 16z'};
const ico=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[p]}"/></svg>`;
function show(){const k=pages[location.hash.slice(1)]?location.hash.slice(1):'home';
$('#nav').innerHTML=['home','gallery','wishlist','cart','contact',admin?'admin':'login'].map(p=>{const s=p=='cart'?saved.cart:p=='wishlist'?saved.wish:null;return `<a href="#${p}" ${p==k?'aria-current="page"':''}>${ico(p)}${p[0].toUpperCase()+p.slice(1)}${s?` (${works.filter(w=>s.includes(w.id)).length})`:''}</a>`}).join('');
$('#app').innerHTML=pages[k]()}
let armed=null;
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.out){db.auth.signOut().then(()=>{admin=false;location.hash='home';show()});return}
if(d.edit){editing=d.edit;show();scrollTo(0,0);return}
if(d.del){if(armed!==d.del){armed=d.del;b.textContent='Tap again to delete';return}remove(d.del);return}
const k=d.add||d.rm;if(!k)return;saved[k]=saved[k].filter(x=>x!==d.i);if(d.add)saved[k].push(d.i);put('localStorage',k,saved[k]);const y=scrollY;show();scrollTo(0,y)});
const shrink=f=>new Promise((ok,no)=>{const i=new Image(),r=new FileReader();r.onerror=no;i.onerror=no;i.onload=()=>{const s=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.8))};r.onload=()=>i.src=r.result;r.readAsDataURL(f)});
addEventListener('submit',async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),say=t=>$('#msg').textContent=t;
if(f.id=='demo'){const [name,email,msg]=[...f.elements].map(x=>x.value);location.href=`mailto:${ADMIN}?subject=${encodeURIComponent('Elixer Art enquiry from '+name)}&body=${encodeURIComponent(msg+'\n\nReply to: '+email)}`;return say('Your email app should open. Press send there.')}
if(!db)return say('Supabase is not set up yet. See README.md.');
if(f.id=='login'){const {data,error}=await db.auth.signInWithPassword({email:v.email.trim(),password:v.password});if(error)return say(error.message);admin=data.user.email===ADMIN;if(!admin){await db.auth.signOut();return say('This account is not the admin.')}location.hash='admin';return}
const old=works.find(w=>w.id===editing),file=v.file;delete v.file;let img=old?.img;say('Saving…');
try{if(file&&file.size){const blob=await (await fetch(await shrink(file))).blob(),path=Date.now()+'.jpg';const up=await db.storage.from('artworks').upload(path,blob,{contentType:'image/jpeg'});if(up.error)throw up.error;img=db.storage.from('artworks').getPublicUrl(path).data.publicUrl}
const row={title:v.title,cat:v.cat,medium:v.medium,size:v.size,price:+v.price,descr:v.desc,img:img||null};
const {error}=await (old?db.from('artworks').update(row).eq('id',old.id):db.from('artworks').insert(row));if(error)throw error;
if(old?.img&&old.img!==img)await db.storage.from('artworks').remove([old.img.split('/').pop()]);
editing=null;await load();show()}catch(err){say('Not saved: '+(err.message||'could not read that image.'))}});
async function remove(id){const w=works.find(x=>x.id===id),{error}=await db.from('artworks').delete().eq('id',id);if(error)return alert(error.message);if(w.img)await db.storage.from('artworks').remove([w.img.split('/').pop()]);editing=null;await load();show()}
async function load(){if(!db)return;const {data,error}=await db.from('artworks').select('*').order('created_at',{ascending:false});if(!error)works=data.map(r=>({...r,id:String(r.id),desc:r.descr}))}
addEventListener('input',e=>{if(e.target.id=='q')$('#res').innerHTML=grid(works.filter(w=>w.title.toLowerCase().includes(e.target.value.toLowerCase())))});
addEventListener('hashchange',()=>{editing=null;show();scrollTo(0,0)});show();
(async()=>{if(db){const {data}=await db.auth.getSession();admin=data.session?.user.email===ADMIN;await load();show()}})();
