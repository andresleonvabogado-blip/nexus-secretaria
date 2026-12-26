(() => {
'use strict';
const $=k=>document.getElementById(k),html=(k,h)=>$(k).innerHTML=h,v=k=>$(k)?.value||'',set=(k,t)=>$(k).textContent=t;
const esc=x=>String(x??'').replace(/[<>&'"]/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[t]));
const fold=x=>String(x??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const local=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const today=()=>local(new Date()),day=(n=0,base=today())=>{const d=new Date(base+'T12:00:00');d.setDate(d.getDate()+n);return local(d)};
const nice=x=>x?new Date(x+'T12:00:00').toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric'}):'—';
const cop=x=>Number(x||0).toLocaleString('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0});
const id=()=>crypto.randomUUID(),clone=x=>JSON.parse(JSON.stringify(x));
const paths={home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',inbox:'M3 5h18v14H3zM3 6l9 7 9-7',agenda:'M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M7 14h3m4 0h2m-9 3h2',tasks:'M9 4H4v17h16V9M8 11l4 4L22 3',people:'M8 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M2 21v-2a6 5 0 0 1 12 0v2M16 4a4 4 0 0 1 0 7m1 4a5 5 0 0 1 5 5',orders:'M3 7l9-4 9 4v11l-9 4-9-4ZM3 7l9 4 9-4m-9 4v11',staff:'M4 6h16v15H4zM8 6V3h8v3M4 13h16m-9 0v2h2v-2',money:'M3 6h18v14H3zM3 6l13-3v3m5 5h-6v4h6',word:'M5 3h10l4 4v14H5ZM14 3v6h5M9 12h6m-6 4h5',xls:'M3 4h18v16H3ZM3 9h18M3 14h18M9 9v11m6-11v11',letters:'M4 3h12v14H4ZM8 21h12V7M7 7h6m-6 4h5',pdf:'M3 8V3h6m6 0h6v5m0 8v5h-6m-6 0H3v-5m0-4h18',report:'M4 3v18h17M9 16v-5m5 5V6m5 10V9',plus:'M4 12h16m-8-8v16',menu:'M3 5h18v14H3ZM9 5v14',right:'M4 12h16m-6-6 6 6-6 6',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',check:'M4 12l5 5L20 6',find:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0'};
const I=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]||paths.word}"/></svg>`;
Object.assign(paths,{routines:'M4 5h16M4 12h16M4 19h16M8 2v6m8 1v6M9 16v6',stock:'M3 3h18v5H3zM5 8v13h14V8m-9 4h4',accounts:'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h6',renewals:'M12 6v6l4 2M5 5a10 10 0 1 1-2 10M5 1v5h5'})
paths.turno='M4 7h16l-4-4m4 4-4 4M20 17H4l4 4m-4-4 4-4';paths.folio='M5 3h10l4 4v14H5zM14 3v5h5M8 11h8M8 14h6M13 18h3';
const groups=[['Mi jornada',{home:'Hoy',board:'Tablero',turno:'Entrega de turno',inbox:'Correspondencia',agenda:'Agenda y actas',tasks:'Compromisos',people:'Directorio',routines:'Rutinas'}],['Ofimática',{xls:'Excel y CSV',letters:'Cartas en lote',word:'Word y correos',pdf:'PDF y escaneos',folio:'Foliar PDF'}],['Administración',{accounts:'Cuentas y abonos',stock:'Inventario',orders:'Pedidos',renewals:'Vencimientos',staff:'Ausencias',money:'Caja menor',report:'Informes'}]];
const titles=Object.assign({settings:'Mi oficina'},...groups.map(g=>g[1]));
const sections={accounts:['Por cobrar','Por pagar'],renewals:['Contrato','Póliza','Licencia','Renovación','Garantía'],inbox:['Entrada','Salida','Llamada','Visita'],agenda:['Reunión','Cita'],tasks:['Tarea'],orders:['Pedido'],staff:['Vacaciones','Permiso','Incapacidad'],money:['Egreso','Ingreso']};
const section=t=>Object.keys(sections).find(k=>sections[k].includes(t))||'tasks';
const button=(op,label,cls='',key='',icon='')=>`<button data-a="${op}" data-k="${esc(key)}" class="${cls}">${icon?I(icon):''}${label}</button>`,
 go=(k,t,c='')=>`<button data-go="${k}" class="${c}">${t}</button>`,
 row=(...a)=>`<div class="row">${a.join('')}</div>`,top=(h,p,actions='')=>`<div class="between head"><div><h1>${h}</h1><p>${p}</p></div>${actions}</div>`,
 field=(k,t,x='',type='text',extra='')=>`<label>${t}<input id="${k}" type="${type}" value="${esc(x)}" ${extra}></label>`,
 area=(k,t,x='',r=4)=>`<label>${t}<textarea rows="${r}" id="${k}">${esc(x)}</textarea></label>`,
 select=(k,list,sel='')=>`<select id="${k}">${list.map(o=>{let [key,name]=Array.isArray(o)?o:[o,o];return `<option value="${esc(key)}" ${String(sel)===String(key)?'selected':''}>${esc(name)}</option>`}).join('')}</select>`,
 pick=(k,title,list,sel='')=>`<label>${title}${select(k,list,sel)}</label>`,
 check=(k,t,on=false)=>`<label class="check"><input id="${k}" type="checkbox" ${on?'checked':''}>${t}</label>`,
 empty=(t,p,act='')=>`<div class="empty"><span class="sym">${I('tasks',23)}</span><b>${t}</b><p>${p}</p>${act}</div>`,
 tag=(t,cl='')=>`<span class="tag ${cl}">${esc(t)}</span>`,
 table=(h,rs)=>`<div class="scroll"><table><thead><tr>${h.map(x=>'<th>'+esc(x)+'</th>').join('')}</tr></thead><tbody>${rs.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
const options=['Pendiente','En curso','En espera','Completado','Cancelado'],closed=r=>['Completado','Cancelado'].includes(r.estado);
const due=r=>section(r.tipo)==='agenda'?r.fecha:r.vence||r.fecha;
const status=r=>closed(r)?tag(r.estado,r.estado==='Completado'?'ok':''):due(r)<today()?tag('Vencido','late'):due(r)===today()?tag('Hoy','gold'):tag(r.estado,'blue');
const blank=()=>({profile:{org:'',city:'',sign:'',role:''},counter:0,items:[],contacts:[],templates:[],stock:[],moves:[],payments:[],routines:[]});
let M=blank(),version=0,undo=false,demo=false,screen='home',timer,busy=false,online=true,editDirty=false,dirty=false;
let sheet=null,source=null,plan=null,docs=[],compose=null,batch=null,personal=null,ref='',logpage=0,filtered=[],scope='',pdfBusy=false;

html('nav',groups.map(([h,items])=>`<small>${h}</small>${Object.entries(items).map(([k,t])=>go(k,I(k)+t)).join('')}`).join(''));html('hamb',I('menu',22));
function toast(t,error=false){clearTimeout(timer);set('toast',t);$('toast').className=error?'error':'';$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,error?9000:4500)}
function fail(e){const m=e.message==='Failed to fetch'?'Reabre Secretaría para conectar con el motor local.':e.message||String(e);if($('editor').open&&$('problem'))set('problem',m);else toast(m,true)}
const {ok,U,B,enc,dec,get,commit,pref,unpack,nodes,xml}=NX;
let store,key,cache,pending,template,practice=false;
const pdfFiles=new Map(),secId='secretaria',random=n=>crypto.getRandomValues(new Uint8Array(n)),context=n=>enc('Nexus-web/secretaria/'+n);
function validate(m){
 ok(m&&Number.isInteger(m.counter)&&m.counter>=0&&m.counter<1e8&&Object.keys(m).sort().join()==Object.keys(blank()).sort().join());
 ok(m.profile&&Object.keys(m.profile).sort().join()==Object.keys(blank().profile).sort().join()&&Object.values(m.profile).every(x=>typeof x==='string'&&x.length<=500));
 const idx={},date=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x)),money=x=>Number.isSafeInteger(x)&&x>0&&x<=9e11;
 for(const [k,required] of Object.entries({items:'tipo fecha asunto codigo estado vence',contacts:'nombre',templates:'title body',stock:'sku name unit',moves:'sid reason date',payments:'rid ref date',routines:'name steps'})){
  ok(Array.isArray(m[k])&&m[k].length<=10000,'El límite es de 10.000 registros por sección.');idx[k]=new Map();
  for(let r of m[k]){
   ok(r&&typeof r.id==='string'&&/^[\w-]{1,60}$/.test(r.id)&&!idx[k].has(r.id));idx[k].set(r.id,r);
   ok(Object.entries(r).every(([a,x])=>!/^_|^(constructor|prototype)$/.test(a)&&(typeof x==='string'||Number.isSafeInteger(x))));
   ok(required.split(' ').every(f=>typeof r[f]==='string'&&r[f].trim()),'Faltan datos obligatorios.');
   if(k==='items')ok(date(r.fecha)&&date(r.vence)&&r.fecha<=r.vence&&options.includes(r.estado)&&Object.values(sections).flat().includes(r.tipo),'Revisa el tipo, el estado y las fechas del registro.');
  }
 }
 let payments=new Map(),sku=new Set(),refs=new Set(),stock=new Map();
 for(let p of m.payments){let r=idx.items.get(p.rid);ok(money(p.amount)&&r&&section(r.tipo)==='accounts'&&date(p.date)&&p.date>=r.fecha&&p.date<=today()&&r.estado!=='Cancelado','Verifica la fecha y la cuenta del abono.');payments.set(p.rid,(payments.get(p.rid)||0)+p.amount)}
 for(let r of m.items.filter(x=>section(x.tipo)==='accounts')){
  let paid=payments.get(r.id)||0,k=JSON.stringify([r.tipo,fold(r.nombre),fold(r.origen)]);
  ok(money(r.valor)&&paid<=r.valor&&((paid===r.valor)===(r.estado==='Completado')),'Comprueba el saldo y los abonos.');
  ok(fold(r.nombre)&&fold(r.origen)&&!refs.has(k),'Revisa el tercero y la referencia repetida.');refs.add(k)
 }
 for(let r of m.stock){ok(!sku.has(fold(r.sku))&&[r.min,r.start].every(x=>Number.isInteger(x)&&x>=0&&x<=1e8),'Revisa el código y las existencias iniciales.');sku.add(fold(r.sku));stock.set(r.id,r.start)}
 for(let r of m.moves){let sum=stock.get(r.sid)+r.delta;ok(Number.isInteger(r.delta)&&r.delta&&sum>=0&&sum<=1e8&&date(r.date)&&r.date<=today(),'Revisa la fecha y las existencias disponibles.');stock.set(r.sid,sum)}
 ok(enc(JSON.stringify(m)).length<=15000000,'Se superaron los 15 MB de registros.');return m
}
async function derive(p,s){
 ok(p&&p.length<=512,'Revisa la frase secreta.');
 let base=await crypto.subtle.importKey('raw',enc(p),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:900000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(k,obj,aad){let iv=random(12);return U(new Blob([iv,await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},k,enc(JSON.stringify(obj)))]))}
async function unseal(k,b,aad){try{return JSON.parse(dec(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:aad},k,b.slice(12)))))}catch{throw Error('No se pudo abrir. Verifica la frase y la integridad de la copia.')}}
function fresh(a){ok(a.password===a.confirm,'Las frases no coinciden.');ok([...a.password.trim()].length>=14,'Usa una frase de 14 caracteres o más.')}
const readVersion=(item,k=key)=>unseal(k,item.cipher,context(item.n));
function out(){return {model:clone(cache),revision:store.revision,session:id(),undo:store.versions.length>1}}
async function writeModel(m,label,rev){
 const prev=store;ok(rev===prev.revision,'Vuelve a abrir la oficina.');validate(m);
 let n=rev+1,payload={model:m,at:local(new Date())+'T'+new Date().toTimeString().slice(0,8),label},item={n,cipher:practice?payload:await seal(key,payload,context(n))},next={...prev,revision:n,_rev:id(),versions:[item,...prev.versions.slice(0,7)]};
 if(!practice)await commit([['meta',secId,next]],['meta',secId,prev._rev]);
 store=next;cache=clone(m);return out()
}
function flush(){store=key=cache=template=pending=null;pdfFiles.clear();practice=false}
async function call(op,a={},f=null,x={}){
 if(op==='info')return {configured:!!(await get(secId)),guided:!!(await get('guide23'))};
 if(op==='guideDone')return pref('guide23',true);
 if(['ping','touch'].includes(op))return {};
 if(['lock','exit'].includes(op))return flush();
 if(['demo','create','unlock'].includes(op)){
  flush();practice=op==='demo';
  if(op==='unlock'){store=await get(secId);key=await derive(a.password,store.salt);cache=validate((await readVersion(store.versions[0])).model);return out()}
  store={salt:random(16),revision:-1,versions:[]};
  if(!practice){fresh(a);key=await derive(a.password,store.salt)}
  return writeModel(blank(),'Apertura',-1)
 }
 ok(cache,'Abre la oficina primero.');
 if(op==='save')return writeModel(a.model,'Cambio guardado',a.revision);
 if(op==='undo'||op==='rollback'){let item=ok(op==='undo'?store.versions[1]:store.versions.find(z=>z.n===a.target));return writeModel((practice?item.cipher:await readVersion(item)).model,'Recuperación',a.revision)}
 if(op==='sheet')return readTable(f,+x['X-Tab'],+x['X-Skip']);
 if(op==='xlsx')return B(await book(a.tabs));
 if(op==='word')return B(NX.word(a.title,a.body,a.org));
 if(op==='eml')return B(mail(a.email,a.title,a.body),'message/rfc822');
 if(op==='template'){template=null;let t=await openTemplate(f);template=t;return {key:t.key,body:t.body}}
 if(op==='untpl'){template=null;return}
 if(op==='letters')return letters(a);
 if(['pdf','freepdf','clearpdf','join','extract'].includes(op))return handlePdf(op,a,f);
 ok(!practice&&a.revision===store.revision,'Vuelve a entrar en la oficina.');
 if(op==='history'){let list=[];for(let it of store.versions){let r=await readVersion(it);list.push({n:it.n,at:r.at,label:r.label,items:r.model.items.length})}return {list}}
 if(op==='preview'){
  let m;pending=null;
  if(a.legacy){ok(a.legacy.format==='Secretaria1'&&a.legacy.demo===false);m={...blank(),...a.legacy.model}}
  else{let b=NX.from64(a.file);ok(dec(b.slice(0,5))==='NXS2\0','Elige una copia NXS de Secretaría.');m=await unseal(await derive(a.password,b.slice(5,21)),b.slice(21),b.slice(0,21))}
  pending={rev:a.revision,m:validate(m)};return {org:m.profile.org,items:m.items.length,contacts:m.contacts.length,stock:m.stock.length}
 }
 if(op==='apply'){ok(pending?.rev===a.revision);return writeModel(pending.m,'Copia importada',a.revision)}
 if(op==='backup'||op==='rotate'){
  fresh(a);let salt=random(16),newKey=await derive(a.password,salt);
  if(op==='backup'){let h=await U(new Blob(['NXS2\0',salt]));return new Blob([h,await seal(newKey,cache,h)])}
  let oldKey=await derive(a.current,store.salt),versions=[];
  for(let it of store.versions)versions.push({n:it.n,cipher:await seal(newKey,await readVersion(it,oldKey),context(it.n))});
  await commit([['meta',secId,{...store,salt,versions,_rev:id()}]],['meta',secId,store._rev]);return flush()
 }
 throw Error('Acción no disponible.')
}

async function readTable(f,tab,skip){
 ok(f.size<25000000,'Selecciona un archivo menor de 25 MB.');let b=await U(f),rows=[],sheets=[],notes=[];
 if(/\.xlsx$/i.test(f.name)){
  let z=unpack(b,true);ok(z['xl/workbook.xml']);z=null;let wb=new ExcelJS.Workbook();await wb.xlsx.load(b);sheets=wb.worksheets.map(w=>w.name);let w=ok(wb.worksheets[tab],'Hoja inicial inválida.');ok(w.rowCount<=10101&&w.columnCount<=100&&w.columnCount*w.rowCount<=270000,'La tabla es demasiado grande.');
  let formula=0;
  for(let n=1;n<=w.rowCount;n++){let r=w.getRow(n),a=[];for(let j=1;j<=w.columnCount;j++){
   let c=r.getCell(j),v=c.value;
   if(c.type===ExcelJS.ValueType.Formula){formula++;v=c.result??''}
   a.push(v instanceof Date?v.toISOString().slice(0,10):typeof v==='object'&&v?c.text:String(v??''))
  }rows.push(a)}
  if(formula)notes.push(formula+' fórmulas. Solo se leen resultados guardados. Comprueba las celdas vacías.')
 }else{
  let str=dec(b);if(str.includes('�'))str=new TextDecoder('windows-1252').decode(b);
  let delim=f.name.endsWith('.tsv')?'\t':Papa.parse(str.split(/\r?\n/)[skip]||'',{delimitersToGuess:[',',';','\t','|']}).meta.delimiter; let r=Papa.parse(str,{delimiter:delim});
  ok(!r.errors.some(e=>e.type==='Quotes'),'Revisa las comillas en el CSV.');rows=r.data
 }
 let headers=ok(rows[skip],'Revisa la fila inicial.').map(x=>x.trim());while(headers.length&&!headers.at(-1))headers.pop();
 ok(headers.length&&headers.length<=100&&headers.every(x=>x.length&&!/[{}]/.test(x))&&new Set(headers.map(fold)).size===headers.length,'Revisa los encabezados vacíos o repetidos.');
 rows=rows.slice(skip+1).filter(r=>r.some(x=>x.trim()));
 ok(rows.length&&rows.length<=10000&&rows.length*headers.length<=250000,'Se necesitan entre 1 y 10.000 filas y hasta 250.000 celdas.');
 ok(rows.every(r=>!r.slice(headers.length).some(x=>x.trim())),'Hay columnas sin encabezado.');
 return {headers,rows:rows.map(r=>headers.map((_,i)=>r[i]??'')),sheets,notes}
}
async function book(tabs){
 let wb=new ExcelJS.Workbook();wb.creator='Nexus Secretaría';
 for(let t of tabs){
  let w=wb.addWorksheet(t.name.slice(0,31),{views:[{state:'frozen',ySplit:1}]});
  w.addRow(t.headers);for(let r of t.rows)w.addRow(r.map(x=>typeof x==='number'?x:String(x??'')));
  w.getRow(1).height=26;w.getRow(1).eachCell((c,j)=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF154856'}};c.alignment={vertical:'middle'};let col=w.getColumn(j);
   col.width=Math.min(48,Math.max(16,...[t.headers,...t.rows.slice(0,120)].map(r=>String(r[j-1]??'').length+4)));if(t.money?.includes(j-1))col.numFmt='"$" #,##0;[Red]-"$" #,##0'
  });w.autoFilter={from:'A1',to:{row:1+t.rows.length,column:t.headers.length}}
 }
 return new Uint8Array(await wb.xlsx.writeBuffer())
}
function base64(b){let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)}
function mail(email,subject,body,doc){
 const to=String(email||'').trim();ok(!to||validEmail(to),'Revisa el correo del destinatario.');
 let boundary='Nexus-'+id(),wrap=b=>base64(b).replace(/.{76}/g,'$&\r\n');
 let lines=['X-Unsent: 1','To: '+to,'Subject: =?UTF-8?B?'+base64(enc(subject))+'?=','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(enc(body))];
 if(doc)lines.push('--'+boundary,'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition: attachment; filename="Carta.docx"','Content-Transfer-Encoding: base64','',wrap(doc));
 return enc([...lines,'--'+boundary+'--',''].join('\r\n'))
}
async function openTemplate(f){
 ok(f.size<=5000000,'Usa una plantilla de hasta 5 MB.');let z=unpack(await U(f),true),parts=[],body=[];
 ok(z['word/document.xml']);
 for(let [name,b] of Object.entries(z)){
  if(name.endsWith('.rels'))ok(!nodes(xml(b),'Relationship').some(r=>r.getAttribute('TargetMode')==='External'),'Usa una plantilla sin enlaces externos.');
  if(!/^word\/(document|header\d+|footer\d+)\.xml$/.test(name))continue;
  let d=xml(b);ok(!nodes(d,'instrText').length&&!nodes(d,'fldSimple').length&&!nodes(d,'altChunk').length,'Usa una copia sin campos dinámicos de Word.');
  parts.push(name);for(let p of nodes(d,'p'))body.push(nodes(p,'t').map(t=>t.textContent).join(''))
 }
 return {key:id(),body:body.join('\n'),parts,z}
}
function generate(t,expand){
 let z={...t.z};for(let name of t.parts){
  let d=xml(z[name]);for(let p of nodes(d,'p')){
   let ts=nodes(p,'t'),s=ts.map(t=>t.textContent).join('');
   for(let m of [...s.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].reverse()){
    let at=0;for(let t of ts){let v=t.textContent,left=m.index-at,right=left+m[0].length;at+=v.length;
     if(left<v.length&&right>0){t.textContent=v.slice(0,Math.max(0,left))+(left>=0?expand(m[0]):'')+v.slice(right);t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve')}
    }
   }
  }z[name]=enc(new XMLSerializer().serializeToString(d))
 }return NX.zip(z)
}
async function letters(a){
 let z={},rows=[],total=0;if(a.custom)ok(template?.key===a.key,'Carga de nuevo la plantilla.');
 for(let [i,r] of a.rows.entries()){
  let n=String(i+1+a.offset).padStart(4,'0'),m=Object.fromEntries(a.headers.map((k,j)=>[fold(k),r[j]]));m.fecha_hoy??=today().split('-').reverse().join('/');m.numero_lote??=n;
  let expand=s=>s.replace(/\{\{\s*([^{}]+?)\s*\}\}/g,(_,k)=>{ok(Object.hasOwn(m,fold(k)),'Falta el campo '+k);return m[fold(k)]});
  let subj=expand(a.title),name=r[a.nameCol]||'',email=r[a.emailCol]||'',doc=a.custom?generate(template,expand):NX.word(subj,expand(a.body),a.org);
  if(a.one)return B(doc);
  ok((total+=doc.length)<50000000,'Divide el lote en grupos más pequeños.');
  let base=n+'-'+String(name||'Carta').replace(/[^a-záéíóúüñ0-9_-]+/gi,'-').slice(0,72);
  z['Word/'+base+'.docx']=doc;if(a.email)z['Borradores/'+base+'.eml']=mail(email,subj,expand(a.message),doc);
  rows.push([n,name,email,subj,'Por revisar','Word/'+base+'.docx']);if(!(i%5))await new Promise(r=>setTimeout(r,0))
 }
 z['Control.xlsx']=await book([{name:'Correspondencia',headers:['N.º','Nombre','Correo','Asunto','Estado','Archivo'],rows}]);return B(NX.zip(z),'application/zip')
}
async function handlePdf(op,a,f){
 if(op==='clearpdf')return pdfFiles.clear();
 if(op==='freepdf'){for(let k of pdfFiles.keys())if(!a.keys.includes(k))pdfFiles.delete(k);return}
 if(op==='pdf'){
  ok(pdfFiles.size<20&&[...pdfFiles.values()].reduce((n,b)=>n+b.length,f.size)<=90000000,'Máximo 20 archivos y 90 MB.');
  let b=await U(f),key=id(),d=await PDFLib.PDFDocument.load(b,{updateMetadata:false});pdfFiles.set(key,b);return {key,pages:d.getPageCount()}
 }
 if(op==='join'){
  let out=await PDFLib.PDFDocument.create();for(let [i,k] of a.keys.entries()){
   let d=await PDFLib.PDFDocument.load(pdfFiles.get(k)),ids=[],r=a.ranges[i].replace(/\s+/g,'')||'1-'+d.getPageCount();
   for(let piece of r.split(',')){let [x,y=x]=piece.split('-').map(Number);ok(/^\d+(-\d+)?$/.test(piece)&&x>=1&&y>=x&&y<=d.getPageCount()&&y-x+ids.length<1500,'Revisa el intervalo de páginas.');for(let j=x;j<=y;j++)ids.push(j-1)}
   for(let p of await out.copyPages(d,ids))out.addPage(p)
  }return B(await out.save(),'application/pdf')
 }
 let d=await NX.pdf(ok(pdfFiles.get(a.key))),l=+a.first,h=+a.last,text=[],missing=[];
 try{
  ok(Number.isInteger(l)&&Number.isInteger(h)&&l>=1&&h>=l&&h<=d.numPages&&h-l<100,'Elige un intervalo válido de hasta 100 páginas.');
  for(let i=l;i<=h;i++){set('job','Leyendo página '+i+' de '+h);text[i-l]=await NX.pageText(d,i);if(!text[i-l])missing.push(i)}
  if(a.ocr&&missing.length)await NX.withOCR('spa',async read=>{for(let i of missing){set('job','OCR · página '+i+' de '+h);text[i-l]=await read(await NX.render(d,i))}});
  ok(text.some(Boolean),'No se encontró texto. Revisa el escaneo o activa el OCR.');return B(NX.word('Texto extraído',text.map((x,i)=>'Página '+(l+i)+'\n'+(x||'[Sin texto]')).join('\n\n')))
 }finally{await d.destroy()}
}
function board(){
 html('page',top('Tablero de vencimientos','Prioriza los compromisos abiertos. Pulsa una ficha para cambiar su fecha o estado.',row(go('turno','Entrega de turno'),button('brief','Reporte en Word','soft','','word'),addButton('Tarea','Crear tarea')))+
 '<article>'+row(field('boardQ','Buscar asunto, persona o código'),pick('boardWho','Responsable',[['','Todo el equipo'],...[...new Set(overview().current.map(r=>r.responsable).filter(Boolean))].sort()]),check('urgentOnly','Solo prioridad alta'))+'</article><div class="nx-board" id="lanes"></div>');
 for(let el of ['boardQ','boardWho','urgentOnly'])$(el).oninput=lanes;lanes()
}
function selection(){return overview().current.filter(r=>(!$('urgentOnly').checked||r.prioridad==='Alta')&&(!v('boardWho')||r.responsable===v('boardWho'))&&fold([r.asunto,r.nombre,r.codigo,r.responsable].join(' ')).includes(fold(v('boardQ')))).sort((a,b)=>due(a).localeCompare(due(b))||a.prioridad.localeCompare(b.prioridad))}
function lanes(){
 let all=selection();html('lanes',['Atrasados','Hoy','Próximos'].map((label,i)=>{
  let arr=all.filter(r=>(due(r)<today()?0:due(r)===today()?1:2)===i);
  return `<section><h3>${label} · ${arr.length}</h3>${arr.slice(0,100).map(r=>button('edit',`<small>${nice(due(r))} · ${esc(r.tipo)}</small><b>${esc(r.asunto)}</b><small>${esc(r.responsable||r.nombre||'Sin asignar')}</small>${status(r)}`,'nx-ticket',r.id)).join('')||'<p>Sin pendientes</p>'}${arr.length>100?'Primeros 100. Filtra o descarga el informe completo.':''}</section>`
 }).join(''))
}
function brief(){let list=selection();return file('word',{title:'Pendientes al '+nice(today()),org:M.profile.org,body:list.length+' pendientes según los filtros actuales\n\n'+list.map(r=>[nice(due(r)),r.codigo,r.prioridad,r.estado].join(' · ')+'\n'+r.asunto+'\nResponsable · '+(r.responsable||'Sin asignar')).join('\n\n')},'Seguimiento-'+today()+'.docx')}

async function task(label,fn){
 if(busy)return;busy=true;set('job',label);$('busy').showModal();
 try{return await fn()}finally{busy=false;$('busy').close()}
}
$('busy').oncancel=e=>e.preventDefault();
function download(blob,name){const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
async function file(op,payload,name){return task('Preparando la descarga…',async()=>download(await call(op,payload),name))}
function load(r){version=r.revision;M=r.model;undo=r.undo;indexLists()}
async function change(fn,message=(demo?'Guardado en la práctica temporal.':'Guardado en este equipo.')){
 const next=clone(M);fn(next);const r=await call('save',{model:next,revision:version});load(r);if(message)toast(message)
}
function assign(m,obj){m.counter++;return {...obj,id:id(),codigo:'OF-'+today().slice(0,4)+'-'+String(m.counter).padStart(4,'0')}}
function seed(){
 const m=blank();m.profile={org:'Oficina de muestra',city:'Bogotá D. C.',sign:'Alejandra Ríos',role:'Coordinación administrativa'};
 m.contacts=sample().rows.slice(0,4).map(r=>({id:id(),nombre:r[0],correo:r[1],telefono:r[2],area:r[3]}));
 const ex=[['Entrada','Confirmar recepción de propuesta',-1,0],['Reunión','Comité semanal de operaciones',0,1,'09:30'],['Tarea','Enviar acta para revisión',0,2],['Cita','Validar facturas con proveedores',0,3,'15:00'],['Salida','Enviar certificaciones al equipo',1,1],['Llamada','Devolver llamada de compras',0,3],['Pedido','Comprar diez carpetas de archivo',2,0],['Vacaciones','Registrar reemplazo temporal',5,3],['Ingreso','Apertura de caja',-3,0],['Egreso','Materiales de oficina',-1,2],['Entrada','Actualizar datos del directorio',-2,1]];
 m.items=ex.map(([tipo,asunto,days,i,hora],j)=>assign(m,{...m.contacts[i],tipo,asunto,fecha:day(['agenda','staff','money'].includes(section(tipo))?days:Math.min(-2,days)),vence:day(days+(tipo==='Vacaciones'?6:0)),responsable:'Coordinación',estado:j>=8?'Completado':'Pendiente',prioridad:j===0?'Alta':'Normal',hora:hora||'',minutos:'45',valor:tipo==='Ingreso'?400000:tipo==='Egreso'?65000:tipo==='Pedido'?28000:0,notas:'Registro ficticio para demostración.',origen:''}));
 m.stock.push({id:id(),name:'Resma carta',sku:'PAP-01',unit:'resmas',min:4,start:2,supplier:'Papelería de muestra'});
 for(let [tipo,asunto,valor,origen,n] of [['Por cobrar','Servicio de impresión',470000,'FV-200',-3],['Por pagar','Suministros del mes',180000,'PC-105',5],['Póliza','Revisar la póliza del local',0,'REF-202',7]]){
  const r=assign(m,{...m.items[0],tipo,asunto,valor,origen,fecha:day(-15),vence:day(n),estado:n<0?'En curso':'Pendiente'});m.items.push(r);
  if(n<0)m.payments.push({id:id(),rid:r.id,amount:120000,date:day(-4),ref:'Recibo 01'})
 }
 return m
}
function discard(){return !dirty||confirm('Hay cambios sin guardar. ¿Salir de esta sección?')}
function chrome(){
 $('lock').textContent=demo?'Cerrar práctica':'Bloquear';
 set('crumb',titles[screen]);set('org',M.profile.org||'Mi oficina');set('switch',demo?'Volver a mi oficina':'Ver demostración');$('demo').hidden=!demo;
 document.querySelectorAll('aside [data-go]').forEach(b=>b.classList.toggle('active',b.dataset.go===screen));document.title=titles[screen]+' · Secretaría'
}
function nav(k,skip=false){
 if(!skip&&!discard())return;
 if(!skip&&dirty){if(screen==='word')compose=null;if(screen==='letters')batch=null}
 dirty=false;screen=k;scope='';logpage=0;chrome();walkThrough(k);$('page').scrollTop=0;
 if(k==='home')home();else if(sections[k])register();else ({board,folio,turno,stock:inventory,routines,people:directory,xls:excel,letters:merge,word:writer,pdf:pdfView,report:reports,settings:settings})[k]()
}
const addButton=(key='',label='Nuevo registro')=>button('new',label,'primary',key,'plus');
function overview(){
 let current=M.items.filter(r=>!closed(r)&&section(r.tipo)!=='staff'&&section(r.tipo)!=='money');
 const dueNow=current.filter(r=>due(r)===today()),late=current.filter(r=>due(r)<today());
 return {current,dueNow,late,events:current.filter(r=>section(r.tipo)==='agenda'&&r.fecha>=today()).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora))}
}
function metrics(items){
 return `<div class="metrics">${items.map(([t,x,ic,k])=>button('stat',`<div><small>${t}</small><strong>${esc(x)}</strong></div><span class="sym ${ic}">${I(ic,21)}</span>`,'metric',k||'')).join('')}</div>`
}
function home(){
 const {current,dueNow,late,events}=overview(),inbox=current.filter(r=>section(r.tipo)==='inbox');
 const list=current.filter(r=>section(r.tipo)!=='agenda').sort((a,b)=>due(a).localeCompare(due(b))||a.prioridad.localeCompare(b.prioridad)).slice(0,6);
 html('page',`<div class="ng-day"><div class="today">${new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>`+
 top('Tu jornada',late.length?`Hay ${late.length} ${late.length===1?'pendiente vencido':'pendientes vencidos'}. Revisa las fechas y asigna el siguiente paso.`:'Organiza los pendientes y prepara los documentos del día.',row(button('reportX','Informe Excel','','','xls'),addButton('Entrada','Registrar entrada')))+
 '</div>'+`<div class="ng-actions"><span>Crear</span>${button('new','Reunión','','Reunión','agenda')+button('new','Compromiso','','Tarea','tasks')+go('letters',I('letters')+' Cartas en lote')+go('xls',I('xls')+' Revisar Excel')+go('board',I('tasks')+' Tablero')}<button data-help="tour" class="plain">Tutorial de inicio ${I('right',15)}</button></div>`+
 (demo?'':'<div class="nx-local">'+go('settings','Mi oficina → Crear copia cifrada','plain')+' · '+ 'Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado.'+'</div>')+metrics([['Por resolver',current.length,'tasks','active'],['Para hoy',dueNow.length,'agenda','today'],['Vencidos',late.length,'inbox','late'],['Correspondencia',inbox.length,'letters','inbox']])+daily()+
 `<div class="split"><article class="flush"><div class="between padded"><h2>Próximos vencimientos</h2>${button('stat','Ver todos '+I('right',15),'plain','active')}</div>
 ${list.length?list.map(r=>button('edit',`<span class="sym ${section(r.tipo)}">${I(section(r.tipo))}</span><div><b>${esc(r.asunto)}</b><small>${esc(r.codigo)} · ${esc(r.responsable||r.nombre||r.tipo)} · ${nice(due(r))}</small></div>${status(r)}`,'workrow',r.id)).join(''):empty('Tu bandeja está al día','Registra una llamada, una solicitud o un compromiso.',addButton('Tarea','Crear tarea'))}</article>
 <article class="flush"><div class="between padded"><h2>Agenda</h2>${button('new',I('plus'),'soft','Reunión')}</div>
 ${events.length?events.slice(0,4).map(r=>button('edit',`<span class="time">${esc(r.hora)}</span><div><b>${esc(r.asunto)}</b><small>${r.fecha===today()?'Hoy':nice(r.fecha)} · ${esc(r.minutos)} min</small></div>`,'workrow meeting',r.id)).join(''):empty('Sin reuniones próximas','Reserva una franja y sincronízala con tu calendario mediante un archivo ICS.') }${go('agenda','Abrir agenda '+I('right',15),'plain bottom')}</article></div>
 <div class="flow"><div><small>WORD + EXCEL</small><h2>De una lista a un lote de cartas</h2><p>Depura la base, personaliza una plantilla y descarga un documento por contacto.</p></div>${row(go('xls','Cargar mi Excel','primary'),button('sample','Probar con ejemplo','white'))}</div>`)
}
function dialog(title,body,actions){
 editDirty=false;html('editor',`<div class="between"><h2>${esc(title)}</h2>${button('cancel','×','plain close')}</div>${body}<p id="problem" role="alert"></p>${row(...actions)}`);
 $('editor').oninput=()=>editDirty=true;$('editor').showModal();$('editor').scrollTop=0
}
function dismiss(force=false){if(!force&&editDirty&&!confirm('¿Descartar los cambios de esta ficha?'))return;editDirty=false;other=review=restFile=null;$('editor').close();html('editor','')}
$('editor').oncancel=e=>{e.preventDefault();dismiss()};


const lookup=key=>M.items.find(r=>r.id===key);
const shortcuts={accounts:'Nueva cuenta',renewals:'Nuevo vencimiento',inbox:'Registrar entrada',agenda:'Agendar reunión',tasks:'Crear compromiso',orders:'Registrar pedido',staff:'Registrar ausencia',money:'Registrar movimiento'};
const descriptions={accounts:'Controla facturas y saldos en COP. Los abonos se registran separados de caja menor.',renewals:'Registra contratos, garantías y renovaciones. Exporta un aviso o crea un compromiso.',inbox:'Registra entradas, salidas, llamadas y visitas. Cada registro tiene una referencia interna.',agenda:'Controla horarios, escribe actas y descarga invitaciones de calendario.',tasks:'Asigna responsables y fechas a cada compromiso.',orders:'Haz seguimiento de cada proveedor, valor y fecha de entrega.',staff:'Planifica ausencias y revisa coincidencias de fechas. No calcula derechos laborales.',money:'Registra ingresos y egresos de caja en pesos colombianos.'};
function register(){
 const all=scope!=='',group=all?'tasks':screen;
 const extra=screen==='accounts'?accountSummary():screen==='money'?metrics([['Ingresos',cop(balance('Ingreso')),'money','money'],['Egresos',cop(balance('Egreso')),'orders','money'],['Saldo',cop(balance('Ingreso')-balance('Egreso')),'xls','money']]):'';
 html('page',top(all?'Seguimiento general':titles[screen],all?'Pendientes de correspondencia, agenda, pedidos y compromisos.':descriptions[group],row(button('exportReg','Excel','','','xls'),addButton(sections[group][0],shortcuts[group])))+extra+
 `<article class="flush"><div class="toolbar"><input type="search" id="query" placeholder="Buscar referencia, persona, asunto o nota…">${select('kind',[['','Todos los tipos'],...(all?Object.values(sections).flat():sections[group])])}${select('filter',[['','Cualquier estado'],['active','Por resolver'],['today','Para hoy'],['late','Vencidos'],['week','Vencidos y próximos 7 días'],...options],scope)}<input id="period" title="Filtrar por mes de referencia" type="month"></div><div id="ledger"></div></article>`);
 for(const k of ['query','kind','filter','period'])$(k).oninput=()=>{logpage=0;ledger()};ledger()
}
function balance(tipo){return M.items.filter(r=>r.tipo===tipo&&r.estado==='Completado').reduce((s,r)=>s+Number(r.valor||0),0)}
function ledger(){
 let key=fold(v('query')),state=v('filter'),base=scope?overview().current:M.items.filter(r=>section(r.tipo)===screen);
 filtered=base.filter(r=>fold(Object.values(r).join(' ')).includes(key)&&(!v('kind')||r.tipo===v('kind'))&&(!v('period')||due(r).startsWith(v('period')))&&
 (!state||(state==='active'&&!closed(r))||(state==='today'&&!closed(r)&&due(r)===today())||(state==='week'&&!closed(r)&&due(r)<=day(7))||(state==='late'&&!closed(r)&&due(r)<today())||state===r.estado))
 .sort((a,b)=>Number(closed(a))-Number(closed(b))||((due(a)+a.hora).localeCompare(due(b)+b.hora)*(screen==='money'?-1:1)));
 const list=filtered.slice(logpage*35,logpage*35+35);
 html('ledger',list.length?table(['Referencia','Asunto y contacto','Responsable',screen==='staff'?'Período':'Fecha clave',...(screen==='accounts'?['Saldo COP']:['money','orders'].includes(screen)?['Valor COP']:[]),'Estado','Acciones'],list.map(r=>[
 `<b>${esc(r.codigo)}</b><small>${esc(r.tipo)}</small>`,
 button('edit',esc(r.asunto),'link',r.id)+`<small>${esc(r.nombre||r.area||r.origen)}</small>`,
 esc(r.responsable||'—')+(r.prioridad==='Alta'?' '+tag('Alta','gold'):''),
 (screen==='staff'?nice(r.fecha)+' → ':'')+nice(due(r))+(r.hora?'<small>'+esc(r.hora)+'</small>':''),
 ...(screen==='accounts'?[cop(saldo(r))+'<small>'+esc(r.origen)+'</small>']:['money','orders'].includes(screen)?[cop(r.valor)]:[]),status(r),
 row(button('edit','Abrir','tiny',r.id),finance(r)?button('pay','Abonos','tiny',r.id):['agenda','renewals'].includes(section(r.tipo))?button('ics','ICS','tiny',r.id):button('answer','Redactar','tiny',r.id),!closed(r)&&!finance(r)?button('done',I('check',15),'tiny',r.id):'')
 ]))+`<div class="between padded"><small>${filtered.length} registros · Página ${logpage+1}</small>${row(logpage?button('back','Anterior'):'',filtered.length>(logpage+1)*35?button('forward','Siguiente'):'')}</div>`:
 empty('Sin registros para esta vista','Cambia los filtros o añade una ficha.',addButton(sections[screen][0],shortcuts[screen])))
}
const formFields=['tipo','fecha','asunto','nombre','correo','telefono','area','responsable','vence','hora','minutos','estado','prioridad','valor','notas','origen'];
let recordKey='',personKey='';
function record(key='',type='Entrada',preset={}){
 recordKey=key;
 const r=lookup(key)||{tipo:type,fecha:today(),vence:day(type==='Tarea'?1:0),hora:'09:00',minutos:'60',prioridad:'Normal',estado:['Ingreso','Egreso'].includes(type)?'Completado':'Pendiente',...preset};
 const k=section(r.tipo),calendar=k==='agenda',cash=k==='money',account=k==='accounts',absence=k==='staff';
 dialog(key?r.codigo+' · '+r.tipo:'Nueva ficha · '+r.tipo,`<div class="two">${pick('tipo','Tipo',sections[k],r.tipo)}${pick('estado','Estado',account?(paid(r)?[r.estado]:['Pendiente','En espera','Cancelado']):options,r.estado)}</div>
 ${field('asunto',calendar?'Tema de la reunión':cash?'Concepto':'Asunto',r.asunto,'text','maxlength="230"')}
 ${M.contacts.length?pick('contact','Completar desde el directorio',[['','Elige un contacto…'],...M.contacts.map(x=>[x.id,x.nombre+' · '+(x.area||x.correo)])]):''}
 <div class="two">${field('nombre',absence?'Colaborador':k==='orders'?'Proveedor':'Contacto o entidad',r.nombre)}${field('area',calendar?'Sala o enlace':cash?'Categoría':'Área o empresa',r.area)}
 ${field('correo','Correo',r.correo,'email')}${field('telefono','Teléfono',r.telefono,'tel')}
 ${field('fecha',calendar?'Fecha':absence?'Desde':'Fecha de registro',r.fecha,'date')}
 ${calendar?field('hora','Hora local de Colombia',r.hora,'time'):cash?field('valor','Valor COP',r.valor||'','number','min="0" step="1"'):field('vence',absence?'Hasta':k==='orders'?'Entrega prevista':'Fecha límite',r.vence,'date')}
 ${calendar?field('minutos','Duración en minutos',r.minutos,'number','min="5" max="720"'):(k==='orders'||account)?field('valor','Valor COP',r.valor||'','number','min="0" step="1"'):''}
 ${field('responsable',absence?'Cubre la ausencia':'Responsable',r.responsable||M.profile.sign)}
 ${pick('prioridad','Prioridad',['Normal','Alta','Baja'],r.prioridad)}${field('origen',account?'Número de factura o referencia obligatoria':'Referencia, soporte o radicado externo',r.origen)}</div>
 ${area('notas',calendar?'Asistentes, decisiones y acuerdos para el acta':'Notas y seguimiento',r.notas,4)}
 ${key?row(account?button('pay','Ver abonos','soft',key):'',button('answer',calendar?'Preparar acta':'Preparar respuesta','soft',key,'word'),(calendar||account||k==='renewals')?button('ics','Calendario ICS','soft',key):'',button('follow','Crear tarea vinculada','soft',key)):''}`,
 [button('saveRec','Guardar ficha','primary'),button('cancel','Cancelar'),key&&!paid(r)?button('removeRec','Eliminar','danger',key):'']);
 if(account&&paid(r))for(let f of ['tipo','valor','origen','nombre','fecha','contact'])if($(f))$(f).disabled=true;
 if($('contact'))$('contact').onchange=()=>{const c=M.contacts.find(x=>x.id===v('contact'));if(c)for(const f of ['nombre','correo','telefono',...(calendar?[]:['area'])])$(f).value=c[f]||''}
}
const mins=x=>{const [h,m]=x.split(':');return 60*Number(h)+Number(m)};
async function saveRecord(){
 const r=Object.fromEntries(formFields.map(f=>[f,v(f).trim()])),k=section(r.tipo);
 if(!r.asunto||!r.fecha)throw Error('Completa el asunto y la fecha.');
 if(r.correo&&!$('correo').checkValidity())throw Error('Revisa la dirección de correo.');
 if(k==='agenda'||k==='money')r.vence=r.fecha;
 if(!r.vence||r.vence<r.fecha)throw Error('La fecha final debe ser igual o posterior a la inicial.');
 r.valor=Number(r.valor)||0;
 if(['money','orders'].includes(k)&&(!Number.isSafeInteger(r.valor)||r.valor<0||(k==='money'&&!r.valor)))throw Error('Indica el valor en pesos enteros.');
 if(k==='accounts'&&(!r.nombre||!r.origen||r.valor<1||!Number.isSafeInteger(r.valor)))throw Error('Completa el tercero, el número de factura y el valor en pesos enteros.');
 if(k==='staff'&&!r.nombre)throw Error('Indica el colaborador.');
 if(k==='agenda'&&(!r.hora||+r.minutos<5||+r.minutos>720))throw Error('Indica una hora y duración de 5 a 720 minutos.');
 const start=x=>Date.parse(x.fecha+'T'+x.hora+':00-05:00');
 if(!closed(r)&&['agenda','staff'].includes(k)){
  let clash=M.items.find(t=>t.id!==recordKey&&section(t.tipo)===k&&!closed(t)&&(k==='agenda'?(start(t)<start(r)+60000*Number(r.minutos)&&start(r)<start(t)+60000*Number(t.minutos)):(r.fecha<=t.vence&&t.fecha<=r.vence&&(fold(r.nombre)===fold(t.nombre)||r.area&&fold(r.area)===fold(t.area)))));
  if(clash&&!confirm('Coincide con '+clash.asunto+' ('+clash.codigo+'). ¿Guardar de todas formas?'))return
 }
 await change(m=>{if(recordKey)Object.assign(m.items.find(x=>x.id===recordKey),r);else m.items.unshift(assign(m,r))});
 dismiss(true);nav(screen==='stock'?'orders':screen,true)
}
function directory(){
 html('page',top('Directorio','Usa estos datos al registrar comunicaciones, convocar reuniones o crear cartas.',row(button('contactsX','Excel','','','xls'),button('peopleLetters','Crear cartas'),button('person','Nuevo contacto','primary','','plus')))+
 `<article class="flush"><div class="toolbar"><input type="search" id="look" placeholder="Buscar por nombre, teléfono, empresa o correo…">${go('xls','Importar desde Excel','soft')}</div><div id="people"></div></article>`);
 $('look').oninput=listPeople;listPeople()
}
function listPeople(){
 const list=M.contacts.filter(c=>fold(Object.values(c).join(' ')).includes(fold(v('look'))));
 html('people',list.length?table(['Contacto','Empresa / área','Correo','Teléfono','Acciones'],list.slice(0,300).map(c=>[esc(c.nombre),esc(c.area),esc(c.correo),esc(c.telefono),row(button('person','Editar','tiny',c.id),button('logcall','Llamada','tiny',c.id))]))+'<small class="padded">Se muestran hasta 300 de '+list.length+' resultados. Usa el buscador para filtrar.</small>':empty('Sin contactos','Importa una lista o crea uno nuevo.'))
}
function person(key){
 personKey=key;const c=M.contacts.find(x=>x.id===key)||{};
 dialog('Contacto',field('nombre','Nombre',c.nombre)+field('area','Empresa o área',c.area)+field('correo','Correo',c.correo,'email')+field('telefono','Teléfono',c.telefono,'tel'),[button('savePerson','Guardar contacto','primary'),key?button('removePerson','Eliminar','danger',key):''])
}
async function savePerson(){
 const c=Object.fromEntries(['nombre','area','correo','telefono'].map(f=>[f,v(f).trim()]));
 if(!c.nombre||!$('correo').checkValidity())throw Error('Revisa el nombre y la dirección de correo.');
 if(c.correo&&M.contacts.some(x=>x.id!==personKey&&fold(c.correo)===fold(x.correo)))throw Error('Ese correo ya está registrado.');
 await change(m=>{if(personKey)Object.assign(m.contacts.find(x=>x.id===personKey),c);else m.contacts.unshift({...c,id:id()})});
 dismiss(true);directory()
}
function calendar(r){
 const deadline=section(r.tipo)!=='agenda';
 if(deadline)r={...r,fecha:due(r),hora:'09:00',minutos:'15',asunto:'Vencimiento · '+r.asunto,area:''};
 const start=new Date(r.fecha+'T'+r.hora+':00-05:00'),end=new Date(+start+Number(r.minutos)*60000);
 const iso=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const quoted=x=>String(x||'').replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/([,;])/g,'\\$1');
 const wrap=s=>{let line='',parts=[];for(const c of s){if(new TextEncoder().encode(line+c).length>73){parts.push(line);line=' '}line+=c}return [...parts,line].join('\r\n')};
 let data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Nexus//Secretaria//ES','BEGIN:VEVENT','UID:'+r.id+'@secretaria.local','DTSTAMP:'+iso(new Date()),'DTSTART:'+iso(start),'DTEND:'+iso(end),'SUMMARY:'+quoted(r.asunto),'LOCATION:'+quoted(r.area),'DESCRIPTION:'+quoted(r.codigo),'BEGIN:VALARM',deadline?'TRIGGER:-P1D':'TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Recordatorio de agenda','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(wrap).join('\r\n');
 download(new Blob([data],{type:'text/calendar;charset=utf-8'}),r.codigo+'.ics')
}
const itemHeaders=['Referencia','Tipo','Registro','Asunto','Contacto','Correo','Teléfono','Área','Responsable','Fecha clave','Hora','Duración','Estado','Prioridad','Valor COP','Notas','Soporte'];
function regData(items,name='Registros'){return {name,headers:itemHeaders,rows:items.map(r=>[r.codigo,r.tipo,r.fecha,r.asunto,r.nombre,r.correo,r.telefono,r.area,r.responsable,due(r),r.hora,r.minutos,r.estado,r.prioridad,r.valor,r.notas,r.origen]),money:[14]}}
function contactsData(){return {name:'Directorio',headers:['Nombre','Correo','Teléfono','Área'],rows:M.contacts.map(x=>[x.nombre,x.correo,x.telefono,x.area])}}
function xlsx(tabs,title){return file('xlsx',{tabs},title+'-'+today()+'.xlsx')}
function statsReport(period=''){
 const list=M.items.filter(r=>r.fecha.startsWith(period)),pending=list.filter(r=>!closed(r)),totals=Object.keys(sections).map(k=>{
  const items=list.filter(r=>section(r.tipo)===k),open=items.filter(r=>!closed(r));
  return [titles[k],items.length,open.length,open.filter(r=>due(r)<today()).length,items.filter(r=>r.estado==='Completado').length]
 });
 const sum=kind=>list.filter(r=>r.tipo===kind&&r.estado==='Completado').reduce((s,r)=>s+r.valor,0);
 const inc=sum('Ingreso'),out=sum('Egreso');
 return [{name:'Resumen',headers:['Área','Registros','Abiertos','Vencidos','Completados'],rows:totals},{name:'Caja COP',headers:['Concepto','Valor COP'],rows:[['Ingresos',inc],['Egresos',out],['Saldo',inc-out]],money:[1]},regData(pending,'Seguimiento'),...Object.keys(sections).map(k=>regData(list.filter(r=>section(r.tipo)===k),titles[k]))]
}
function reports(){
 html('page',top('Informes','Resumen por fecha de registro. Incluye la agenda por fecha de cita y las ausencias por fecha de inicio.',row(button('summaryWord','Informe Word','','','word'),button('reportX','Libro de Excel','primary','','xls')))+`<article><div class="row">${field('month','Mes de registro','','month')}${button('allMonths','Todos los meses')}</div><div id="stats"></div></article>`);
 $('month').oninput=showReport;showReport()
}
function showReport(){html('stats',statsReport(v('month')).slice(0,2).map(t=>'<h2>'+t.name+'</h2>'+table(t.headers,t.rows.map(r=>r.map((x,i)=>t.money?.includes(i)?cop(x):esc(x))))).join(''))}
function summaryWord(){
 const [summary,cash,open]=statsReport(v('month'));
 let body='Corte '+nice(today())+' · '+(v('month')||'Todos los registros')+'\n\n## Actividad\n'+summary.rows.map(([name,n,o,l,c])=>name+' — '+n+' registros, '+o+' abiertos, '+l+' vencidos y '+c+' completados.').join('\n')+'\n\n## Caja menor\n'+cash.rows.map(([k,v])=>k+'   '+cop(v)).join('\n')+'\n\n## Seguimiento pendiente\n'+(open.rows.map(r=>r[0]+' · '+r[3]+' · '+(r[8]||'Sin asignar')+' · '+nice(r[9])).join('\n')||'Sin pendientes.');
 return file('word',{org:M.profile.org,title:'Informe de gestión',body},'Informe-'+today()+'.docx')
}


function sample(){
 return {name:'Base de práctica',headers:['Nombre','Correo','Teléfono','Área','Referencia','Valor'],notes:[],sheets:[],rows:[
 ['  Ana  Torres ','ANA@example.invalid','300 000 0001','Compras','OF-001',85000],
 ['Mario Silva','mario@example.invalid','300 000 0002','Gerencia','OF-002',120000],
 ['Julia Peña','julia@example.invalid','300 000 0003','Ventas','OF-003',76000],
 ['Leo Gómez','leo@example.invalid','300 000 0004','Ventas','OF-004',95000],
 ['Ana Torres','ana@example.invalid','300 000 0001','Compras','OF-001',85000],
 ['Sofía López','','300 000 0005','Compras','OF-005',170000]
 ]}
}
const findCol=(r,re)=>r.headers.findIndex(h=>re.test(fold(h)));
const cols=(r,placeholder)=>[...(placeholder?[['-1',placeholder]]:[]),...r.headers.map((h,i)=>[String(i),h])];
const validEmail=x=>/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(String(x).trim());
let appendSheet=false,cleanPage=0;
function setSheet(s,file=null){sheet=s;source=file;plan=null;cleanPage=0;batch=null}
function excel(){
 const s=sheet;
 html('page',top('Excel y CSV','Prepara los datos en una copia. El archivo original permanece intacto.',row(button('sample','Ejemplo'),s?button('cross','Cruzar bases','soft')+button('extend','Consolidar otra base'):'',button('sheet','Cargar archivo','primary','','plus')))+
 (s?`<article><div class="between"><h2>${esc(s.name)}</h2>${button('clearSheet','Vaciar mesa','plain')}</div>
 ${source?`<div class="row">${s.sheets.length?pick('sheetTab','Hoja',s.sheets.map((h,i)=>[i,h]),s.tab):''}${field('skip','Fila de encabezados',s.skip+1,'number','min="1" max="101"')}${button('reread','Aplicar fila y hoja')}</div>`:''}
 <div class="three">${pick('dupe','Detectar repetidos por',[['-2','Fila completa'],...cols(s,'No revisar duplicados')],s.options?.dupe??-2)}${pick('mail','Columna de correo',cols(s,'Sin correo'),s.options?.mail??findCol(s,/correo|e-?mail/))}${pick('amount','Sumar como pesos COP',cols(s,'Sin totales'),s.options?.amount??findCol(s,/valor|monto|importe/))}</div>
 <div class="row checks">${pick('group','Resumen por columna',cols(s,'Sin agrupar'),s.options?.group??findCol(s,/area|departamento|categoria/))}${check('trim','Limpiar espacios',s.options?.trim??true)}${check('drop','Separar repetidos',s.options?.drop??true)}${check('onlyGood','Separar correos inválidos',s.options?.onlyGood??false)}${check('lower','Correos a minúsculas',s.options?.lower??true)}</div>
 <small>${esc((s.notes||[]).join(' '))} La copia se genera con valores. Las filas separadas quedan en la hoja de revisión.</small></article>
 <div id="cleanResult"></div>`:
 `<article class="upload">${empty('Empieza con tu hoja de cálculo','XLSX, CSV o TSV. Hasta 10.000 filas, 100 columnas y 250.000 celdas. Desde aquí puedes crear cartas o contactos.',row(button('sheet','Elegir archivo','primary','','xls'),button('sample','Usar datos ficticios')))}</article>
 <div class="three">${[['01','Limpiar','Uniforma espacios y correos. Detecta filas duplicadas.'],['02','Revisar','Comprueba las filas apartadas y los valores en pesos.'],['03','Reutilizar','Genera cartas, borradores y listas de contactos.']].map(([n,t,s])=>`<article><small>${n}</small><h3>${t}</h3><p>${s}</p></article>`).join('')}</div>`));
 if(!s)return;
 for(const k of ['trim','dupe','drop','onlyGood','lower','mail','amount','group'])$(k).onchange=()=>{cleanPage=0;clean()};
 clean()
}
async function readSheet(f,tab=0,skip=0,append=false){
 if(!f)return;
 let s;
 try{s=await task('Leyendo la hoja de cálculo…',()=>call('sheet',{},f,{'X-Tab':tab,'X-Skip':skip}))}
 catch(e){
   if(!/encabezado|fila inicial|Hoja inicial/i.test(e.message))throw e;
   const number=prompt(e.message+' Indica la fila del encabezado (1–101).',String(skip+2));if(number===null)return;
   const hoja=f.name.toLowerCase().endsWith('.xlsx')?prompt('Número de hoja, empezando por 1',String(tab+1)):'1';
   if(!hoja)return;if(!(Number(number)>0&&Number(number)<=101&&Number.isInteger(Number(number))&&Number.isInteger(Number(hoja))))throw Error('Selección incorrecta.');
   return readSheet(f,Number(hoja)-1,Number(number)-1,append)
 }
 s.name=f.name;s.tab=tab;s.skip=skip;
 if(append&&sheet){
  const order=sheet.headers.map(h=>s.headers.findIndex(k=>fold(k)===fold(h)));
  if(order.includes(-1)||order.length!==s.headers.length||new Set(order).size!==order.length)throw Error('Los encabezados de las dos bases deben coincidir. Pueden estar en distinto orden.');
  if(sheet.rows.length+s.rows.length>10000||(sheet.rows.length+s.rows.length)*order.length>250000)throw Error('La suma de las dos hojas supera el límite.');
  setSheet({...sheet,name:'Consolidado',rows:sheet.rows.concat(s.rows.map(r=>order.map(n=>r[n]))),notes:['Se combinaron las bases siguiendo los encabezados de la primera.']})
 }else setSheet(s,f);
 nav('xls',true)
}
function moneyValue(x){
 if(typeof x==='number')return x;
 let t=String(x).trim().replace(/(?:COP|\s|\$)/gi,'');
 if(!t)return null;
 if(/^-?\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t))t=t.replace(/\./g,'').replace(',','.');
 else if(/^-?\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t))t=t.replace(/,/g,'');
 else if(/^-?\d+,\d{1,2}$/.test(t))t=t.replace(',','.');
 return /^-?\d+(\.\d+)?$/.test(t)&&Number.isFinite(Number(t))?Number(t):null
}
function clean(){
 let opt=sheet.options={dupe:+v('dupe'),mail:+v('mail'),amount:+v('amount'),group:+v('group')};
 for(let k of ['trim','drop','onlyGood','lower'])opt[k]=$(k).checked;
 const seen=new Set(),usable=[],review=[];let repeated=0,bad=0,sum=0;
 for(let [index,origin] of sheet.rows.entries()){
   const r=origin.map((x,i)=>{
     let t=typeof x==='string'&&opt.trim?x.trim().replace(/[ \t]+/g,' '):x;
     if(i===opt.mail&&opt.lower)t=String(t).toLowerCase();return t
   });
   let key=opt.dupe===-2?JSON.stringify(r.map(x=>String(x).toLowerCase())):opt.dupe===-1?'':String(r[opt.dupe]).trim().toLowerCase();
   let dupe=!!key&&seen.has(key),invalid=opt.mail>=0&&!validEmail(r[opt.mail]);
   if(dupe)repeated++;if(invalid)bad++;
   const amount=opt.amount>=0?moneyValue(r[opt.amount]):null;
   const detail=[dupe?'Repetido':'',invalid?'Correo incompleto o inválido':'',opt.amount>=0&&amount===null?'Valor sin convertir':''].filter(Boolean);
   const skip=(dupe&&opt.drop)||(invalid&&opt.onlyGood);
   if(detail.length)review.push([index+1,skip?'Separada':'Incluida',detail.join(' · '),...origin]);
   if(!skip){
     if(key)seen.add(key);
     if(amount!==null){sum+=amount;r[opt.amount]=amount}
     usable.push(r)
   }
 }
 let grouping=null;
 if(opt.group>=0){
   Object.assign(paths,{routines:'M4 5h16M4 12h16M4 19h16M8 2v6m8 1v6M9 16v6',stock:'M3 3h18v5H3zM5 8v13h14V8m-9 4h4',accounts:'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h6',renewals:'M12 6v6l4 2M5 5a10 10 0 1 1-2 10M5 1v5h5'})
const groups=new Map();
   for(const r of usable){
     const key=String(r[opt.group]).trim()||'Sin asignar',label=key.toLowerCase();
     const line=groups.get(label)||[key,0,0,0];line[1]++;
     if(opt.amount>=0&&typeof r[opt.amount]==='number'){line[2]+=r[opt.amount];line[3]++}
     groups.set(label,line)
   }
   grouping={name:'Resumen',headers:[sheet.headers[opt.group],'Cantidad',...(opt.amount>=0?['Total COP','Promedio COP']:[])],money:[2,3],rows:[...groups.values()].map(([label,n,sum,c])=>[label,n,...(opt.amount>=0?[sum,c?Math.round(sum/c):'']:[])])}
 }
 plan={headers:sheet.headers,rows:usable,name:'Base limpia',review,amount:opt.amount,grouping};
 html('cleanResult',`<div class="metrics plainmetrics">${[['Filas de salida',usable.length],['Repetidas',repeated],['Correos por revisar',bad],opt.amount>=0?['Total COP',cop(sum)]:['Separadas',sheet.rows.length-usable.length]].map(([t,n])=>`<div class="metric"><div><small>${t}</small><strong>${n}</strong></div></div>`).join('')}</div>
 <article class="flush"><div class="between padded"><h2>Base de salida</h2>${row(button('mapBills','Importar cuentas')+button('mapPeople','Crear contactos'),button('fromExcel','Pasar a Word','soft','','letters'),button('cleanX','Descargar Excel','primary','','down'))}</div>
 ${table(plan.headers,usable.slice(cleanPage*30,cleanPage*30+30).map(r=>r.map(esc)))}
 <div class="between padded"><small>Página ${cleanPage+1} · ${sheet.rows.length} filas originales</small>${row(cleanPage?button('cleanPrev','Anterior'):'',usable.length>(cleanPage+1)*30?button('cleanNext','Más filas'):'')}</div></article>
 ${grouping?'<article><h2>Resumen por '+esc(grouping.headers[0])+'</h2><p>Hasta 50 grupos en pantalla. El libro incluye el resumen completo.</p>'+table(grouping.headers,grouping.rows.slice(0,50).map(row=>row.map((x,i)=>i>=2&&x!==''?cop(x):esc(x))))+'</article>':''}
 ${review.length?`<article><h2>Revisión · ${review.length}</h2><p>Primeras 30 incidencias. El Excel descargado incluye todas las filas que requieren revisión.</p>${table(['Posición','Decisión','Motivo',...plan.headers],review.slice(0,30).map(r=>r.map(esc)))}</article>`:''}`)
}
function exportClean(){
 return xlsx([{name:plan.name,headers:plan.headers,rows:plan.rows,money:[plan.amount]},{name:'Revisión',headers:['Posición','Decisión','Motivo',...plan.headers],rows:plan.review},{name:'Base original',headers:sheet.headers,rows:sheet.rows},...(plan.grouping?[plan.grouping]:[])],'Base-revisada')
}
function mapping(){
 if(!plan?.rows.length)throw Error('La base está vacía.');
 const c=cols(plan,'No asignar');
 dialog('Crear contactos desde Excel',`<p>Las entradas sin nombre y los correos repetidos o inválidos se omiten. Los contactos existentes se conservan.</p><div class="two">${pick('mapName','Nombre',c,findCol(plan,/nombre|cliente|destinatario/))}${pick('mapEmail','Correo',c,findCol(plan,/correo|email/))}${pick('mapPhone','Teléfono',c,findCol(plan,/telefono|celular/))}${pick('mapArea','Área o empresa',c,findCol(plan,/area|empresa/))}</div>`,[button('importPeople','Importar','primary'),button('cancel','Cancelar')])
}
async function mapPeople(){
 if(+v('mapName')<0)throw Error('Asigna la columna del nombre.');
 const people=plan.rows.map(r=>{const get=k=>String(r[+v(k)]??'').trim();return {nombre:get('mapName'),correo:get('mapEmail'),telefono:get('mapPhone'),area:get('mapArea'),id:id()}});
 let count=0;const key=r=>r.correo?fold(r.correo):fold(r.nombre)+'/'+r.telefono,seen=new Set(M.contacts.map(key));
 await change(m=>{for(const c of people)if(c.nombre&&!seen.has(key(c))&&(!c.correo||validEmail(c.correo))){seen.add(key(c));m.contacts.push(c);count++}},'');
 dismiss(true);nav('people',true);toast(`${count} contactos nuevos. Se omitieron ${people.length-count}.`)
}
function startMerge(data){
 if(!data?.rows.length)throw Error('Primero agrega filas o contactos.');
 const pos=Math.max(0,findCol(data,/nombre|cliente|destinatario/)),h=data.headers;
 const target='{{'+h[pos]+'}}';
 batch={headers:h,rows:data.rows.map(r=>r.map((x,i)=>i===data.amount&&typeof x==='number'?cop(x):x)),title:'Comunicación para '+target,body:`${M.profile.city||'Ciudad'}, {{fecha_hoy}}\n\nSeñor(a)\n${target}\n\nCordial saludo,\n\nLe informamos que hemos recibido su solicitud. Agradecemos su atención.\n\nAtentamente,\n${M.profile.sign||'Coordinación'}\n${M.profile.role}`,message:'Cordial saludo, '+target+'.\n\nAdjuntamos la comunicación para su revisión.\n\n'+M.profile.sign,nameCol:pos,emailCol:findCol(data,/correo|e-?mail/),email:false,first:1,last:Math.min(200,data.rows.length),current:1};
 personal=null;nav('letters',true)
}
function merge(){
 if(!batch){html('page',top('Cartas en lote','Prepara documentos de Word personalizados desde una tabla.')+`<article>${empty('Elige los destinatarios','Cada fila genera un DOCX. También puedes descargar borradores de correo con el Word adjunto.',row(plan?button('fromExcel','Usar la base de Excel','primary'):go('xls','Cargar Excel','primary'),button('peopleLetters','Directorio'),button('demoLetters','Ejemplo práctico')))}</article>`);return}
 const b=batch;
 html('page',top('Cartas en lote',`${b.rows.length} filas disponibles. Hasta 200 documentos por lote.`,row(button('clearMerge','Cambiar base'),button('batchDownload','Generar lote ZIP','primary','','down')))+
 `<div class="split equal"><article><div class="between"><h2>Plantilla</h2>${personal?button('untpl','Volver al editor'):button('tpl','Usar mi DOCX','soft','','word')}</div>
 <p>En tu Word escribe las variables con doble llave, por ejemplo <b>{{${esc(b.headers[0])}}}</b>. Se admiten tablas, encabezados y pies de página.</p>
 ${field('btitle','Título del documento o asunto del correo',b.title)}
 <div class="chips">${[...b.headers,'fecha_hoy','numero_lote'].map(h=>button('insert','{{'+esc(h)+'}}','chip',h)).join('')}</div>
 ${personal?`<p>Plantilla cargada · ${esc(personal.name)}</p>`:area('bbody','Cuerpo de la carta',b.body,10)}
 <div class="two">${pick('bname','Nombrar archivos con',cols(b),b.nameCol)}${pick('bmail','Columna de correo',cols(b,'Sin asignar'),b.emailCol)}
 ${field('bfirst','Desde la fila',b.first,'number','min="1"')}${field('blast','Hasta la fila',b.last,'number','min="1"')}</div>
 ${check('bemail','Crear borradores .eml con el Word adjunto',b.email)}
 <div id="messagebox" ${b.email?'':'hidden'}>${area('bmessage','Mensaje del correo',b.message,5)}<small>Se guardan archivos de correo sin enviar. El cliente de correo debe admitir EML.</small></div></article>
 <div><article><div class="between"><h2>Vista previa de texto</h2>${button('oneLetter','Probar un Word','soft')}</div>
 ${field('bcurr','Fila de prueba',b.current,'number',`min="1" max="${b.rows.length}"`)}<div class="paper" id="mergePreview"></div>
 <p id="missing"></p><small>Comprueba el DOCX de prueba para revisar la presentación. Revisa comentarios, metadatos y vínculos de tu plantilla antes de compartir.</small></article></div></div>`);
 $('page').oninput=()=>{if(screen==='letters')updateBatch()};
 for(let k of ['btitle','bbody','bmessage'])if($(k))$(k).onfocus=()=>ref=k;
 ref=personal?'btitle':'bbody';updateBatch()
}
function updateBatch(){
 let b=batch;Object.assign(b,{title:v('btitle'),body:personal?b.body:v('bbody'),message:v('bmessage'),nameCol:+v('bname'),emailCol:+v('bmail'),email:$('bemail').checked,first:+v('bfirst'),last:+v('blast'),current:+v('bcurr')});
 $('messagebox').hidden=!b.email;
 const r=b.rows[b.current-1];if(!r){set('mergePreview','Selecciona una fila válida.');return}
 const values=Object.fromEntries(b.headers.map((h,i)=>[fold(h),r[i]]));values.fecha_hoy??=today().split('-').reverse().join('/');values.numero_lote??=String(Math.max(1,b.current-b.first+1)).padStart(4,'0');
 let missing=new Set();
 const expand=s=>s.replace(/\{\{\s*([^{}\n]+?)\s*\}\}/g,(m,k)=>{const s=values[fold(k)];if(s==null||!Object.hasOwn(values,fold(k)))missing.add(k);return Object.hasOwn(values,fold(k))?s:m});
 const letter=personal?personal.body:b.title+'\n\n'+b.body;
 set('mergePreview',expand(letter)+(b.email?'\n\n—— Correo ——\n'+expand(b.message):''));set('missing',missing.size?'Campos desconocidos · '+[...missing].join(', '):'');
}
async function batchExport(one){
 updateBatch();const b=batch;
 const data=one?[b.rows[b.current-1]]:b.rows.slice(b.first-1,b.last);
 if(one&&!data[0])throw Error('Elige una fila para probar.');
 if(!one&&(!Number.isInteger(b.first)||!Number.isInteger(b.last)||b.first<1||b.first>b.last||b.last>b.rows.length||data.length>200))throw Error('Elige un lote de 1 a 200 filas dentro de la tabla.');
 if(!one&&b.email){const invalid=data.findIndex(x=>!validEmail(x[b.emailCol]));if(invalid>=0)throw Error('Correo inválido en fila '+(invalid+b.first)+'. Corrige el Excel o desactiva los borradores.')}
 if($('missing').textContent)throw Error('Corrige los campos desconocidos en la plantilla.');
 if(!one){
   const vars=[...new Set(Array.from([b.title,personal?.body||b.body,b.email?b.message:''].join(' ').matchAll(/\{\{\s*([^{}\n]+?)\s*\}\}/g),m=>fold(m[1])))];
   for(let x of vars){
    const i=b.headers.findIndex(h=>fold(h)===x);
    if(i<0&&!['fecha_hoy','numero_lote'].includes(x))throw Error('Falta el campo '+x);
    const j=i<0?-1:data.findIndex(r=>!String(r[i]??'').trim());
    if(j>=0&&!confirm('Falta «'+b.headers[i]+'» en la fila '+(b.first+j)+' o en otras. ¿Dejar en blanco estas variables?'))return
   }
   if(b.email&&new Set(data.map(r=>fold(r[b.emailCol]))).size<data.length&&!confirm('Se repiten destinatarios. ¿Generar varios borradores para el mismo correo?'))return
 }
 if(!one&&!confirm('Se generarán '+data.length+' documentos'+(b.email?' y sus borradores de correo':'')+'. Revisa la vista previa y los datos. ¿Continuar?'))return;
 await file('letters',{...b,rows:data,offset:one?Math.max(0,b.current-b.first):0,org:M.profile.org,custom:!!personal,key:personal?.key,one},one?'Prueba.docx':'Correspondencia-'+today()+'.zip')
 if(!one){
   const log=data.map((r,i)=>{
     const values=Object.fromEntries(b.headers.map((h,j)=>[fold(h),r[j]]));
     values.fecha_hoy??=today().split('-').reverse().join('/');values.numero_lote??=String(i+1).padStart(4,'0');
     const subject=b.title.replace(/\{\{\s*([^{}]+?)\s*\}\}/g,(m,l)=>Object.hasOwn(values,fold(l))?values[fold(l)]:m);
     return {nombre:String(r[b.nameCol]??''),asunto:subject,correo:b.emailCol>=0?String(r[b.emailCol]||''):'',origen:'Lote '+today()+' · Fila '+(b.first+i)}
   });
   proposed=log;dialog('Lote preparado','<p>El ZIP contiene los documentos y la hoja de control. ¿Registrar los borradores como salidas pendientes de revisión? Ningún correo se ha enviado. Los registros coincidentes del día se omitirán.</p>',[button('logLetters','Registrar salidas','primary'),button('cancel','Solo descargar')])
 }
}
let proposed=[];
async function recordOutgoing(){
 const signature=r=>[r.fecha,r.tipo,r.nombre,r.correo,r.asunto].map(fold).join('|'),seen=new Set(M.items.map(signature));let n=0;
 await change(m=>{for(const item of proposed){
   const r={...item,fecha:today(),vence:today(),tipo:'Salida',telefono:'',area:'',responsable:m.profile.sign,hora:'',minutos:'',valor:0,prioridad:'Normal',estado:'Pendiente',notas:'Borrador generado, pendiente de revisar y enviar.'};
   if(seen.has(signature(r)))continue;
   m.items.unshift(assign(m,r));seen.add(signature(r));n++
 }},'');
 dismiss(true);nav('inbox',true);toast(n+' salidas pendientes registradas. Revisa cada destinatario antes de enviar.')
}
function preset(kind='Oficio',r={}){
 const t=kind==='Acta',sign=[M.profile.sign,M.profile.role].filter(Boolean).join('\n');
 let body=[M.profile.city,nice(today())].filter(Boolean).join(', ')+'\n\n';
 if(t)body+=`## Reunión\n${r.asunto||'Tema pendiente'}\n${nice(r.fecha||today())}  ${r.hora||''}\nLugar: ${r.area||''}\n\n## Asistentes y decisiones\n${r.notas||''}\n\n## Compromisos\n${M.items.filter(x=>r.codigo&&x.origen===r.codigo).map(x=>x.asunto+' · '+x.responsable+' · '+nice(x.vence)).join('\n')||'Por definir'}\n\n## Elaboró\n${sign}`;
 else if(kind==='Pedido')body+='Señores\n'+(r.nombre||'Proveedor')+'\n\nSolicitamos confirmar disponibilidad y fecha de entrega de '+(r.asunto||'los siguientes artículos')+'.\n\nReferencia: '+(r.codigo||'')+'\nEntrega prevista: '+nice(r.vence)+'\nValor COP: '+cop(r.valor)+'\n\nPor favor confirmar las condiciones de entrega.\n\n'+sign;
 else if(kind==='Constancia')body+=`A quien corresponda\n\nSe deja constancia de que ${r.nombre||'________________'} ________________________________.\n\nSe expide la presente constancia a solicitud de la persona interesada.\n\n${sign}`;
 else if(kind==='Memorando')body+=`Para: ${r.nombre||''}\nDe: ${sign}\nAsunto: ${r.asunto||''}\n\n## Información\n\n\n## Acciones solicitadas\n`;
 else body+=`Señor(a)\n${r.nombre||''}\n\nCordial saludo,\n\n${r.codigo?'Hemos recibido su comunicación sobre «'+r.asunto+'», con referencia interna '+r.codigo+'.\n\n':''}Agradecemos su atención.\n\nAtentamente,\n${sign}`;
 return {title:r.asunto?(t?'Acta · ':'Respuesta · ')+r.asunto:kind,body,email:r.correo||''}
}
function writer(){
 compose??=preset();
 html('page',top('Word y correos','Edita el contenido antes de descargar. Usa ## al inicio de una línea para crear un subtítulo.',row(button('saveTemplate','Guardar plantilla','soft'),button('word','Descargar DOCX','primary','','down')))+
 `<div class="split"><article><div class="row">${['Oficio','Memorando','Acta','Constancia'].map(x=>button('preset',x,'tiny',x)).join('')}</div>
 ${field('title','Título o asunto',compose.title)}${field('email','Correo del destinatario',compose.email,'email')}
 ${area('body','Texto',compose.body,14)}${row(button('word','Word','primary'),button('eml','Borrador EML'),button('copy','Copiar texto'),button('polish','Limpiar espacios'))}</article>
 <div><article><h2>Revisión</h2><p id="wordStats"></p><small>El borrador se descarga para abrirlo en un cliente de correo. No se envía automáticamente.</small></article><article><h2>Mis plantillas</h2><p>Estas plantillas guardan el título y el cuerpo del texto. Quita los datos personales antes de reutilizarlas.</p>${M.templates.map(t=>row(button('useTemplate',esc(t.title),'link',t.id),button('removeTpl','Quitar','plain',t.id))).join('')||'<small>Aún no hay plantillas guardadas.</small>'}</article>${go('letters','Combinar con una base de Excel '+I('right',15),'soft')}</div></div>`);
 for(const k of ['title','email','body'])$(k).oninput=()=>{dirty=true;readWriter()};readWriter()
}
function readWriter(){
 compose={title:v('title'),body:v('body'),email:v('email')};let t=compose.body;
 const flags=[/\{\{.+?\}\}|_{3,}|Por definir|Tema pendiente/i.test(t)?'Hay campos por completar.':'',/ {2,}/.test(t)?'Hay espacios repetidos.':'',compose.email&&!validEmail(compose.email)?'Revisa el correo.':'',!M.profile.sign?'Puedes configurar tu firma en Mi oficina.':''].filter(Boolean);
 set('wordStats',`${t.trim()?t.trim().split(/\s+/).length:0} palabras · ${t.length} caracteres. ${flags.join(' ')}`)
}
function pdfView(){
 html('page',top('PDF y escaneos','Ordena archivos, elige páginas o recupera texto de un escaneo para editarlo en Word.',row(button('clearPDF','Vaciar'),button('pdf','Añadir PDF','primary','','plus')))+
 (docs.length?`<article><h2>Preparar un PDF</h2><p>Deja el intervalo en blanco para incluir todo el archivo. Puedes indicar 1,3-5. Las copias pueden perder firmas y formularios.</p>${docs.map((d,i)=>`<div class="pdfline"><b>${i+1} · ${esc(d.name)}<small>${d.pages} páginas</small></b>${field('range'+i,'Páginas',d.range)}${row(i?button('up','↑','',i):'',i+1<docs.length?button('down','↓','',i):'',button('removePdf','Quitar','plain',i))}</div>`).join('')}
 ${button('join','Descargar PDF','primary','','down')}</article>
 <article><h2>PDF a Word de texto</h2><p>Para las páginas sin texto se usa OCR local en español. Revisa el resultado con el original. Hasta 100 páginas por vez.</p>
 ${pick('pdfChoice','Archivo',docs.map((d,i)=>[i,d.name]),0)}<div class="two">${field('firstPage','Primera página',1,'number')}${field('lastPage','Última página',Math.min(docs[0].pages,100),'number')}</div>
 ${check('useOCR','Reconocer páginas escaneadas',true)}${button('extract','Extraer texto a Word','soft','','word')}</article>`:
 `<article class="upload">${empty('Añade uno o varios PDF','Hasta 20 archivos y 90 MB en total. Los archivos de esta mesa se mantienen temporalmente en memoria.',button('pdf','Seleccionar PDF','primary','','pdf'))}</article>`));
 if($('pdfChoice'))$('pdfChoice').onchange=()=>{$('firstPage').value=1;$('lastPage').value=Math.min(docs[+v('pdfChoice')].pages,100)}
}
function stash(){docs.forEach((d,i)=>{if($('range'+i))d.range=v('range'+i)})}
async function uploadPdf(list){
 stash();
 try{await task('Preparando PDF…',async()=>{for(const f of list){const r=await call('pdf',{},f);docs.push({...r,name:f.name,range:''})}})}
 finally{pdfView()}
}
function settings(){
 const p=M.profile;
 html('page',top('Mi oficina','Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado.')+
 `<div class="split equal"><article><h2>Identidad y firma</h2>${field('orgName','Nombre de la organización',p.org)}${field('city','Ciudad',p.city)}${field('sign','Nombre de quien firma',p.sign)}${field('role','Cargo',p.role)}${button('profile','Guardar datos','primary')}<p>Los datos se usan en documentos nuevos. Revisa siempre el contenido antes de enviarlo.</p>${demo?'':`<h3>Seguridad local</h3><p>La base y el historial se guardan cifrados. Bloqueo tras 10 minutos de inactividad. Los archivos descargados de Word, PDF, Excel, correo y calendario quedan fuera de la protección de la oficina.</p>${button('changePass','Cambiar frase')}<code>%LOCALAPPDATA%\\NexusSecretaria</code>`}</article>
 ${securePanel()}</div><article><h2>Alcance de esta edición local</h2><p>Organizador de un solo usuario. El calendario se exporta en formato ICS con hora de Colombia. Los avisos se ven al abrir el panel. Los números de referencia son internos. Los reportes de dinero y ausencias son registros administrativos, sin liquidaciones automáticas. No hay envío de correos, sincronización ni acceso a cuentas.</p><small>Nexus Secretaría · @@VERSION@@ · Aplicación local independiente</small></article>`)
}
async function act(b){
 if(b.dataset.go){if(screen==='pdf')stash();return nav(b.dataset.go)}
 const k=b.dataset.k,op=b.dataset.a;
 if($('hits')&&['edit','person','newStock'].includes(op)){dismiss(true);nav(op==='edit'?section(lookup(k).tipo):op==='person'?'people':'stock',true)}
 switch(op){
 case 'brief':return brief();case 'practiceFiles':return download(B(NX.asset('examples'),'application/zip'),'Ejercicios-Secretaria.zip');
 case 'switch':return switchMode();
 case 'reset':return switchMode(true);
 case 'collapse':document.body.classList.toggle('collapsed');break;
 case 'cancel':dismiss();break;
 case 'stat':if(k==='money'||k==='inbox')nav(k);else{nav('tasks');scope=k;register()}break;
 case 'new':record('',k);break;
 case 'edit':record(k);break;
 case 'saveRec':await saveRecord();break;
 case 'logLetters':await recordOutgoing();break;
 case 'done':if(confirm('¿Marcar la ficha como completada?')){await change(m=>m.items.find(r=>r.id===k).estado='Completado');ledger()}break;
 case 'answer':case 'ics':case 'follow':{
  if(editDirty)throw Error('Guarda los cambios de la ficha antes de continuar.');
  const r=lookup(k);
  if(op==='ics'){calendar(r);break}
  if($('editor').open)dismiss(true);
  if(op==='answer'){compose=preset(section(r.tipo)==='agenda'?'Acta':r.tipo==='Pedido'?'Pedido':'Oficio',r);nav('word',true)}
  else record('','Tarea',{nombre:r.nombre,area:r.area,correo:r.correo,responsable:r.responsable,origen:r.codigo,asunto:'Seguimiento · '+r.asunto});
  break}
 case 'back':logpage--;ledger();break;
 case 'forward':logpage++;ledger();break;
 case 'reportX':await xlsx(statsReport(v('month')),'Gestión');break;
 case 'summaryWord':await summaryWord();break;
 case 'allMonths':$('month').value='';showReport();break;
 case 'exportReg':await xlsx([regData(filtered)],'Registros');break;
 case 'person':person(k);break;
 case 'savePerson':await savePerson();break;
 case 'logcall':{const {nombre,correo,telefono,area}=M.contacts.find(x=>x.id===k);record('','Llamada',{nombre,correo,telefono,area});break}
 case 'contactsX':await xlsx([contactsData()],'Directorio');break;
 case 'removeRec':case 'removePerson':case 'removeTpl':{
   const key={removeRec:'items',removePerson:'contacts',removeTpl:'templates'}[op];
   if(!confirm('¿Eliminar esta entrada?'))break;
   await change(m=>m[key]=m[key].filter(x=>x.id!==k));
   if($('editor').open)dismiss(true);nav(screen,true);break}
 case 'peopleLetters':startMerge(contactsData());break;
 case 'demoLetters':startMerge({...sample(),rows:sample().rows.slice(0,4)});break;
 case 'sample':setSheet(sample());nav('xls',true);break;
 case 'sheet':case 'extend':appendSheet=op==='extend';$('sheetFile').click();break;
 case 'reread':await readSheet(source,Number(v('sheetTab')||0),Number(v('skip'))-1);break;
 case 'cleanNext':cleanPage++;clean();break;
 case 'cleanPrev':cleanPage--;clean();break;
 case 'mapPeople':mapping();break;
 case 'importPeople':await mapPeople();break;
 case 'cleanX':await exportClean();break;
 case 'clearSheet':sheet=source=plan=batch=null;await call('untpl');personal=null;excel();break;
 case 'fromExcel':startMerge(plan);break;
 case 'insert':{const f=$(ref)||$('bbody')||$('btitle');f.focus();f.setRangeText('{{'+k+'}}',f.selectionStart,f.selectionEnd,'end');updateBatch();break}
 case 'tpl':$('tplFile').click();break;
 case 'untpl':await call('untpl');personal=null;merge();break;
 case 'oneLetter':case 'batchDownload':await batchExport(op==='oneLetter');break;
 case 'clearMerge':if(confirm('¿Cerrar este lote y su plantilla temporal?')){batch=personal=null;await call('untpl');merge()}break;
 case 'preset':if(discard()){compose=preset(k);dirty=false;writer()}break;
 case 'word':readWriter();if(!compose.body.trim())throw Error('El documento está vacío.');await file('word',{...compose,org:M.profile.org},'Documento-'+today()+'.docx');dirty=false;break;
 case 'copy':await navigator.clipboard.writeText(v('body'));toast('Texto copiado.');break;
 case 'polish':$('body').value=v('body').split('\n').map(t=>t.trimEnd().replace(/[ \t]{2,}/g,' ')).join('\n').replace(/\n{3,}/g,'\n\n');readWriter();dirty=true;break;
 case 'eml':readWriter();await file('eml',compose,'Borrador.eml');break;
 case 'saveTemplate':readWriter();if(!compose.title||!compose.body)throw Error('Escribe título y cuerpo.');await change(m=>m.templates.unshift({id:id(),title:compose.title,body:compose.body}));dirty=false;writer();break;
 case 'useTemplate':if(discard()){compose={...M.templates.find(t=>t.id===k),email:''};dirty=false;writer()}break;
 case 'pdf':$('pdfFile').click();break;
 case 'up':case 'down':case 'removePdf':{stash();const i=+k,j=op==='up'?i-1:i+1;if(op==='removePdf'){docs.splice(i,1);await call('freepdf',{keys:docs.map(d=>d.key)})}else [docs[i],docs[j]]=[docs[j],docs[i]];pdfView();break}
 case 'clearPDF':await call('clearpdf');docs=[];pdfView();break;
 case 'join':stash();await file('join',{keys:docs.map(d=>d.key),ranges:docs.map(d=>d.range)},'Documentos.pdf');break;
 case 'extract':await file('extract',{key:docs[+v('pdfChoice')].key,first:v('firstPage'),last:v('lastPage'),ocr:$('useOCR').checked},'Texto-extraído.docx');break;
 case 'profile':await change(m=>m.profile={org:v('orgName'),city:v('city'),sign:v('sign'),role:v('role')});chrome();break;

 case 'login':case 'demo':try{await enter(op==='demo')}catch(e){if($('gateError'))set('gateError',e.message);else throw e}break;
 case 'lock':if((!dirty&&!sheet&&!docs.length&&!batch)||confirm('Se cerrarán los archivos de trabajo y se perderán los cambios sin guardar. ¿Bloquear?'))endSession();break;
 case 'backup':case 'changePass':passwordDialog(op==='backup');break;
 case 'makeBackup':await file('backup',params(),'Oficina-'+today()+'.nxs');dismiss(true);break;
 case 'rotate':await task('Cifrando de nuevo la oficina…',()=>call('rotate',params()));session='';endSession();break;
 case 'restore':$('backupFile').click();break;
 case 'oldCopy':$('legacyFile').click();break;
 case 'legacy':await previewCopy('legacy',{});break;
 case 'preview':{
  const source=await new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.onerror=()=>reject(Error('No se puede leer la copia.'));f.readAsDataURL(restFile)});
  await previewCopy('preview',{password:v('pass'),file:source});break}
 case 'history':await historyView();break;
 case 'apply':case 'rollback':if(confirm('¿Confirmas la recuperación? Se reemplazarán los datos actuales y se cerrará la sesión.')){await call(op,{revision:version,target:+k});endSession()}break;
 case 'finder':if(discard())finder();break;
 case 'upcoming':nav('tasks');scope='week';register();break;
 case 'accountsX':await xlsx(accountsData(),'Cuentas');break;
 case 'acctKind':case 'lateMoney':$('kind').value=k;$('filter').value=k?'active':'late';logpage=0;ledger();break;
 case 'pay':if(editDirty)throw Error('Guarda antes los cambios de la ficha.');payment(k);break;
 case 'savePayment':await pay(k);break;
 case 'remind':remind(k);break;
 case 'stockX':await xlsx(stockData(),'Inventario');break;
 case 'newStock':stockForm(k);break;
 case 'saveStock':await saveStock(k);break;
 case 'move':moveForm(k);break;
 case 'saveMove':await saveMove(k);break;
 case 'orderStock':{
  const s=sku(k);record('','Pedido',{origen:s.sku,nombre:s.supplier,asunto:'Reposición · '+s.name,notas:'Disponible '+levels.get(k)+' '+s.unit+'. Mínimo '+s.min+'.',vence:day(3)});break}
 case 'customRoutine':customRoutine(k);break;
 case 'saveRoutine':await saveRoutine(k);break;
 case 'runRoutine':runRoutine(k);break;
 case 'startRoutine':await startRoutine(k);break;
 case 'cross':$('crossFile').click();break;
 case 'testCross':compareNow();break;
 case 'crossX':if(!review)throw Error('Compara los datos antes de descargar.');await xlsx(review,'Cruce');break;


 case 'mapBills':mapBills();break;
 case 'reviewBills':reviewBills();break;
 case 'billErrors':await xlsx([{name:'Exclusiones',headers:['Fila de salida','Tercero','Factura','Motivo'],rows:reviewBills().issues}],'Facturas-excluidas');break;
 case 'importBills':await saveBills();break;
 case 'undo':if(confirm('¿Restaurar el estado anterior al último cambio guardado?')){load(await call('undo',{revision:version}));nav('home',true)}break;
 case 'exit':if(discard()&&confirm('¿Cerrar Secretaría? Guarda primero los archivos temporales de Excel, Word y PDF.')){await call('exit');session='';online=false;dirty=false;document.body.innerHTML='<main><div class="empty"><h2>Oficina cerrada</h2><p>Ya puedes cerrar esta ventana.</p></div></main>'}break
 }
}

let session='',officeInfo={},lastInput=0,sent=0,restFile=null,ending=false;
const pass=(k,t,fresh=true)=>field(k,t,'','password','maxlength="512" autocomplete="'+(fresh?'new':'current')+'-password"');
const pair=()=>pass('pass','Frase secreta · 14 caracteres como mínimo')+pass('again','Repite la frase');
const params=()=>({password:v('pass'),confirm:v('again'),current:v('currentPass'),revision:version});
function gate(){
 const known=officeInfo.configured;
 html('gate',`<section class="cover"><div class="brand"><img src="@@ICONO@@" width="45" alt=""><div>Secretaría<small>NEXUS · LOCAL @@VERSION@@</small></div></div><h1>${known?'Abre tu oficina':'Crea tu oficina'}</h1>
 <p>${known?'Introduce tu frase secreta para consultar tus registros.':'Elige una frase larga y única para cifrar los datos de este equipo. Guárdala en un lugar seguro. Sin ella ni una copia recuperable perderás el acceso.'}</p>
 ${!known&&officeInfo.legacy?'<p class="note">Detectamos una oficina anterior. Crea la nueva y elige Mi oficina → Importar versión 1.</p>':''}
 ${known?pass('pass','Frase secreta',false):pair()}
 <p id="gateError" role="alert"></p>${button('login',known?'Desbloquear':'Crear oficina cifrada','primary')+button('demo','Probar con datos ficticios','soft')}
 <button class="plain" data-help="tour">Ver tutorial de inicio</button>
 <details><summary>Cómo cambiar de versión sin perder datos</summary><p>En la versión anterior entra en Mi oficina → Crear copia cifrada y guarda tu archivo NXS y su frase por separado. Si ya ves tus registros aquí, compruébalos antes de restaurar. Si la oficina está vacía, crea o abre la oficina de destino y usa Mi oficina → Restaurar copia. Comprueba el resumen antes de confirmar. La restauración sustituye los registros de destino.</p></details><small>Bloqueo en 10 minutos · Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado.</small></section>`);
 $('pass').focus()
}
async function enter(isDemo=false){
 const r=await task(isDemo?'Preparando el ejemplo…':'Abriendo el espacio local…',()=>call(isDemo?'demo':officeInfo.configured?'unlock':'create',isDemo?{}:params()));
 session=r.session;demo=isDemo;load(r);if(!demo)officeInfo.configured=true;
 lastInput=sent=Date.now();html('gate','');$('gate').hidden=true;document.body.classList.remove('locked');
 if(demo)await change(m=>Object.assign(m,seed()),'Datos de ejemplo temporales.');
 nav('home',true);if(!demo&&officeInfo.legacy&&version===0)toast('Puedes importar la oficina anterior desde Mi oficina.')
}
function endSession(){
 guide.lock();
 if(ending)return;ending=true;online=false;editDirty=dirty=false;
 document.body.classList.add('locked');$('editor').close();$('busy').close();$('toast').hidden=true;$('gate').hidden=false;
 html('gate','<p>Oficina bloqueada</p>');html('page','');html('editor','');set('org','');document.title='Nexus Secretaría';
 flush();const token=session;session='';M=blank();sheet=plan=source=compose=batch=personal=restFile=null;docs=[];proposed=[];

 location.reload()
}
async function switchMode(reset=false){
 if(!discard())return;
 if(reset&&demo){if(!confirm('¿Reiniciar la demostración?'))return}
 else if(demo){endSession();return}
 else if(!confirm('Se bloqueará tu oficina y se descartarán los archivos temporales. ¿Practicar con datos ficticios?'))return;
 if(reset||session)await call('lock');session='';
 sheet=plan=source=compose=batch=personal=restFile=null;docs=[];proposed=[];dirty=false;ref='';
 await enter(true)
}
for(const ev of ['keydown','pointerdown','input','wheel','pointermove'])document.addEventListener(ev,e=>{
 if(!session||!e.isTrusted)return;
 if(Date.now()-lastInput>=600000)return endSession();
 lastInput=Date.now()
},{capture:true,passive:true});

window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function guard(){
 if(!session||!online)return;
 let now=Date.now(),left=600000-(now-lastInput);
 if(left<=0)return endSession();
 $('expire').hidden=left>60000;
 if(left<=60000)set('expire','Se bloqueará en '+Math.ceil(left/1000)+' s. Guarda los cambios o mueve el ratón para continuar.');
 if(!busy&&lastInput>sent&&now-sent>=20000){sent=now;call('touch').catch(()=>{})}
}
setInterval(guard,1000);document.addEventListener('visibilitychange',guard);
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!session&&!busy&&$('pass')&&!ending){e.preventDefault();document.querySelector('[data-a=login]')?.click()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&session&&!busy&&!$('editor').open){e.preventDefault();finder()}
});
function securePanel(){
 return demo?'<article><h2>Práctica temporal</h2><p>Esta demostración se borra al salir. Las copias y el historial de tu oficina permanecen bloqueados.</p></article>':
 `<article><h2>Copias y recuperación</h2><p>La copia cifrada incluye los registros, contactos, rutinas, plantillas de texto y preferencias actuales. No incluye los archivos temporales ni el historial.</p>
 ${row(button('backup','Crear copia cifrada','primary','','down'),button('restore','Restaurar copia'))}
 <h3>Historial local</h3><p>Se conservan hasta ocho versiones, incluida la actual. Haz copias periódicas fuera del equipo.</p>
 ${row(button('history','Revisar versiones'),undo?button('undo','Deshacer último cambio'):'')}
 <h3>Versión anterior</h3><p>Los datos y copias de la versión 1 siguen sin cifrar. Cierra esa versión antes de importar. La importación sustituye el espacio actual tras tu confirmación y conserva el origen.</p>
 ${row(officeInfo.legacy?button('legacy','Importar versión 1'):'',button('oldCopy','Cargar JSON anterior'))}</article>`
}
function passwordDialog(backup){
 dialog(backup?'Copia cifrada de la oficina':'Cambiar frase de acceso',backup?'<p>Usa una frase para esta copia. Guárdala por separado. La necesitarás al restaurar, incluso si luego cambias la clave de la oficina.</p>'+pair():pass('currentPass','Frase actual',false)+pair()+'<p>Se volverán a cifrar las versiones locales y se cerrará la sesión. Las copias ya exportadas conservan sus claves.</p>',[button(backup?'makeBackup':'rotate',backup?'Descargar NXS':'Cambiar y bloquear','primary'),button('cancel','Cancelar')])
}
async function loadBackup(f,old=false){
 if(f.size>20000000)throw Error('Copia demasiado grande.');
 if(old)return previewCopy('preview',{legacy:JSON.parse(await f.text())});
 restFile=f;dialog('Abrir copia cifrada','<p>'+esc(f.name)+'</p>'+pass('pass','Frase de la copia',false),[button('preview','Verificar copia','primary'),button('cancel','Cancelar')])
}
async function previewCopy(op,data){
 const r=await task('Verificando el contenido…',()=>call(op,{...data,revision:version}));
 restFile=null;if($('editor').open)dismiss(true);
 dialog('Revisar antes de restaurar',`<p><b>${esc(r.org||'Oficina sin nombre')}</b></p><p>${r.items} registros · ${r.contacts} contactos · ${r.stock} artículos</p><p>Se reemplazará la oficina actual. La frase de acceso local se mantiene. Guarda una copia antes de continuar.</p>`,[button('apply','Reemplazar mi oficina','danger'),button('cancel','Cancelar')])
}
async function historyView(){
 const r=await call('history',{revision:version});
 dialog('Historial de mi oficina',table(['Versión','Fecha local','Registros',''],r.list.map(a=>[esc(a.n),esc(a.at.replace('T',' '))+'<small>'+esc(a.label)+'</small>',esc(a.items),a.n===version?tag('Actual','ok'):button('rollback','Recuperar','tiny',a.n)])),[button('cancel','Cerrar')])
}



