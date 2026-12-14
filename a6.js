
const CONFIG={
whatsapp:"5517996255697",
whatsappLabel:"(17) 99625-5697",
instagram:"nc_mundodapesca",
instagramUrl:"https://www.instagram.com/nc_mundodapesca/",
city:"Fernandópolis",state:"SP",
groupUrl:"",
passwordHash:2085707269,adminPasswordHint:"4 dígitos",
sessionHours:12,
github:{owner:"riancarlos2266-blip",repo:"nc-nicolas-carabina",branch:"main",file:"produtos.json",imagesDir:"images/produtos"}
};
const CATS=[{id:"molinete",nome:"Molinete"},{id:"carretilha",nome:"Carretilha"},{id:"varas-linhas",nome:"Varas e linhas"},{id:"anzois",nome:"Anzóis"},{id:"castores-boias",nome:"Castores e boias"},{id:"caixas-acessorios",nome:"Caixas e acessórios"}];
const S={produtos:[],cart:(()=>{try{return JSON.parse(localStorage.getItem("nc_cart")||"[]")}catch(e){return[]}})(),q:"",cat:"",draft:null};
const saveCart=()=>{try{localStorage.setItem("nc_cart",JSON.stringify(S.cart))}catch(e){}};
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=(t)=>String(t==null?"":t).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const wa=(msg)=>`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
function wp(p){return wa(`Olá! Quero consultar o produto: ${p.nome} (sob encomenda).`)}
const fmt=(v)=>{if(v===""||v==null)return "";const n=Number(String(v).replace(",","."));if(!isFinite(n)||n<=0)return "";return n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})};

function hash(txt){let h=5381;for(let i=0;i<txt.length;i++){h=(h*33)^txt.charCodeAt(i)}return h>>>0}
function b64(txt){const b=new TextEncoder().encode(txt);let s="";for(const x of b)s+=String.fromCharCode(x);return btoa(s)}

async function loadProdutos(){
 try{
  const r=await fetch("produtos.json?t="+Date.now(),{cache:"no-store"});
  if(!r.ok)throw new Error("HTTP "+r.status);
  S.produtos=await r.json();
  if(window.__pratinho) window.__pratinho.set();
 }catch(e){
  S.produtos=window.__FALLBACK__||[];
  if(window.__pratinho) window.__pratinho.set();
  console.warn("produtos.json indisponível",e);
 }
 render();iniciarPratinho();
}

function linkifyLic(c){
 if(!c)return "";
 return `<a href="${esc(c.pagina)}" target="_blank" rel="noopener nofollow">${esc(c.texto||"Wikimedia Commons")}</a>`;
}
function card(p,eager){
 const preco=fmt(p.preco);
 return `<article class="card" id="p-${esc(p.id)}">
  <div class="ph">${p.foto?`<picture><source type="image/webp" srcset="${esc(p.foto)}"><img src="${esc(p.fotoJpg||p.foto)}" width="860" height="860" alt="${esc(p.nome)}" loading="lazy" decoding="async"></picture>`:`<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(160deg,#0e2a1c,#07100c);color:#6f7f77;font-size:11px;letter-spacing:.14em;text-transform:uppercase">Foto em breve</div>`}<span class="badge">Venda sob encomenda</span></div>
  <div class="bd">
   <h4>${esc(p.nome)}</h4>
   <p class="ds">${esc(p.descricao)}</p>
   <div class="pr">${preco?`<b>${preco}</b>`:`<b>Sob consulta</b>`}<small>preço confirmado no atendimento</small></div>
   <div class="acts">
    <a class="btn btn-wa" href="${wp(p)}" target="_blank" rel="noopener">Consultar no WhatsApp</a>
    <button class="btn btn-ghost" data-add="${esc(p.id)}">+ Carrinho</button>
   </div>
   ${p.credito&&p.credito.pagina?`<div class="cred">Foto: ${linkifyLic(p.credito)}</div>`:`<div class="cred">Foto ilustrativa</div>`}
  </div>
 </article>`;
}

function render(){
 const cats=CATS.map(c=>({...c,n:S.produtos.filter(p=>p.categoria===c.id).length}));
 const chipHtml=`<button class="chip ${S.cat===""?"on":""}" data-cat="">Tudo</button>`+cats.filter(c=>c.n).map(c=>`<button class="chip ${S.cat===c.id?"on":""}" data-cat="${c.id}">${esc(c.nome)}</button>`).join("");
 $("#chips").innerHTML=chipHtml;
 $("#cat-grid").innerHTML=cats.map((c,i)=>`<a class="cat-card" href="#sec-${c.id}"><span class="num">0${i+1}</span><b>${esc(c.nome)}</b><small>${esc(descCat(c.id))}</small><span class="cnt">${c.n} ${c.n===1?"item":"itens"}</span></a>`).join("");
 const q=S.q.trim().toLowerCase();
 let html="";let ncard=0;
 cats.forEach(c=>{
  if(S.cat&&S.cat!==c.id)return;
  if(q&&c.n===0)return;
  const lista=S.produtos.filter(p=>p.categoria===c.id).filter(p=>!q||(p.nome+" "+p.descricao+" "+(p.tags||[]).join(" ")).toLowerCase().includes(q));
  if(!lista.length)return;
  html+=`<div class="cat-block" id="sec-${c.id}"><div class="cat-head"><h3>${esc(c.nome)}</h3><span>${lista.length} ${lista.length===1?"item":"itens"} · sob encomenda</span></div><div class="grid">${lista.map((p)=>card(p,(ncard++)<6)).join("")}</div></div>`;
 });
 $("#catalogo").innerHTML=html||`<div class="empty" id="sem-resultado">Nenhum produto encontrado para essa busca.</div>`;
 renderCredits();
}

function descCat(id){
 const m={molinete:"Molinetes frontais e de tampão para rio, represa e pesqueiro.",carretilha:"Carretilhas de perfil baixo e redondo para iscas artificiais.","varas-linhas":"Varas, conjuntos, linhas mono e multifilamento.",anzois:"Anzóis simples, curvos e triplos em várias numerações.","castores-boias":"Boias cevadeiras, de boleio e para correnteza.","caixas-acessorios":"Caixas, bolsas, alicates e acessórios de montagem."};
 return m[id]||"";
}

const PRAT={lista:[],imgs:[],atual:-1,reduzido:window.matchMedia("(prefers-reduced-motion: reduce)").matches};
function iniciarPratinho(){
 const disco=$("#pratinho-disco");if(!disco)return;
 const lista=S.produtos.filter(p=>p.foto).slice(0,4);
 if(!lista.length)return;
 PRAT.lista=lista;PRAT.atual=0;
 disco.innerHTML=lista.map((p,i)=>`<img src="${esc(p.foto)}" width="300" height="300" alt="${esc(p.nome)}" class="${i===0?"on":""}" decoding="async">`).join("");
 PRAT.imgs=[...disco.querySelectorAll("img")];
 atualizaLegenda(0);
 disco.onclick=irParaProduto;
 disco.onkeydown=(e)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();irParaProduto()}};
}
function atualizaLegenda(i){const p=PRAT.lista[i];if(!p)return;$("#pratinho-nome").textContent=p.nome;$("#pratinho-legenda").href=wp(p)}
function irParaProduto(){
 const p=PRAT.lista[PRAT.atual];if(!p)return;
 const alvo=document.getElementById("p-"+p.id);if(!alvo)return;
 alvo.scrollIntoView({behavior:"smooth",block:"center"});
 alvo.style.outline="2px solid var(--gold)";alvo.style.outlineOffset="3px";
 setTimeout(()=>{alvo.style.outline="";alvo.style.outlineOffset=""},1800);
}
function aoRolar(){
 const disco=$("#pratinho-disco");if(!disco||!PRAT.lista.length)return;
 const y=window.scrollY||window.pageYOffset;
 const alt=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 const prog=Math.min(.999,Math.max(0,y/alt));
 const i=Math.floor(prog*PRAT.lista.length);
 if(i!==PRAT.atual){
  PRAT.atual=i;
  PRAT.imgs.forEach((im,k)=>im.classList.toggle("on",k===i));
  atualizaLegenda(i);
  const c=$("#pratinho");c.classList.remove("troca");void c.offsetWidth;c.classList.add("troca");
 }
 if(!PRAT.reduzido)disco.style.transform=`rotate(${y*0.18}deg)`;
}

function renderCredits(){
 const seen=new Set();
 const rows=S.produtos.map(p=>p.credito).filter(c=>c&&!seen.has(c.pagina)&&seen.add(c.pagina));
 $("#credit-list").innerHTML=rows.map(c=>`<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)">${esc(c.autor||"—")} · ${esc(c.fonte||"")} · ${esc(c.licenca||"")} — <a href="${esc(c.pagina)}" target="_blank" rel="noopener nofollow" style="color:#c9a227">ver original</a></div>`).join("")||"<div>Sem imagens cadastradas.</div>";
}