const finance=r=>section(r.tipo)==='accounts';
let paidMap=new Map(),levels=new Map();
function indexLists(){
 paidMap=new Map();levels=new Map(M.stock.map(s=>[s.id,s.start]));
 for(let p of M.payments)paidMap.set(p.rid,(paidMap.get(p.rid)||0)+p.amount);
 for(let x of M.moves)levels.set(x.sid,levels.get(x.sid)+x.delta)
}
const paid=r=>paidMap.get(r.id)||0,saldo=r=>r.estado==='Cancelado'?0:r.valor-paid(r);
const accts=()=>M.items.filter(finance),sumDue=kind=>accts().reduce((a,r)=>a+(!kind||r.tipo===kind?saldo(r):0),0);
const low=()=>M.stock.filter(s=>levels.get(s.id)<=s.min);
const soon=()=>overview().current.filter(r=>due(r)<=day(7));
function daily(){
 return `<div class="quick">${button('upcoming',I('agenda')+'Hasta 7 días <b>'+soon().length+'</b>','plain')+go('accounts',I('money')+'Por cobrar <b>'+cop(sumDue('Por cobrar'))+'</b>','plain')+go('stock',I('orders')+'Reponer <b>'+low().length+'</b>','plain')+go('routines',I('check')+'Iniciar rutina','plain')}</div>`
}
function accountSummary(){
 return `<div class="quick">${['Por cobrar','Por pagar'].map(k=>button('acctKind',k+' <b>'+cop(sumDue(k))+'</b>','plain',k)).join('')}${button('lateMoney','Vencido <b>'+cop(accts().filter(r=>due(r)<today()).reduce((a,r)=>a+saldo(r),0))+'</b>','plain')+button('accountsX','Cuentas y abonos','','','xls')}</div>`
}
function accountsData(){
 let a=accts(),by=new Map(a.map(r=>[r.id,r]));
 return [{name:'Cuentas',headers:['Referencia','Tipo','Documento','Tercero','Asunto','Fecha','Vencimiento','Valor COP','Abonado COP','Saldo COP','Estado'],rows:a.map(r=>[r.codigo,r.tipo,r.origen,r.nombre,r.asunto,r.fecha,r.vence,r.valor,paid(r),saldo(r),r.estado]),money:[7,8,9]},
 {name:'Abonos',headers:['Cuenta','Documento','Fecha','Abono COP','Soporte'],rows:M.payments.map(p=>[by.get(p.rid).codigo,by.get(p.rid).origen,p.date,p.amount,p.ref]),money:[3]}]
}
function payment(k){
 const r=lookup(k),ps=M.payments.filter(p=>p.rid===k),left=saldo(r);
 dialog(r.origen+' · '+r.nombre,`<p>${esc(r.tipo)} · Vence el ${nice(r.vence)}</p><div class="quick">Total ${cop(r.valor)} · Abonos ${cop(paid(r))} <b>Saldo ${cop(left)}</b></div>${ps.length?table(['Fecha','Valor','Soporte'],ps.map(p=>[nice(p.date),cop(p.amount),esc(p.ref)])):''}
 ${left?'<div class="two">'+field('amt','Abono COP',left,'number','min="1"')+field('pdate','Fecha',today(),'date')+'</div>'+field('pref','Comprobante o referencia')+'<small>Solo afecta esta cuenta. La caja menor es independiente.</small>':''}`,
 [left?button('savePayment','Registrar abono','primary',k):'',left?button('remind','Redactar aviso','',k):'',button('cancel','Cerrar')])
}
async function pay(k){
 const r=lookup(k),amount=+v('amt'),date=v('pdate'),ref=v('pref').trim();
 if(!Number.isSafeInteger(amount)||amount<=0||amount>saldo(r)||date<r.fecha||date>today()||!ref)throw Error('Revisa la fecha, el soporte y el monto. No debe superar el saldo.');
 if(M.payments.some(p=>p.rid===k&&fold(p.ref)===fold(ref)))throw Error('Este soporte ya está registrado en la cuenta.');
 await change(m=>{m.payments.push({id:id(),rid:k,amount,date,ref});m.items.find(x=>x.id===k).estado=saldo(r)===amount?'Completado':'En curso'});
 dismiss(true);nav(screen,true)
}
function remind(k){
 const r=lookup(k);
 if(editDirty&&!confirm('¿Descartar los cambios sin guardar y redactar el aviso?'))return;
 dismiss(true);
 compose={email:r.tipo==='Por cobrar'?r.correo:'',title:'Seguimiento de '+r.origen,body:`Cordial saludo${r.tipo==='Por cobrar'?', '+r.nombre:''}.\n\n${r.tipo==='Por cobrar'?'Según nuestros registros, está pendiente el saldo de':'Solicito revisar el desembolso a favor de '+r.nombre+' por'} ${cop(saldo(r))} COP correspondiente a ${r.origen} (${r.asunto}). La fecha de vencimiento es el ${nice(r.vence)}.\n\nPor favor, confirmar el estado y remitir el comprobante si el pago ya fue efectuado.\n\nGracias,\n${M.profile.sign}\n${M.profile.org}`};
 nav('word',true)
}
function stockData(){
 const idx=new Map(M.stock.map(s=>[s.id,s]));
 return [{name:'Existencias',headers:['Código','Artículo','Unidad','Inicial','Mínimo','Disponible','Proveedor','Acción'],rows:M.stock.map(s=>[s.sku,s.name,s.unit,s.start,s.min,levels.get(s.id),s.supplier,levels.get(s.id)<=s.min?'Reponer':''])},
 {name:'Movimientos',headers:['Fecha','Código','Artículo','Cantidad (+/-)','Detalle'],rows:M.moves.map(x=>[x.date,idx.get(x.sid).sku,idx.get(x.sid).name,x.delta,x.reason])}]
}
function inventory(){
 html('page',top('Inventario','Control de útiles y suministros. Registra los consumos y prepara pedidos desde las alertas.',row(button('stockX','Excel','','','xls'),button('newStock','Nuevo artículo','primary','','plus')))+
 `<article class="flush"><div class="toolbar"><input id="findStock" type="search" placeholder="Código, nombre o proveedor">${check('short','Solo por reponer ('+low().length+')')}</div><div id="stocks"></div></article><article><h2>Últimos movimientos</h2><p>El informe Excel incluye todo el historial.</p><div id="moves"></div></article>`);
 $('findStock').oninput=$('short').onchange=listStock;listStock();
 const t=stockData()[1];html('moves',t.rows.length?table(t.headers,t.rows.slice(-30).reverse().map(r=>r.map(esc))):'<small>Aún no hay movimientos.</small>')
}
function listStock(){
 let list=M.stock.filter(s=>fold([s.sku,s.name,s.supplier].join(' ')).includes(fold(v('findStock')))&&(!$('short').checked||levels.get(s.id)<=s.min)).sort((a,b)=>levels.get(a.id)-a.min-levels.get(b.id)+b.min);
 html('stocks',list.length?table(['Artículo','Disponible','Mínimo','Proveedor','Acciones'],list.slice(0,250).map(s=>[button('newStock',esc(s.name),'link',s.id)+'<small>'+esc(s.sku)+'</small>',tag(levels.get(s.id)+' '+s.unit,levels.get(s.id)<=s.min?'late':'ok'),esc(s.min),esc(s.supplier),row(button('move','Entrada / salida','tiny',s.id),button('orderStock','Pedido','tiny',s.id))]))+'<small class="padded">Hasta 250 de '+list.length+' artículos. Filtra para ver los demás.</small>':empty('Sin artículos en esta vista','Ajusta los filtros o crea un artículo.'))
}
const sku=k=>M.stock.find(s=>s.id===k);
function stockForm(k){
 const s=sku(k)||{};
 dialog(k?'Editar artículo':'Nuevo artículo',field('art','Artículo',s.name)+'<div class="two">'+field('sku','Código único',s.sku)+field('unit','Unidad de medida',s.unit||'unidades')+field('start','Existencia inicial',s.start??0,'number',k?'disabled':'')+field('min','Mínimo de reposición',s.min??2,'number')+'</div>'+field('supplier','Proveedor',s.supplier),
 [button('saveStock','Guardar artículo','primary',k),button('cancel','Cancelar')])
}
async function saveStock(k){
 const s={id:k||id(),name:v('art').trim(),sku:v('sku').trim(),unit:v('unit').trim(),supplier:v('supplier').trim(),min:+v('min'),start:+v('start')};
 if(!s.name||!s.sku||!s.unit||!v('min')||!v('start'))throw Error('Completa nombre, código, unidad y cantidades.');
 await change(m=>{if(k)Object.assign(m.stock.find(t=>t.id===k),s);else m.stock.unshift(s)});dismiss(true);inventory()
}
function moveForm(k){
 const s=sku(k);dialog('Movimiento · '+s.name,'<p>Disponibles '+levels.get(k)+' '+esc(s.unit)+'</p><div class="two">'+pick('dir','Movimiento',['Salida','Entrada'])+field('qty','Cantidad',1,'number','min="1"')+'</div>'+field('reason','Motivo, área o soporte'),[button('saveMove','Confirmar movimiento','primary',k),button('cancel','Cancelar')])
}
async function saveMove(k){
 const qty=+v('qty'),delta=v('dir')==='Salida'?-qty:qty,reason=v('reason').trim();
 if(!reason||qty<=0||!Number.isSafeInteger(qty)||levels.get(k)+delta<0)throw Error('Indica el motivo y una cantidad positiva. No puedes retirar más de lo disponible.');
 await change(m=>m.moves.push({sid:k,id:id(),delta,reason,date:today()}));dismiss(true);inventory()
}
const builtins=[
 ['reunion','Preparar una reunión','Confirmar asistentes y sala\nEnviar invitación y agenda\nReunir soportes\nPreparar acta\nDistribuir compromisos'],
 ['viaje','Viaje de trabajo','Confirmar autorización y presupuesto\nCotizar transporte y alojamiento\nRevisar reservas e itinerario\nCompartir agenda y teléfonos de contacto\nSolicitar soportes de gastos\nCerrar legalización del viaje'],
 ['cierre','Cierre mensual','Reunir facturas y comprobantes\nCruzar pagos y extractos en Excel\nRevisar cuentas pendientes\nConciliar caja menor\nExportar informe de gestión\nCrear copia cifrada y verificarla'],
 ['ingreso','Ingreso de personal','Confirmar fecha y responsable\nSolicitar puesto y equipo\nCoordinar accesos con soporte\nAgendar inducción\nRecoger constancia de entrega'],
 ['compra','Compras','Confirmar necesidad y existencias\nSolicitar cotizaciones\nValidar aprobación\nRegistrar pedido\nVerificar entrega y factura\nActualizar inventario']
].map(([id,name,steps])=>({id,name,steps}));
const routinesList=()=>[...M.routines,...builtins];
function routines(){
 html('page',top('Rutinas de trabajo','Convierte una lista de pasos en compromisos con fechas. Revisa el plan antes de crearlo.',button('customRoutine','Crear rutina','primary','','plus'))+
 '<div class="three">'+routinesList().map(r=>`<article class="routine"><small>${builtins.includes(r)?'SUGERIDA':'PERSONALIZADA'} · ${r.steps.split('\n').length} PASOS</small><h3>${esc(r.name)}</h3><p>${esc(r.steps.split('\n').slice(0,3).join(' · '))}…</p>${row(button('runRoutine','Planificar','soft',r.id),button('customRoutine',builtins.includes(r)?'Adaptar':'Editar','plain',r.id))}</article>`).join('')+'</div>'+go('tasks','Revisar los compromisos '+I('right'),'plain'))
}
const routineOf=k=>routinesList().find(r=>r.id===k);
function customRoutine(k){
 const r=routineOf(k);
 dialog('Mi rutina',field('rName','Nombre de la rutina',r?.name)+area('rSteps','Una tarea por línea · hasta 40',r?.steps,8),[button('saveRoutine','Guardar rutina','primary',builtins.includes(r)?'':k),button('cancel','Cancelar')])
}
async function saveRoutine(k){
 const r={id:k||id(),name:v('rName').trim(),steps:v('rSteps').split('\n').map(x=>x.trim()).filter(Boolean).join('\n')};
 if(!r.name||!r.steps||r.steps.split('\n').length>40)throw Error('Indica un nombre y entre 1 y 40 pasos.');
 await change(m=>{if(k)Object.assign(m.routines.find(t=>t.id===k),r);else m.routines.unshift(r)});dismiss(true);routines()
}
function runRoutine(k){
 const r=routineOf(k);
 dialog(r.name,field('opName','Identificación del proceso',r.name+' · '+today())+field('owner','Responsable',M.profile.sign)+'<div class="two">'+field('begins','Primera entrega',today(),'date')+field('gap','Días entre pasos',1,'number','min="0" max="365"')+'</div>'+check('skipWeekend','Saltar sábados y domingos (sin ajustar festivos)',true)+'<div id="schedule"></div>',
 [button('startRoutine','Crear compromisos','primary',k),button('cancel','Cancelar')]);
 for(const f of ['begins','gap','skipWeekend'])$(f).oninput=()=>schedule(k);schedule(k)
}
function schedule(k){
 const step=+v('gap');let date=v('begins');
 if(!date||date<today()||!v('gap')||!Number.isInteger(step)||step<0||step>365){set('schedule','Elige una fecha desde hoy y un intervalo entero entre 0 y 365.');return []}
 const rows=routineOf(k).steps.split('\n').map((task,i)=>{
  if(i)date=day(step,date);
  if($('skipWeekend').checked)while([0,6].includes(new Date(date+'T12:00:00').getDay()))date=day(1,date);
  return [task,date]
 });html('schedule',table(['Tarea','Entrega'],rows.map(([a,b])=>[esc(a),nice(b)])));return rows
}
async function startRoutine(k){
 const rows=schedule(k),responsable=v('owner').trim(),origen=v('opName').trim();
 if(!responsable||!origen||!rows.length)throw Error('Completa el proceso, responsable y fechas.');
 if(M.items.some(r=>r.tipo==='Tarea'&&fold(r.origen)===fold(origen)))throw Error('Ya hay tareas con ese proceso. Usa otro identificador.');
 await change(m=>{for(let [asunto,vence] of rows)m.items.push(assign(m,{tipo:'Tarea',asunto,fecha:today(),vence,responsable,origen,nombre:'',correo:'',telefono:'',area:'',hora:'',minutos:'',notas:'',valor:0,estado:'Pendiente',prioridad:'Normal'}))},rows.length+' compromisos creados.');
 dismiss(true);nav('tasks',true);$('query').value=origen;ledger()
}
function finder(){
 dialog('Buscar en mi oficina',field('global','Asunto, tercero, código, referencia o nota','','search')+'<div id="hits"></div>',[button('cancel','Cerrar')]);
 $('global').oninput=()=>{
  const t=fold(v('global'));if(!t){html('hits','');return}
  let hits=[];
  for(const [list,op,title] of [[M.items,'edit','Ficha'],[M.contacts,'person','Contacto'],[M.stock,'newStock','Artículo']]){
   for(const r of list){
    if(!fold(Object.values(r).join(' ')).includes(t))continue;
    hits.push(button(op,'<div><b>'+esc(r.asunto||r.nombre||r.name)+'</b><small>'+esc([r.tipo||title,r.codigo||r.correo||r.sku].filter(Boolean).join(' · '))+'</small></div>','workrow',r.id));
    if(hits.length===40)break
   }
   if(hits.length===40)break
  }
  html('hits',hits.join('')||'<p>Sin resultados.</p>')
 };$('global').focus()
}



let other=null,review=null;
async function compareFile(f){
 const s=await task('Leyendo la segunda base…',()=>call('sheet',{},f,{'X-Tab':0,'X-Skip':0}));
 other={...s,name:f.name};
 const box=(s,n)=>`<article><small>BASE ${n} · ${s.rows.length} FILAS</small><h3>${esc(s.name)}</h3>${pick('ck'+n,'Clave común',cols(s),Math.max(0,findCol(s,/referencia|codigo|factura|identificacion|documento/)))}${pick('cv'+n,'Valor a comparar',cols(s,'Solo existencia'),findCol(s,/valor|monto|importe/))}</article>`;
 dialog('Cruzar dos bases',`<p>Se usan los datos originales de la mesa y la primera hoja del segundo archivo. Ambas claves deben representar lo mismo. Se conservan ceros iniciales y se ignoran mayúsculas y espacios exteriores.</p><div class="two">${box(sheet,'A')+box(other,'B')}</div>${check('numeric','Comparar valores como pesos colombianos',true)}<div id="crossResults"></div>`,[button('testCross','Comparar','primary'),button('crossX','Descargar Excel','','','xls'),button('cancel','Cerrar')]);
 $('editor').oninput=()=>{review=null;html('crossResults','')};review=null
}
function compareNow(){
 const va=+v('cvA'),vb=+v('cvB'),num=$('numeric').checked;
 if((va<0)!==(vb<0))throw Error('Elige un valor en ambas bases o usa Solo existencia en las dos.');
 const by=new Map(),rows=[];
 for(let [s,n,idx] of [[sheet,'A',va],[other,'B',vb]]){
  const k=+v('ck'+n);
  s.rows.forEach((line,i)=>{
   let key=String(line[k]??'').trim(),tag=key.toLocaleLowerCase('es-CO'),val=idx<0?'':line[idx];
   if(!key){rows.push(['Clave vacía','',n==='A'?i+1:'',n==='B'?i+1:'',n==='A'?val:'',n==='B'?val:'','']);return}
   if(!by.has(tag))by.set(tag,{key,A:[],B:[]});
   by.get(tag)[n].push({row:i+1,val})
  })
 }
 for(let {key,A,B} of by.values()){
  if(A.length>1||B.length>1){
   for(const x of A)rows.push(['Clave repetida',key,x.row,'',x.val,'','']);
   for(const x of B)rows.push(['Clave repetida',key,'',x.row,'',x.val,'']);
   continue
  }
  let a=A[0],b=B[0],type=!a?'Solo en B':!b?'Solo en A':'Coincide',diff='';
  if(a&&b&&va>=0){
   if(num){
    let x=moneyValue(a.val),y=moneyValue(b.val);
    if(x===null||y===null||!Number.isSafeInteger(Math.round(x*100))||!Number.isSafeInteger(Math.round(y*100)))type='Valor inválido';
    else{diff=(Math.round(x*100)-Math.round(y*100))/100;if(diff)type='Valor diferente'}
   }else if(!String(a.val).trim()||!String(b.val).trim())type='Valor vacío';
   else if(String(a.val).trim()!==String(b.val).trim())type='Valor diferente'
  }
  rows.push([type,key,a?.row??'',b?.row??'',a?.val??'',b?.val??'',diff])
 }
 const issue=rows.filter(r=>r[0]!=='Coincide'),ok=rows.filter(r=>r[0]==='Coincide'),headers=['Resultado','Clave','Registro A','Registro B','Valor A','Valor B','Diferencia A − B'];
 review=[{name:'Resumen',headers:['Resultado','Filas de salida'],rows:[...new Set(rows.map(r=>r[0]))].map(k=>[k,rows.filter(r=>r[0]===k).length])}];
 for(const [name,items] of [['Revisión',issue],['Coinciden',ok]])for(let i=0;i<Math.max(1,items.length);i+=10000)review.push({name:name+(i?' 2':''),headers,rows:items.slice(i,i+10000)});
 set('problem','');
 html('crossResults','<h3>'+ok.length+' coincidencias · '+issue.length+' filas para revisar</h3><p>Las claves duplicadas se apartan completas. Se numeran los registros sin contar encabezados ni filas vacías. Primeras 12 incidencias.</p>'+(issue.length?table(headers,issue.slice(0,12).map(r=>r.map(esc))):''))
}