function renderCart(){
 saveCart();
 const c=$("#cart-count");
 c.textContent=S.cart.reduce((n,i)=>n+i.qtd,0);
 c.classList.toggle("hide",!S.cart.length);
 const body=$("#drawer-body");
 if(!S.cart.length){body.innerHTML='<div class="empty">Seu carrinho está vazio.<br>Adicione produtos e envie a lista pelo WhatsApp.</div>';return}
 body.innerHTML=S.cart.map(it=>{const p=S.produtos.find(x=>x.id===it.id)||{};return `<div class="ci"><img src="${esc(p.foto||"")}" width="56" height="56" alt="" loading="lazy"><div class="t"><b>${esc(p.nome||it.id)}</b><small>Sob encomenda${fmt(p.preco)?` · ${fmt(p.preco)}`:""}</small><div class="qty"><button data-dec="${esc(it.id)}" aria-label="Menos">−</button><span>${it.qtd}</span><button data-inc="${esc(it.id)}" aria-label="Mais">+</button><button data-del="${esc(it.id)}" style="width:auto;padding:0 8px;font-size:10.5px;color:#ff9c8a">remover</button></div></div></div>`}).join("");
}

function addCart(id){const f=S.cart.find(i=>i.id===id);if(f)f.qtd++;else S.cart.push({id,qtd:1});saveCart();renderCart();openDrawer()}
function openDrawer(){$("#drawer").classList.add("open")}
function closeDrawer(){$("#drawer").classList.remove("open")}