function mapBills(){
 if(!plan?.rows.length)throw Error('Primero carga el Excel y revisa la base de salida.');
 const col=(key,name,pattern,optional=false)=>pick(key,name,cols(plan,optional?'Sin asignar':'Selecciona una columna'),findCol(plan,pattern));
 dialog('Importar cuentas desde Excel',`<p>Se revisan las ${plan.rows.length} filas de la base de salida. Usa fechas en formato AAAA-MM-DD o DD/MM/AAAA y montos en pesos enteros.</p>
 ${pick('billKind','Tipo del lote',sections.accounts)}
 <div class="two">${col('billName','Tercero',/proveedor|cliente|nombre|tercero/)+col('billRef','Número de factura',/factura|referencia|documento/)+col('billDate','Fecha de emisión',/emisi|exped|^fecha$/)+col('billDue','Vencimiento',/vence|vencimiento|plazo/)+col('billValue','Total COP',/total|valor|monto|importe/)+col('billEmail','Correo opcional',/correo|mail/,true)}</div><div id="billCheck"></div>`,[button('reviewBills','Revisar','soft'),button('importBills','Guardar válidas','primary'),button('cancel','Cancelar')]);
 $('editor').oninput=()=>{html('billCheck','');$('billSave')?.remove();document.querySelector('[data-a=importBills]').disabled=true};
 document.querySelector('[data-a=importBills]').disabled=true
}
function parseDate(x){
 let t=String(x).trim();const co=/^(\d\d?)\/(\d\d?)\/(\d{4})$/.exec(t);
 if(co)t=co[3]+'-'+co[2].padStart(2,'0')+'-'+co[1].padStart(2,'0');
 if(!/^\d{4}-\d\d-\d\d$/.test(t)||t<'1900-01-01')return '';
 const d=new Date(t+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===t?t:''
}
function reviewBills(){
 let tipo=v('billKind'),keys=['billName','billRef','billDate','billDue','billValue','billEmail'].map(k=>+v(k)),used=keys.filter(x=>x>=0);
 if(keys.slice(0,5).includes(-1)||new Set(used).size!==used.length)throw Error('Elige una columna distinta para cada dato requerido.');
 const sig=(n,r)=>JSON.stringify([fold(n),fold(r)]),existing=new Set(accts().filter(r=>r.tipo===tipo).map(r=>sig(r.nombre,r.origen))),counts=new Map();
 const rows=plan.rows.map((r,i)=>{
   const [nombre,origen,date,deadline,money,correo]=keys.map(k=>String(r[k]??'').trim()),fecha=parseDate(date),vence=parseDate(deadline),valor=moneyValue(r[keys[4]]),key=sig(nombre,origen);
   counts.set(key,(counts.get(key)||0)+1);
   return {i:i+1,key,nombre,origen,fecha,vence,valor,correo}
 });
 let valid=[],issues=[],samples=[];
 for(let {i,key,nombre,origen,fecha,vence,valor,correo} of rows){
  const reason=!nombre||!origen?'Falta tercero o número':!fecha||!vence||vence<fecha?'Fechas incorrectas':!Number.isSafeInteger(valor)||valor<1||valor>900000000000?'Valor no válido':correo&&!validEmail(correo)?'Correo incorrecto':existing.has(key)?'Ya registrada':counts.get(key)>1?'Repetida en el lote':'';
  if(reason)issues.push([i,nombre,origen,reason]);
  else{
   samples.push([i,nombre,origen,nice(vence),cop(valor)]);
   valid.push({tipo,nombre,origen,fecha,vence,valor,correo,asunto:'Factura '+origen,area:'',telefono:'',hora:'',minutos:'',responsable:M.profile.sign,notas:'Importada desde Excel',estado:'Pendiente',prioridad:'Normal'})
  }
 }
 if(valid.length+M.items.length>10000)throw Error('Se superaría el límite de 10.000 fichas.');
 html('billCheck',`<h3>${valid.length} para guardar · ${issues.length} excluidas</h3><p>Total ${cop(valid.reduce((n,r)=>n+r.valor,0))} COP. Se muestran hasta cinco filas de cada grupo.</p>${valid.length?table(['Fila','Tercero','Factura','Vence','Valor'],samples.slice(0,5).map(r=>r.map(esc))):''}${issues.length?table(['Fila','Tercero','Factura','Motivo'],issues.slice(0,5).map(r=>r.map(esc)))+button('billErrors','Descargar exclusiones','soft'):''}`);
 set('problem','');document.querySelector('[data-a=importBills]').disabled=!valid.length;
 return {valid,issues}
}
async function saveBills(){
 let {valid}=reviewBills();
 if(!valid.length||!confirm('¿Registrar '+valid.length+' cuentas de tipo '+v('billKind')+'? Las excluidas no se guardan.'))return;
 await change(m=>{for(let r of valid)m.items.push(assign(m,r))},valid.length+' facturas registradas.');dismiss(true);nav('accounts',true)
}


document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy||b.disabled)return;b.disabled=true;act(b).catch(fail).finally(()=>b.disabled=false)});
for(const name of ['sheetFile','tplFile','pdfFile','backupFile','legacyFile','crossFile'])$(name).onchange=async()=>{
 const list=[...$(name).files],f=list[0];$(name).value='';if(!f)return;
 try{
   if(name==='sheetFile')await readSheet(f,0,0,appendSheet);
   if(name==='tplFile'){const res=await call('template',{},f);personal={...res,name:f.name};merge()}
   if(name==='pdfFile')await uploadPdf(list);
   if(name==='backupFile'||name==='legacyFile')await loadBackup(f,name==='legacyFile');
   if(name==='crossFile')await compareFile(f);
 }catch(e){fail(e)}
};
$('busy').oncancel=e=>e.preventDefault();
window.addEventListener('beforeunload',e=>{if(online&&(busy||editDirty||dirty)){e.preventDefault();e.returnValue=''}});
window.addEventListener('dragover',e=>e.preventDefault());
window.addEventListener('drop',e=>{e.preventDefault();if(!session||busy||$('editor').open)return;const list=[...e.dataTransfer.files];if(!list.length)return;if(screen==='pdf')uploadPdf(list).catch(fail);else if(screen==='xls')readSheet(list[0]).catch(fail);else toast('Abre Excel o PDF para arrastrar archivos allí.')});
setInterval(()=>{if(online)call('ping').catch(()=>toast('Se perdió la conexión con el motor local. Vuelve a abrir la app.',true))},25000);