function checkout(){
 if(!S.cart.length)return;
 const linhas=S.cart.map(it=>{const p=S.produtos.find(x=>x.id===it.id)||{};return `• ${p.nome||it.id} — ${it.qtd} ${it.qtd>1?"unidades":"unidade"}${fmt(p.preco)?` (${fmt(p.preco)} cada)`:""}`});
 const msg=`Olá! Vim pelo site da NC Nicolas Carabina e quero fazer uma encomenda:\n\n${linhas.join("\n")}\n\nAguardo a confirmação de disponibilidade, valor e prazo. Obrigado!`;
 window.open(wa(msg),"_blank","noopener");
}

function links(){
 const m=CONFIG.whatsapp;
 const geral=wa(`Olá! Vim pelo site da NC Nicolas Carabina e gostaria de mais informações.`);
 ["hd-wa","hero-wa","enc-wa","c-wa-btn","f-wa","float-wa"].forEach(id=>{const e=$("#"+id);if(e)e.href=geral});
 $("#c-ig").textContent="@"+CONFIG.instagram;
 $("#c-ig-btn").href=CONFIG.instagramUrl; $("#f-ig").href=CONFIG.instagramUrl;
 const _cwa=$("#c-wa");if(_cwa)_cwa.textContent=CONFIG.whatsappLabel;
 const _fwa=$("#f-wa");if(_fwa)_fwa.textContent="Falar no WhatsApp";
 $("#c-city").textContent=CONFIG.city+" — "+CONFIG.state;
 if(CONFIG.groupUrl){$("#c-group").classList.remove("hide");$("#c-group-btn").href=CONFIG.groupUrl}
 $("#ano").textContent=new Date().getFullYear();
 $("#repo-label").textContent=CONFIG.github.owner+"/"+CONFIG.github.repo;
}