function makeGuide(ctx){
 const D=document, box=D.createElement('dialog'),svg=(path,w=19)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
 const right=svg('M5 12h14m-6-6 6 6-6 6'),left=svg('M19 12H5m6 6-6-6 6-6'),x=svg('M6 6l12 12M18 6 6 18'),book=svg('M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14'),tick=svg('m5 12 4 4L20 5'),lock=svg('M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2'),glass=svg('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6');
 const sec=ctx.sec,list=ctx.topics,name=sec?'Nexus Secretaría':'Nexus Office',ver=sec?'@@VERSION@@ local':'1.3 local',fold=t=>t.toLocaleLowerCase('es-CO').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const q=s=>box.querySelector(s),safe=t=>String(t).replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[c]));
 const btn=(key,label,cl='',extra='')=>`<button type="button" data-step="${key}" class="${cl}" ${extra}>${label}</button>`;
 const art=(letter,kind='sheet')=>`<div class="ng-scene" aria-hidden="true"><div class="ng-back"></div><div class="ng-paper"><div class="ng-doc-title"><b>${letter}</b><i></i></div><div class="ng-lines ${kind}"><i></i><i></i><i></i><i></i></div></div><div class="ng-pop">${kind==='audio'?svg('M2 10v4m4-9v14m4-11v8m4-14v20m4-15v10m4-7v4',38):kind==='privacy'?lock:kind==='quote'?book:tick}</div></div>`;
 const intro=sec?[
  ['Tu nueva oficina','Empieza con datos de práctica','Ensaya con una lista ficticia antes de usar datos de tu empresa. La franja amarilla distingue la demostración de la oficina real.','En la demostración puedes probar sin crear una clave. Al salir, se borra el ejemplo.','XLSX','sheet'],
  ['Excel y CSV','Depura una lista en un clic','Hay tres contactos y un registro repetido. Pulsa el botón de la práctica para ver qué filas pasarían a Word.','En la mesa de Excel, revisa la clave elegida para detectar duplicados.','XLSX','sheet'],
  ['Cartas en lote','Escribe una vez, personaliza cada carta','Usa Pasar a Word y escribe {{Nombre}} en el saludo. La aplicación lo reemplaza con el dato de cada fila. Revisa un documento con Probar un Word.','Generar lote ZIP crea las cartas y, si lo eliges, los borradores de correo. Tú decides cuándo enviarlos.','DOCX','quote'],
  ['Seguridad','Guarda tu trabajo antes de salir','En la oficina real, crea una copia cifrada desde Mi oficina. Guarda la frase de la copia por separado. Las descargas de Word, Excel y PDF quedan fuera del cifrado.','El bloqueo automático se activa a los 10 minutos sin actividad. Descarga primero tus archivos temporales.','NXS','privacy']
 ]:[
  ['Tu espacio personal','Lee, anota y vuelve al punto exacto','Abre un PDF, un Word o una imagen en Reader. Si la página es un escaneo, pulsa Reconocer página para extraer el texto.','Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado.','PDF','quote'],
  ['Reader','Conecta una frase con tu nota','Prueba con la frase resaltada. Elige una explicación y pulsa Guardar marca para ver cómo quedarán vinculadas.','En un PDF, usa Seleccionar texto. En Word, selecciona la frase directamente y pulsa Subrayar y anotar.','DOCX','quote'],
  ['Audio','Elige el origen del sonido','Usa Transcribir archivo para audio o video. En Iniciar captura, elige una pestaña o pantalla y activa Compartir audio. Finaliza con Detener y revisar.','Pide autorización antes de grabar. Revisa el texto y usa Anotar en Reader para estudiarlo.','AUDIO','audio'],
  ['Respaldo','Conserva tus anotaciones','Descarga una copia completa desde Respaldo. Guarda el ZIP en una carpeta protegida. La biblioteca y ese ZIP contienen documentos originales sin cifrar.','Para compartir un documento con datos ocultos, exporta otra copia desde Redact y revísala página por página.','ZIP','privacy']
 ];
 let slide=0,mode='tour',chosen=0,example=false,remember=false,done=false,pending=false,query='',note=0;
 box.id='nexusGuide';box.setAttribute('aria-labelledby','ngTitle');box.setAttribute('lang','es-CO');D.body.appendChild(box);
 const entry=D.querySelector('#ngOpen');entry.innerHTML=book+'<span>Guía</span>';entry.title='Guía de esta sección (F1)';entry.setAttribute('aria-label','Guía de esta sección');
 const brand=`<div class="ng-brand"><img src="${sec?'@@ICONO@@':'/icon.svg'}" alt="" width="28">${name}<small>${ver}</small></div>`;
 const closeB=btn('close',x,'ng-close','aria-label="Cerrar guía" title="Cerrar (Esc)"');
 const render=markup=>{
  box.innerHTML=markup;if(!box.open)box.showModal();box.scrollTop=0;
  const t=q('#ngTitle');t.tabIndex=-1;t.focus({preventScroll:true})
 };
 function practice(){
  if(sec)return `<div class="ng-demo"><div><b>Lista de ejemplo</b><span>${example?'3 de 4 filas':'4 filas'}</span></div><div class="ng-data">${['Lina Torres','Juan López','María Ríos','Lina Torres'].map((n,i)=>`<div class="${i===3&&example?'ng-out':''}"><span>0${i+1}</span><b>${n}</b><small>${i===3&&example?'Apartada':i===3?'Repetida':'✓'}</small></div>`).join('')}</div>${example?'<div class="ng-success" role="status">'+tick+' 3 contactos únicos para Word</div>':btn('try','Separar repetidos','ng-action')}</div>`;
  return `<div class="ng-demo"><div><b>Contrato de ejemplo</b><span>Pág. 1</span></div><p>El informe debe entregarse <mark>antes del viernes</mark>.</p>${example?'<div class="ng-success" role="status">'+tick+' Nota vinculada · '+(note?'Consultar con el equipo':'Confirmar plazo')+'</div>':'<label>¿Por qué es importante?<select id="ngNote"><option>Confirmar plazo</option><option>Consultar con el equipo</option></select></label>'+btn('try','Guardar marca','ng-action')}</div>`
 }
 function showSlide(n){
  mode='tour';slide=n;
  const [k,title,body,hint,letter,kind]=intro[n],last=n===intro.length-1;
  render(`<div class="ng-head">${brand}<div class="ng-head-actions">${btn('directory',book+' Consultar guías','ng-sub')}${closeB}</div></div>
  <div class="ng-grid"><div class="ng-board">${n===1?practice():art(letter,kind)}<span class="ng-caption">${n===1?'Práctica sin guardar':n===0?'Guía de inicio  ·  1 min':k}</span></div>
  <div class="ng-story"><div class="ng-label">${String(n+1).padStart(2,'0')} &nbsp; / &nbsp; ${k}</div><h2 id="ngTitle">${title}</h2><p>${body}</p><div class="ng-tip">${last?lock:book}<span>${hint}</span></div></div></div>
  <div class="ng-footer">${n?btn('prev',left+' Atrás','ng-sub'):btn('close','Omitir tutorial','ng-sub')}<div class="ng-progress" aria-label="Paso ${n+1} de 4">${intro.map((r,i)=>btn('jump-'+i,'<i></i>',i===n?'here':'','aria-label="Paso '+(i+1)+' · '+r[0]+'" '+(i===n?'aria-current="step"':''))).join('')}</div>
  <div class="ng-controls">${last?btn('close',sec&&!ctx.active()?'Ir al acceso':'Terminar','ng-sub')+btn('example',sec?'Probar Excel':'Abrir PDF de ejemplo','ng-action'):btn('next','Siguiente '+right,'ng-action')}</div></div>`)
 }
 function topic(i){
  chosen=i;const [key,label,title,steps,tip]=list[i];
  htmlPanel(`<div class="ng-label">${safe(label)}</div><h3>${safe(title)}</h3><ol>${steps.split('|').map(s=>'<li>'+safe(s)+'</li>').join('')}</ol>
   <div class="ng-tip">${book}<span>${safe(tip)}</span></div>
   <div class="ng-ctas">${btn('target',(!ctx.active()?'Ir al acceso':ctx.current()===key?'Volver a '+safe(label):'Abrir '+safe(ctx.label(key)))+' '+right,'ng-action')}${['home',sec?'xls':'reader'].includes(key)?btn('example',sec?'Probar Excel':'PDF de ejemplo','ng-sub'):''}</div>`)
 }
 function htmlPanel(markup){const p=q('#ngPanel');p.innerHTML=markup;p.scrollTop=0}
 function filter(){
  const words=fold(query).split(/\s+/).filter(Boolean);
  const hits=list.map((r,i)=>i).filter(i=>words.every(w=>fold(list[i].join(' ')).includes(w)));
  if(!hits.includes(chosen))chosen=hits[0]??-1;
  q('#ngMenu').innerHTML=hits.map(i=>btn('read-'+i,'<span>'+safe(list[i][1])+'</span>'+safe(list[i][2]),chosen===i?'selected':'',chosen===i?'aria-current="true"':'')).join('')||'<p>Sin coincidencias.</p>';
  if(chosen>=0){topic(chosen);const a=q('.selected');q('#ngMenu').scrollTop=a.offsetTop-8}
  else htmlPanel('<h3>Prueba otra palabra</h3><p>Busca por el nombre de una sección o una tarea.</p>'+btn('clear','Ver todas las guías'))
 }
 function directory(lesson=''){
  mode='directory';query='';chosen=Math.max(0,list.findIndex(r=>r[0]===ctx.current()));
  if(lesson==='capture')chosen=list.findIndex(r=>r[0]==='audio'&&r[2].includes('PC'));
  if(lesson==='reader'||lesson==='compare')chosen=list.findIndex(r=>r[0]===lesson);
  render(`<div class="ng-head"><h2 id="ngTitle">Guía de ${name}</h2><div class="ng-head-actions"><a class="ng-manual" href="@@MANUAL@@" download="Manual-${sec?'Secretaria-@@VERSION@@':'Office-1.3'}.html">Descargar manual</a>${btn('restart','Repetir tutorial','ng-sub')}${closeB}</div></div><div class="ng-search">${glass}<input id="ngQuery" type="search" autocomplete="off" placeholder="Buscar entre ${list.length} guías. Ej. ${sec?'facturas, cartas, Excel':'subrayar, audio, copia'}" aria-label="Buscar una tarea"></div><div class="ng-library"><div id="ngMenu"></div><div id="ngPanel" aria-live="polite"></div></div>`);
  filter();q('#ngQuery').oninput=e=>{query=e.target.value;filter()}
 }
 function start(){example=false;note=0;showSlide(0)}
 function close(){
  box.close();box.replaceChildren();
  if(!remember&&!done){done=true;ctx.seen().catch(()=>ctx.message('No se guardó la preferencia del tutorial.'))}
 }
 async function handle(key){
  if(key==='close')return close();
  if(key==='directory')return directory();
  if(key==='restart')return start();
  if(key==='next'||key==='prev')return showSlide(Math.min(3,Math.max(0,slide+(key==='prev'?-1:1))));
  if(key.startsWith('jump-'))return showSlide(Number(key.slice(5)));
  if(key==='try'){example=true;note=q('#ngNote')?.selectedIndex||0;showSlide(1);q('[data-step=next]').focus();return}
  if(key==='clear')return directory();
  if(key.startsWith('read-')){
   const i=+key.slice(5);chosen=i;
   q('#ngMenu').querySelectorAll('button').forEach(b=>{const yes=b.dataset.step===key;b.classList.toggle('selected',yes);if(yes)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});topic(i);return
  }
  if(key==='target'||key==='example'){
    close();if(key==='example')return await ctx.sample();
    if(!ctx.active())return;
    const k=list[chosen][0];if(k!==ctx.current())await ctx.goto(k)
  }
 }
 const allowed=()=>!pending&&!box.open&&!D.querySelector('dialog[open]')&&ctx.allowed();
 box.addEventListener('cancel',e=>{e.preventDefault();close()});
 box.addEventListener('click',async e=>{
  e.stopPropagation();let b=e.target.closest('[data-step]');if(!b||pending)return;
  pending=true;try{await handle(b.dataset.step)}catch(err){ctx.message(err.message)}finally{pending=false}
 });
 D.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-help]');if(!trigger)return;
  e.preventDefault();e.stopPropagation();if(allowed()){if(trigger.dataset.help==='tour')start();else directory(trigger.dataset.help)}
 },true);
 D.addEventListener('keydown',e=>{
  if(e.key==='F1'){e.preventDefault();e.stopImmediatePropagation();if(allowed())directory();return}
  if(!box.open)return;
  e.stopImmediatePropagation();
  if(mode==='tour'&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();handle(e.key==='ArrowLeft'?'prev':'next')}
 },true);
 D.addEventListener('drop',e=>{if(box.open){e.preventDefault();e.stopImmediatePropagation()}},true);
 return {init(seen){remember=!!seen;if(!remember&&allowed())start();D.body.dataset.guide='ready'},lock(){if(box.open){box.close();box.replaceChildren()}}}
}