function gate(){
 const modal=$("#gate");
 const abrirGate=()=>{modal.classList.add("open");$("#gate-err").textContent="";setTimeout(()=>$("#pw").focus(),80)};
 $("#btn-lock").onclick=abrirGate;
 $("#btn-lock-top").onclick=abrirGate;
 $("#gate-x").onclick=()=>modal.classList.remove("open");
 $("#credit-x").onclick=()=>$("#credit").classList.remove("open");
 modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open")});
 $("#pw").addEventListener("keydown",e=>{if(e.key==="Enter")entrar()});
 $("#gate-go").onclick=entrar;
 async function entrar(){
  const v=$("#pw").value.trim();
  if(v.length===4&&hash(v)===CONFIG.passwordHash){
   sessionStorage.setItem("nc_admin",String(Date.now()));
   modal.classList.remove("open"); $("#pw").value="";
   openAdmin();
  }else{
   $("#gate-err").textContent="Senha incorreta. Tente de novo.";
   $("#pw").value="";$("#pw").focus();
  }
 }
 const t=Number(sessionStorage.getItem("nc_admin")||0);
 if(t&&Date.now()-t<CONFIG.sessionHours*3600*1000){/* sessão ativa */}
}

/* ---------- painel ---------- */
const GH={
 token(){return localStorage.getItem("nc_gh_token")||""},
 repo(){const g=CONFIG.github;return g.owner+"/"+g.repo},
 async get(path){
  const r=await fetch(`https://api.github.com/repos/${this.repo()}/contents/${path}?ref=${CONFIG.github.branch}`,{headers:this.h()});
  if(r.status===404)return null;
  if(!r.ok)throw new Error("GitHub "+r.status);
  return r.json();
 },
 async put(path,contentB64,msg){
  const cur=await this.get(path);
  const body={message:msg||"Atualiza catálogo — painel NC",content:contentB64,branch:CONFIG.github.branch};
  if(cur&&cur.sha)body.sha=cur.sha;
  const r=await fetch(`https://api.github.com/repos/${this.repo()}/contents/${path}`,{method:"PUT",headers:{...this.h(),"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!r.ok){const t=await r.text();throw new Error("GitHub "+r.status+" "+t.slice(0,120))}
  return r.json();
 },
 h(){return{Authorization:"Bearer "+this.token(),Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}}
};

let ADM_EDIT=[];
function openAdmin(){
 $("#adm").classList.add("open");
 ADM_EDIT=JSON.parse(JSON.stringify(S.produtos));
 renderAdmin();
 const t=GH.token();
 if(t){$("#gh-status").textContent="token salvo";$("#gh-status").classList.remove("bad")}
}
function renderAdmin(){
 const body=$("#adm-body");
 body.innerHTML=CATS.map(c=>{
  const items=ADM_EDIT.map((p,i)=>({p,i})).filter(x=>x.p.categoria===c.id);
  return `<div class="adm-sec" data-sec="${c.id}"><h4>${esc(c.nome)} <em>${items.length}</em></h4>
  ${items.map(({p,i})=>`<div class="prow" data-i="${i}">
   ${p.foto?`<img class="th" src="${esc(p.foto)}" width="64" height="64" alt="" loading="lazy">`:`<div class="th" style="display:grid;place-items:center;font-size:9px;color:#6f7f77;text-align:center">sem foto</div>`}
   <div class="f">
    <div class="row"><input class="nm" value="${esc(p.nome)}" data-f="nome" placeholder="Nome do produto"><input class="pc" value="${esc(p.preco||"")}" data-f="preco" placeholder="Preço (R$)"></div>
    <textarea data-f="descricao" placeholder="Descrição">${esc(p.descricao)}</textarea>
    <div class="row">
     <label class="act">Trocar foto<input type="file" accept="image/*" class="hide" data-photo="${i}"></label>
     <button class="act" data-save="${i}">Salvar</button>
     <button class="act del" data-del="${i}">Remover</button>
    </div>
   </div>
  </div>`).join("")||`<p style="color:#7d8c84;font-size:12px">Nenhum produto nesta seção.</p>`}
  <button class="act" data-new="${c.id}" style="border:1px dashed var(--line);border-radius:8px;padding:8px 12px;font-size:11.5px;margin-top:4px">+ Novo produto em ${esc(c.nome)}</button>
  </div>`;
 }).join("");
}
function setStatus(txt,bad){const e=$("#save-status");e.textContent=txt;e.style.color=bad?"#ff9c8a":"#8fd6a8"}

async function publicar(){
 if(!GH.token()){setStatus("sem token — use “Baixar produtos.json” e suba o arquivo no GitHub",true);return false}
 setStatus("publicando…");
 try{
  await GH.put(CONFIG.github.file,b64(JSON.stringify(ADM_EDIT,null,2)),"Catálogo: alterações pelo painel");
  S.produtos=JSON.parse(JSON.stringify(ADM_EDIT));
  render();
  setStatus("publicado no site ✓");
  return true;
 }catch(e){setStatus("falhou: "+e.message,true);return false}
}

async function trocarFoto(i,file){
 const img=new Image();
 const url=URL.createObjectURL(file);
 img.onload=async()=>{
  const size=860,c=document.createElement("canvas");c.width=c.height=size;
  const ctx=c.getContext("2d");
  const s=Math.min(img.width,img.height);
  ctx.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,size,size);
  const webp=c.toDataURL("image/webp",0.76).split(",")[1];
  const jpg=c.toDataURL("image/jpeg",0.8).split(",")[1];
  const id=ADM_EDIT[i].id;
  ADM_EDIT[i].foto=`${CONFIG.github.imagesDir}/${id}.webp`;
  ADM_EDIT[i].fotoJpg=`${CONFIG.github.imagesDir}/${id}.jpg`;
  ADM_EDIT[i].credito={autor:"Foto da loja",fonte:"NC Nicolas Carabina",licenca:"—",pagina:"",texto:"Foto da loja"};
  renderAdmin();
  if(GH.token()){
   try{
    await GH.put(`${CONFIG.github.imagesDir}/${id}.webp`,webp,"Foto do produto "+id);
    await GH.put(`${CONFIG.github.imagesDir}/${id}.jpg`,jpg,"Foto do produto "+id+" (jpg)");
    await publicar();
   }catch(e){setStatus("foto não publicada: "+e.message,true)}
  }else{setStatus("foto trocada localmente — configure o token para publicar",true)}
  URL.revokeObjectURL(url);
 };
 img.src=url;
}

function bindAdmin(){
 $("#adm-close").onclick=()=>$("#adm").classList.remove("open");
 $("#adm-body").addEventListener("input",e=>{
  const i=e.target.closest(".prow")?.dataset.i; if(i==null)return;
  const f=e.target.dataset.f; if(!f)return;
  ADM_EDIT[Number(i)][f]=e.target.value;
 });
 $("#adm-body").addEventListener("change",e=>{
  const ph=e.target.dataset.photo;
  if(ph!=null&&e.target.files[0])trocarFoto(Number(ph),e.target.files[0]);
 });
 $("#adm-body").addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.save!=null){const i=Number(b.dataset.save);ADM_EDIT[i].atualizadoEm=new Date().toISOString();await publicar();}
  if(b.dataset.del!=null){
   const i=Number(b.dataset.del);
   if(b.dataset.confirm==="1"){ADM_EDIT.splice(i,1);renderAdmin();await publicar();}
   else{b.dataset.confirm="1";b.textContent="Confirmar remoção?";setTimeout(()=>{b.dataset.confirm="";b.textContent="Remover"},4000)}
  }
  if(b.dataset.new){const cat=b.dataset.new;const id="novo-"+Date.now().toString(36);ADM_EDIT.push({id,nome:"Novo produto",categoria:cat,descricao:"",preco:"",foto:"",fotoJpg:"",credito:null,sobEncomenda:true});renderAdmin();}
 });
 $("#adm-save-all").onclick=publicar;
 $("#adm-export").onclick=()=>{
  const blob=new Blob([JSON.stringify(ADM_EDIT,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="produtos.json";a.click();
 };
 $("#adm-import").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{ADM_EDIT=JSON.parse(await f.text());renderAdmin();setStatus("arquivo importado — clique em Salvar alterações")}
  catch(err){setStatus("arquivo inválido",true)}
 };
 $("#gh-save").onclick=()=>{
  const v=$("#gh-token").value.trim();
  if(!v)return;
  localStorage.setItem("nc_gh_token",v);
  $("#gh-token").value="";$("#gh-status").textContent="token salvo";$("#gh-status").classList.remove("bad");
  setStatus("token salvo — as alterações vão direto para o site");
 };
 $("#gh-token").value="";
}

function bindSite(){
 $("#q").addEventListener("input",e=>{S.q=e.target.value;render()});
 $("#chips").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;S.cat=b.dataset.cat;render()});
 document.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");if(add){addCart(add.dataset.add);return}
  const inc=e.target.closest("[data-inc]");if(inc){const it=S.cart.find(x=>x.id===inc.dataset.inc);if(it)it.qtd++;renderCart();return}
  const dec=e.target.closest("[data-dec]");if(dec){const it=S.cart.find(x=>x.id===dec.dataset.dec);if(it){it.qtd--;if(it.qtd<1)S.cart=S.cart.filter(x=>x.id!==it.id)}renderCart();return}
  const del=e.target.closest("[data-del]");if(del){S.cart=S.cart.filter(x=>x.id!==del.dataset.del);renderCart();return}
 });
 $("#btn-cart").onclick=()=>{$("#drawer").classList.contains("open")?closeDrawer():openDrawer()};
 $("#drawer-x").onclick=closeDrawer;
 $("#checkout").onclick=checkout;
 $("#btn-credit").onclick=()=>$("#credit").classList.add("open");
 $("#burger").onclick=()=>$("#nav").classList.toggle("open");
 let raf=0;
 window.addEventListener("scroll",()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;aoRolar()})},{passive:true});
 window.addEventListener("resize",aoRolar);
 $$("#nav a").forEach(a=>a.onclick=()=>$("#nav").classList.remove("open"));
}