const walkTopics=[["home", "Hoy", "Organiza la jornada", "Usa Para hoy o Vencidos para ver lo urgente.|Abre una ficha y revisa responsable y fecha límite. Guarda cada cambio.|Usa Ctrl + K para localizar una referencia o contacto sin recorrer el menú.", "Las alertas se consultan dentro de la aplicación. Exporta una cita si necesitas un aviso en tu calendario."], ["board", "Tablero", "Ordena el día por vencimiento", "Revisa Atrasados, Hoy y Próximos. Filtra por responsable y prioridad.|Abre una ficha para ajustar su estado o fecha.|Pulsa Reporte en Word para reunir los resultados del filtro en un documento.", "Al terminar, crea una copia cifrada desde Mi oficina."], ["settings", "Acceso y seguridad", "Prepara tu oficina", "Para ensayar elige Probar con datos ficticios. La franja amarilla indica práctica.|En tu oficina real usa una frase exclusiva de al menos 14 caracteres y guárdala en un lugar seguro.|En Mi oficina configura organización, ciudad y firma. Pulsa Guardar datos.", "Bloqueo automático a los 10 minutos. Los trabajos temporales sin guardar se pierden al bloquear."], ["xls", "Excel y CSV", "Limpia una base de datos", "Pulsa Ejemplo o Cargar archivo. Si hace falta, ajusta la hoja y la fila de encabezados.|Selecciona la clave para repetidos, la columna de correo y el valor en COP. Activa Separar correos inválidos.|Revisa la tabla de salida y las incidencias. Con Descargar Excel obtienes las hojas de control.", "El ejemplo tiene seis filas. Al separar repetidos y correos inválidos deberían quedar cuatro."], ["letters", "Cartas en lote", "De Excel a cartas de Word", "En Excel y CSV revisa la base y pulsa Pasar a Word. También puedes usar el Directorio.|Escribe {{Nombre}} en la carta o usa tu DOCX con variables iguales a los encabezados. Elige Probar un Word.|Verifica el resultado. Activa los borradores si los necesitas, genera el ZIP y revisa cada destinatario.", "El lote admite hasta 200 cartas. Los correos quedan como borradores, sin envío automático."], ["word", "Word y correos", "Redacta un oficio o un acta", "Elige Oficio, Memorando, Acta o Constancia. Revisa título, texto y firma.|Usa ## al comienzo de una línea para formar un subtítulo. Corrige los avisos de Revisión.|Descarga el DOCX, crea un Borrador EML o guarda el texto como plantilla.", "Para reutilizar una plantilla, quita los datos de la persona anterior."], ["inbox", "Correspondencia", "Registra una solicitud", "Elige Registrar entrada. Selecciona entrada, salida, visita o llamada.|Completa el asunto, contacto, responsable y fecha límite. Pulsa Guardar ficha.|Busca la referencia interna y usa Redactar o Crear tarea vinculada para hacer seguimiento.", "Las referencias son internas. Guarda en el campo de soporte el radicado oficial cuando corresponda."], ["agenda", "Agenda y actas", "Convoca y deja constancia", "En Agendar reunión indica asunto, sala o enlace, fecha, hora y duración.|Tras guardar, usa ICS. Importa el archivo en tu calendario y verifica el aviso.|Vuelve a la ficha, anota asistentes y decisiones, guarda y pulsa Preparar acta.", "Se usa la hora de Colombia. Cambiar la cita local no actualiza automáticamente el calendario externo."], ["routines", "Rutinas", "Planifica un cierre de mes", "Elige Cierre mensual y pulsa Planificar. Usa Adaptar para cambiar los pasos.|Define un nombre único, un responsable, la primera entrega y el intervalo entre tareas.|Revisa la tabla y pulsa Crear compromisos. Consulta el avance en Compromisos.", "Saltar fines de semana desplaza las fechas. Revisa los festivos por separado."], ["tasks", "Compromisos", "Controla las entregas", "Crea un compromiso, indica la fecha límite y asigna responsable.|Filtra por mes, prioridad mediante el buscador o estado. Abre la ficha para registrar avances.|Marca la tarea como completada después de comprobar el resultado.", "Usa una misma referencia para encontrar las tareas del mismo proceso."], ["people", "Directorio", "Reutiliza tus contactos", "Crea un contacto o importa una tabla desde Excel y CSV.|En Crear contactos asigna nombre, correo, teléfono y empresa. Verifica el número de importados.|Al crear una ficha elige el contacto para completar los datos. También puedes crear cartas desde el directorio.", "Revisa el destinatario incluso si el correo tiene un formato válido."], ["accounts", "Cuentas y abonos", "Registra facturas y pagos", "En Nueva cuenta elige Por cobrar o Por pagar. Incluye tercero, número de factura, valor y vencimiento.|Usa Abonos para registrar valor, fecha y comprobante. El saldo cambia al guardar.|Para hacer seguimiento redacta un aviso o descarga Cuentas y abonos en Excel.", "Los abonos no afectan la caja menor. Este es un control administrativo en COP."], ["xls", "Excel y CSV", "Importa facturas por lote", "Carga un Excel con tercero, factura, emisión, vencimiento y valor en pesos enteros.|En Importar cuentas asigna cada columna, indica el tipo del lote y pulsa Revisar.|Descarga las exclusiones, comprueba el total y usa Guardar válidas.", "Admite fechas AAAA-MM-DD o DD/MM/AAAA. Puedes ensayar en la demostración con Facturas.xlsx del botón Archivos de práctica."], ["xls", "Excel y CSV", "Cruza facturas contra pagos", "Carga Facturas.xlsx en la mesa y usa Cruzar bases para elegir Pagos.xlsx. En la demostración pulsa Archivos de práctica y extrae el ZIP para encontrar ambos.|En las dos tablas selecciona Factura como clave y Valor como importe.|Pulsa Comparar. Descarga el Excel y revisa diferencias, claves vacías y duplicados.", "El cruce usa la tabla original y la primera hoja del segundo archivo. No registra abonos."], ["stock", "Inventario", "Repón materiales de oficina", "Registra un artículo con código, unidad de medida, cantidad inicial y mínimo.|Usa Entrada / salida e indica la cantidad y el soporte. Filtra Solo por reponer.|Crea un Pedido desde la fila y registra la entrada cuando llegue el material.", "Hacer el pedido no aumenta las existencias."], ["orders", "Pedidos", "Controla una compra", "Registra el proveedor, el monto y la fecha prevista.|Revisa el estado y usa Redactar para preparar el pedido.|Al recibirlo, completa la ficha y actualiza el inventario si corresponde.", "Guarda la referencia de la cotización o factura en el soporte."], ["renewals", "Vencimientos", "Prepara una renovación", "Pulsa Nuevo vencimiento y selecciona contrato, póliza, garantía o licencia.|Define la fecha límite, la referencia y el responsable.|Descarga el ICS o crea una tarea vinculada para preparar la renovación.", "Comprueba que tu calendario acepte el recordatorio antes de depender de él."], ["staff", "Ausencias", "Organiza reemplazos", "Registra el colaborador y el tipo de ausencia.|Define el periodo, el área y la persona que cubre el puesto.|Revisa los posibles cruces y guarda. Exporta el listado desde Excel.", "Evita incluir diagnósticos o información médica innecesaria."], ["money", "Caja menor", "Revisa el saldo de caja", "Pulsa Registrar movimiento y elige Ingreso o Egreso.|Indica concepto, fecha, valor COP y soporte. Marca Completado únicamente al confirmar.|Compara el saldo del panel con los comprobantes y exporta el detalle.", "Solo cuentan los movimientos completados."], ["pdf", "PDF y escaneos", "Convierte un escaneo en Word", "Añade uno o varios PDF. Ordena las filas y elige páginas para unirlos.|Para transcribir un escaneo, elige el archivo y las páginas. Activa Reconocer páginas escaneadas.|Pulsa Extraer texto a Word y compara nombres y cifras con el original.", "El OCR recupera texto, sin reproducir toda la maquetación. Conserva los PDF firmados originales."], ["report", "Informes", "Entrega el informe mensual", "Elige el mes de registro o consulta todos los meses.|Comprueba los pendientes y el resumen de caja.|Descarga el Informe Word o el Libro de Excel por secciones.", "La fecha de registro puede diferir de la fecha de vencimiento."], ["settings", "Mi oficina", "Respalda o recupera datos", "Pulsa Crear copia cifrada y elige una frase para el archivo NXS. Guárdala aparte.|Con Restaurar copia puedes verificar su contenido. Cancela tras la vista previa si solo estás comprobando.|Para recuperar un cambio reciente, revisa las ocho versiones locales como máximo. Restaurar sustituye la oficina actual.", "Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado. Restaura tu copia NXS desde Mi oficina."]];
function walkThrough(k){
 const pane=document.getElementById('nxSteps'),top=walkTopics.find(x=>x[0]===k);
 if(!top||k==='home'||k==='help'){pane.hidden=true;return}
 pane.hidden=false;
 const parts=top[3].split('|');
 const escape=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let pos=0;
 function paint(){
  pane.innerHTML=`<div class="nx-step-line"><button class="nx-badge" data-help="context" type="button" title="Abrir la explicación completa">${escape(top[1])} · ${pos+1}/${parts.length}</button><span class="nx-step-copy">${escape(parts[pos])}</span><div class="nx-pager"><button id="nxPrev" title="Paso anterior" aria-label="Paso anterior" ${pos?'':'disabled'}>‹</button><button id="nxNext">${pos+1===parts.length?'Terminar':'Siguiente ›'}</button><button type="button" id="nxHide" title="Ocultar esta ayuda · puedes volver a Guía" aria-label="Ocultar ayuda">×</button></div></div>`;
  document.getElementById('nxPrev').onclick=()=>{pos--;paint()};
  document.getElementById('nxNext').onclick=()=>{if(++pos>=parts.length)pane.hidden=true;else paint()};
  document.getElementById('nxHide').onclick=()=>pane.hidden=true
 }
 paint()
}