/* ---------- pratinho giratório ---------- */
(function(){
 const wrap=document.getElementById("pratinho"); if(!wrap) return;
 const imgs=[document.getElementById("prato-a"),document.getElementById("prato-b")];
 const disco=wrap.querySelector(".disco");
 const nome=document.getElementById("prato-nome"), sub=document.getElementById("prato-sub");
 const reduzido=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 let lista=[], idx=0, ativo=0, ultimo=-1;
 function mostra(i){
  if(!lista.length) return;
  const n=lista.length; idx=((i%n)+n)%n; const p=lista[idx];
  const outro=1-ativo;
  imgs[outro].src=p.fotoJpg||p.foto;
  const reve=function(){imgs[outro].classList.add("on");imgs[ativo].classList.remove("on");ativo=outro;};
  if(imgs[outro].complete && imgs[outro].naturalWidth>0) reve(); else imgs[outro].onload=reve;
  nome.textContent=p.nome;
  const pr=fmt(p.preco);
  sub.textContent=pr?pr+" · sob encomenda":"Sob consulta · sob encomenda";
  wrap.href=wp(p);
  if(!reduzido){wrap.classList.remove("troca");void wrap.offsetWidth;wrap.classList.add("troca");}
 }
 window.__pratinho={
  set(){
   lista=(S.produtos||[]).filter(p=>p.foto||p.fotoJpg);
   if(!lista.length) return;
   ativo=0;imgs[0].classList.add("on");imgs[1].classList.remove("on");
   imgs[0].src=lista[0].fotoJpg||lista[0].foto;
   nome.textContent=lista[0].nome;
   const pr=fmt(lista[0].preco);sub.textContent=pr?pr+" · sob encomenda":"Sob consulta · sob encomenda";
   wrap.href=wp(lista[0]);idx=0;
  }
 };
 function rolou(){
  if(!lista.length) return;
  const y=window.scrollY||document.documentElement.scrollTop||0;
  const alt=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  const pr=Math.min(0.999,Math.max(0,y/alt));
  const i=Math.floor(pr*lista.length);
  if(i!==idx) mostra(i);
  if(!reduzido&&disco) disco.style.transform="rotate("+(y*0.18)+"deg)";
 }
 window.addEventListener("scroll",rolou,{passive:true});
 window.addEventListener("resize",rolou);
})();

links();bindSite();gate();bindAdmin();loadProdutos();