function turno(){
 const now=today(),source=overview().current;
 const names=[...new Set(source.map(r=>String(r.responsable||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 html('page',top('Entrega de turno','Prepara un acta de pendientes y una hoja de seguimiento para el relevo.',go('board','Abrir tablero'))+`
 <div class="nt-card" id="nt-controls">
 <div class="nf-hint">01 &nbsp; SELECCIONA LOS PENDIENTES</div>
 <div class="nt-choices">${pick('nt-who','Responsable',[['all','Todo el equipo'],['none','Sin asignar'],...names.map((s,i)=>[String(i),s])])}
 ${pick('nt-kind','Área',[['','Todas las áreas'],...Object.keys(sections).filter(x=>!['money','staff'].includes(x)).map(k=>[k,titles[k]])])}
 ${field('nt-day','Hasta el día incluido',day(7),'date','min="'+now+'" max="9999-12-31" required')}</div>
 <div class="row">${check('nt-late','Incluir vencidos',true)+check('nt-high','Solo prioridad alta')+check('nt-missing','Solo sin asignar o en espera')}</div>
 <div class="nf-hint">02 &nbsp; DATOS DEL INFORME</div>
 <div class="row">${check('nt-subject','Incluir asuntos')+check('nt-names','Incluir responsables')}</div>
 <small>Por defecto se omiten los asuntos y los nombres. Se excluyen los campos de contacto, notas e importes, así como ausencias y caja menor. El ZIP se descarga sin cifrar. Revisa las referencias antes de compartirlo.</small>
 </div>
 <div class="nt-summary" id="nt-stats" aria-live="polite"></div>
 <div class="nt-card"><div class="between"><div><h2>Vista previa</h2><small id="nt-tip"></small></div><button class="primary" id="nt-save">${I('word')} Descargar Word y Excel</button></div>
 <div id="nt-list"></div><div class="row"><button id="nt-prev">Anterior</button><small id="nt-page"></small><button id="nt-next">Siguiente</button></div>
 <small>Se toman los registros abiertos del tablero. En citas se usa la fecha de la cita. En los demás se usa la fecha de vencimiento. Por completar cuenta los pendientes sin responsable o en espera.</small></div>`);
 let pos=0,prepared=null;
 const gaps=r=>[!String(r.responsable||'').trim()?'Sin asignar':'',r.estado==='En espera'?'En espera':''].filter(Boolean).join(' · ');
 function render(reset=true){
  if(reset)pos=0;
  const who=v('nt-who'),end=v('nt-day'),kind=v('nt-kind'),late=$('nt-late').checked,high=$('nt-high').checked,missing=$('nt-missing').checked,detail=$('nt-subject').checked,people=$('nt-names').checked,valid=$('nt-day').checkValidity()&&end.length===10;
  const rows=valid?source.filter(r=>{
   const date=due(r),name=String(r.responsable||'').trim();
   return date<=end&&(date>=now||late)&&(!high||r.prioridad==='Alta')&&(!missing||gaps(r))&&(!kind||section(r.tipo)===kind)&&(who==='all'||(who==='none'?!name:names[+who]===name))
  }).sort((a,b)=>due(a).localeCompare(due(b))||String(a.prioridad||'Normal').localeCompare(b.prioridad||'Normal')||a.codigo.localeCompare(b.codigo)):[];
  const headers=['Fecha','Referencia','Tipo','Prioridad','Estado',...(detail?['Asunto']:[]),...(people?['Responsable']:[]),'Revisión'];
  const cells=r=>[due(r),r.codigo,r.tipo,r.prioridad,r.estado,...(detail?[r.asunto]:[]),...(people?[String(r.responsable||'').trim()||'Sin asignar']:[]),gaps(r)||'—'];
  const stats=[['Por entregar',rows.length],['Vencidos',rows.filter(r=>due(r)<now).length],['Prioridad alta',rows.filter(r=>r.prioridad==='Alta').length],['Por completar',rows.filter(gaps).length]];
  html('nt-stats',stats.map(([label,n])=>`<div><small>${label}</small><b>${n}</b></div>`).join(''));
  const limit=750,msg=!valid?'Selecciona una fecha desde hoy.':!rows.length?'No hay pendientes para estos filtros.':rows.length>limit?'Acota la selección a 750 pendientes para descargar el informe.':'La descarga incluye las '+rows.length+' filas seleccionadas.';
  set('nt-tip',msg);$('nt-save').disabled=!rows.length||rows.length>limit;
  html('nt-list',rows.length?table(headers,rows.slice(pos,pos+20).map(r=>cells(r).map(esc))):'');
  $('nt-prev').disabled=!pos;$('nt-next').disabled=pos+20>=rows.length;
  set('nt-page',rows.length?(pos+1)+'–'+Math.min(rows.length,pos+20)+' de '+rows.length:'0');
  prepared={headers,rows,stats,cells,end,detail,people}
 }
 $('nt-controls').onchange=()=>render();$('nt-controls').oninput=e=>{if(e.target.id==='nt-day')render()};
 $('nt-prev').onclick=()=>{pos=Math.max(0,pos-20);render(false)};$('nt-next').onclick=()=>{pos+=20;render(false)};
 $('nt-save').onclick=async()=>{
  render(false);if($('nt-save').disabled)return;
  const {headers,rows,stats,cells,end,detail,people}=prepared;
  if((detail||people)&&!confirm('Incluiste asuntos o responsables. Pueden contener datos personales. ¿Descargar el ZIP sin cifrar?'))return;
  try{await task('Creando el acta y la hoja de seguimiento…',async()=>{
   ok(rows.every(r=>(!detail||r.asunto.length<=8000)&&(!people||String(r.responsable||'').length<=500)&&r.codigo.length<=140)&&rows.reduce((n,r)=>n+(detail?r.asunto.length:0)+(people?String(r.responsable||'').length:0),0)<=700000,'Reduce la selección o desactiva los textos adicionales para generar la entrega.');
   const label=demo?'DATOS FICTICIOS · ':'',title=label+'Entrega de turno',base='Corte del '+nice(now)+' · hasta el '+nice(end);
   const body=[base,stats.map(([k,n])=>k+' · '+n).join('    '),'## Pendientes seleccionados'];
   const data=rows.map(cells);
   for(const [i,values] of data.entries()){
    body.push((i+1)+'. '+values.slice(0,5).join(' · '));
    const x=values.slice(5,-1);if(x.length)body.push(x.join(' · '));
    if(values.at(-1)!=='—')body.push('Revisar · '+values.at(-1))
   }
   body.push('## Constancia de entrega','Observaciones __________________________________________','Entrega ___________________     Recibe ___________________');
   const report=NX.word(title,body.join('\n'),'Nexus Secretaría');
   const excel=await book([{name:'Pendientes',headers:[...headers,'Siguiente paso','Confirmado'],rows:data.map(c=>[...c,'',''])},{name:'Resumen',headers:[title,'Valor'],rows:[['Fecha del corte',now],['Hasta',end],...stats,['Asuntos',detail?'Sí':'No'],['Responsables',people?'Sí':'No']]}]);
   if(!session||!online)return;
   download(B(NX.zip({'Acta.docx':report,'Seguimiento.xlsx':excel}),'application/zip'),'Entrega-'+(demo?'Practica-':'')+now+'.zip');toast('Se generó la entrega con '+rows.length+' pendientes.')
  })}catch(e){fail(e)}
 };
 render()
}



function folio(initial=null){
 const mount=$('page'),heading=top,busyRun=task;
 mount.innerHTML=heading('Foliar PDF','Numera un expediente o identifica sus copias con un sello opcional.')+`
 <div class="nf-grid"><section class="nf-card" id="nf-options">
 <div class="nf-hint">01 &nbsp; DOCUMENTO</div>
 <label>PDF original · hasta 40 MiB y 400 páginas<input type="file" accept="application/pdf,.pdf" id="nf-file"></label>
 <div id="nf-name" role="status"></div>
 <div class="nf-hint">02 &nbsp; NUMERACIÓN</div>
 <div class="nf-two"><label>Prefijo<input id="nf-prefix" value="Folio" maxlength="24"></label>
 <label>Empezar en<input type="number" id="nf-start" min="1" max="999999" value="1" required></label>
 <label>Ubicación<select id="nf-pos"><option value="br">Abajo a la derecha</option><option value="bc">Abajo al centro</option><option value="tr">Arriba a la derecha</option><option value="tl">Arriba a la izquierda</option><option value="none">Solo sello</option></select></label>
 <label>Formato<select id="nf-format"><option value="4">0001</option><option value="3">001</option><option value="1">1</option></select></label></div>
 <label class="nf-check"><input type="checkbox" id="nf-cover"> Dejar intacta la primera página</label>
 <div class="nf-hint">03 &nbsp; SELLO DIAGONAL</div>
 <label>Texto del sello<input id="nf-stamp" maxlength="30" placeholder="Sin sello"></label>
 <div class="nf-picks">`+['BORRADOR','COPIA','CONFIDENCIAL',''].map(t=>`<button type="button" data-nstamp="${t}">${t||'Quitar'}</button>`).join('')+`</div>
 </section><section class="nf-card nf-right"><div class="nf-hint">MUESTRA DE POSICIÓN</div>
 <div class="nf-paper" aria-hidden="true"><div class="nf-lines"></div><b id="nf-mark"></b><span id="nf-num"></span></div>
 <small id="nf-summary" aria-live="polite"></small>
 <button class="primary" id="nf-save">Descargar copia PDF</button>
 <small>La muestra es ilustrativa. Revisa los márgenes en el resultado. Se conserva el original. El sello es visual y no oculta datos. Evita modificar documentos con firma digital.</small>
 <div id="nf-error" role="alert"></div></section></div>`;
 const el=n=>$('nf-'+n),val=n=>el(n).value.trim();
 let file=initial;
 function preview(){
  let no=val('pos')==='none';
  for(const n of ['start','prefix','format'])el(n).disabled=no;
  el('name').textContent=file?file.name+' · '+(file.size<1048576?Math.ceil(file.size/1024)+' KiB':(file.size/1048576).toFixed(2)+' MiB'):'Selecciona o arrastra un PDF.';
  el('num').className='nf-'+val('pos');
  el('num').textContent=no?'':number(0);
  el('mark').textContent=val('stamp');
  el('mark').className=val('stamp').length>14?'nf-tiny':(val('stamp').length>8?'nf-small':'');
  el('summary').textContent=(el('cover').checked?'Desde la página 2':'Desde la página 1')+(no?' · Solo sello':' · '+number(0));
  el('error').textContent='';
 }
 function number(i){return [val('prefix'),String(Number(val('start'))+i).padStart(+val('format'),'0')].filter(Boolean).join(' ')}
 el('file').onchange=()=>{file=el('file').files[0];preview()};
 mount.querySelector('.nf-grid').ondrop=e=>{e.preventDefault();e.stopPropagation();if(busy)return;if(e.dataTransfer.files.length!==1){el('error').textContent='Suelta un solo PDF.';return}el('file').value='';file=e.dataTransfer.files[0];preview()};
 el('options').oninput=preview;el('options').onchange=preview;
 el('options').querySelectorAll('[data-nstamp]').forEach(b=>b.onclick=()=>{el('stamp').value=b.dataset.nstamp;preview()});
 preview();
 el('save').onclick=async()=>{
  try{
   const stamp=val('stamp'),pos=val('pos'),offset=+el('cover').checked;
   ok(file&&file.size&&/\.pdf$/i.test(file.name),'Elige un archivo PDF válido.');
   ok(file.size<=40*1048576,'El PDF supera 40 MiB. Divide el archivo antes de foliarlo.');
   ok(pos!=='none'?el('start').checkValidity():stamp,'Revisa el número inicial o escribe un sello si elegiste Solo sello.');
   await busyRun('Preparando una copia del PDF…',async()=>{
    
    const {PDFDocument,StandardFonts,degrees,rgb}=window.PDFLib;
    let pdf;
    try{pdf=await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false,throwOnInvalidObject:true})}
    catch(e){throw Error('No se pudo abrir. Revisa si el PDF está dañado o protegido con contraseña.')}
    const count=pdf.getPageCount();
    ok(count>offset,'No quedan páginas. Desmarca la opción de dejar intacta la primera.');
    ok(count<=400,'Divide el documento en bloques de hasta 400 páginas.');
    const font=await pdf.embedFont(StandardFonts.HelveticaBold);
    try{font.encodeText((pos==='none'?'':number(0))+stamp)}catch{throw Error('Usa letras latinas, cifras y signos sencillos en el sello y el prefijo.')}
    for(let i=offset;i<count;i++){
     if(!online||!session)return;
     const p=pdf.getPage(i),r=(p.getRotation().angle%360+360)%360;
     const {x,y,width:w,height:h}=p.getCropBox(),W=r%180?h:w,H=r%180?w:h;
     ok([0,90,180,270].includes(r)&&Math.min(W,H)>65,'La página '+(i+1)+' tiene un tamaño o giro no admitido.');
     function xy(a,b){return r===90?{x:x+w-b,y:y+a}:r===180?{x:x+w-a,y:y+h-b}:r===270?{x:x+b,y:y+h-a}:{x:x+a,y:y+b}}
     if(pos!=='none'){
      const s=number(i-offset),size=Math.min(10,(W-32)/font.widthOfTextAtSize(s,1)),lw=font.widthOfTextAtSize(s,size);
      ok(size>=5,'Acorta el prefijo para que quepa en la página '+(i+1)+'.');
      p.drawText(s,{font,size,rotate:degrees(r),...xy(pos==='tl'?16:pos==='bc'?(W-lw)/2:W-lw-16,pos[0]==='b'?16:H-16-size),color:rgb(.07,.18,.24)})
     }
     if(stamp){
      const size=Math.min(78,Math.min(W,H)*.81/font.widthOfTextAtSize(stamp,1),Math.min(W,H)*.16);
      const a=Math.PI/6,b=font.widthOfTextAtSize(stamp,size)/2,c=.35*size;
      p.drawText(stamp,{font,size,rotate:degrees(r+30),...xy(W/2-b*Math.cos(a)+c*Math.sin(a),H/2-b*Math.sin(a)-c*Math.cos(a)),opacity:.19,color:rgb(.08,.34,.4)})
     }
     if(i%12===11)await new Promise(resolve=>setTimeout(resolve,0));
    }
    const bytes=await pdf.save({updateFieldAppearances:false,objectsPerTick:48}),name=file.name.slice(0,-4).slice(0,110)+(pos==='none'?'-sellado.pdf':'-foliado.pdf');
    if(!online||!session)return;
    download(B(bytes,'application/pdf'),name);
    toast('Copia lista · '+(count-offset)+(count-offset===1?' página procesada.':' páginas procesadas.'))
   })
  }catch(e){if(el('error'))el('error').textContent=e.message||'No se pudo procesar el PDF.'}
 }
}


walkTopics.push(["turno", "Entrega de turno", "Entrega de turno", "Elige el responsable, el área y el último día que quieres incluir. Revisa si se incluyen los vencidos.|Comprueba las referencias. Por defecto se omiten asuntos y nombres. Para incluirlos, marca las casillas y revisa la vista previa.|Descarga el ZIP y abre Acta.docx y Seguimiento.xlsx. Verifica los totales y completa las columnas Siguiente paso y Confirmado. Los cambios en Excel son independientes.", "El ZIP de informes contiene datos de trabajo sin cifrar. Para que otra persona use la aplicación, comparte solo el ZIP original de distribución."],["folio", "Foliar PDF", "Foliar PDF", "Selecciona un PDF de hasta 40 MiB y 400 páginas. Para omitir la portada activa Dejar intacta la primera página.|Elige el número inicial, el prefijo y la ubicación. Para añadir únicamente la marca selecciona Solo sello y escribe el texto.|Pulsa Descargar copia PDF. Revisa la primera y la última página y comprueba que el sello y la numeración se lean bien.", "El sello visual se puede quitar y no protege información confidencial. La edición puede invalidar firmas digitales. Conserva el archivo original."]);
const guide=makeGuide({sec:true,topics:walkTopics
,
 active:()=>!!session,current:()=>session?screen:'settings',label:k=>titles[k],
 allowed:()=>!busy&&online&&!ending,seen:()=>call('guideDone'),message:t=>toast(t,true),
 goto:async k=>nav(k),sample:async()=>{
  if(session&&!demo){if(!confirm('Para practicar se bloqueará tu oficina. Se cerrarán los archivos temporales y las ediciones sin guardar. ¿Continuar?'))return;await call('lock');session='';sheet=plan=source=compose=batch=personal=restFile=null;docs=[];proposed=[];filtered=[];dirty=false;ref=''}
  else if(session&&(dirty||sheet||batch)&&!confirm('¿Sustituir la mesa de Excel y los cambios temporales por la lista de ejemplo?'))return;
  if(!session)await enter(true);
  if(currentTourLocked())return;
  setSheet(sample());nav('xls',true);showExcelPractice()
 }});
function currentTourLocked(){return !demo||!session}
function showExcelPractice(){
 if(!$('onlyGood')||!demo)return;
 $('page').insertAdjacentHTML('afterbegin',`<section id="ngHint" class="ng-hint"><div><b>Práctica · De Excel a Word</b><p id="ngPrompt">Activa «Separar correos inválidos». Con «Separar repetidos» marcado quedarán cuatro filas.</p></div><button id="ngDo" class="soft">Aplicar filtro</button><button id="ngEnd" aria-label="Cerrar práctica" class="plain">×</button></section>`);
 function refresh(){
  if(!$('ngPrompt'))return;
  const ok=plan?.rows.length===4&&$('onlyGood').checked&&$('drop').checked;
  set('ngPrompt',ok?'Tienes cuatro filas de salida. Pasa a Word y revisa la primera carta antes de generar el lote.':'Activa «Separar correos inválidos» y «Separar repetidos» para conservar cuatro filas.');
  set('ngDo',ok?'Preparar cartas':'Aplicar filtro')
 }
 for(let k of ['onlyGood','drop','dupe','mail','trim','lower','amount','group'])$(k).addEventListener('change',refresh);
 $('ngEnd').onclick=()=>$('ngHint').remove();
 $('ngDo').onclick=()=>{
   if(plan?.rows.length===4&&$('onlyGood').checked&&$('drop').checked){
    startMerge(plan);
    $('page').insertAdjacentHTML('afterbegin','<section class="ng-hint"><div><b>Comprueba el saludo de Ana Torres</b><p>Pulsa «Probar un Word» para ver la carta o «Generar lote ZIP» para descargar las cuatro.</p></div><button class="plain" id="hideLesson">Entendido</button></section>');
    $('hideLesson').onclick=()=>$('hideLesson').parentElement.remove();return
   }
   $('onlyGood').checked=$('drop').checked=true;$('dupe').value='-2';$('mail').value='1';cleanPage=0;clean();refresh()
 }
}


call('info').then(r=>{officeInfo=r;gate();guide.init(r.guided)}).catch(e=>set('gate',e.message))

})();
