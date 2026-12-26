const NX=(()=>{
'use strict';
function ok(x,m='Archivo dañado o incompatible.'){if(!x)throw Error(m);return x}
const enc=fflate.strToU8,dec=fflate.strFromU8,U=async f=>new Uint8Array(await f.arrayBuffer()),B=(x,type='application/octet-stream')=>new Blob([x],{type}),from64=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0)),asset=k=>from64(document.getElementById('res-'+k).textContent),url=(data,type='text/javascript')=>URL.createObjectURL(B(data,type)),zip=o=>fflate.zipSync(o,{level:4}),hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join(''),hash=async b=>hex(await crypto.subtle.digest('SHA-256',b));
const dbp=new Promise((resolve,reject)=>{
 let r=indexedDB.open('Nexus-Local-2026-'+document.body.dataset.product,1);
 r.onupgradeneeded=()=>['meta','docs','cards','raw'].forEach(s=>r.result.createObjectStore(s));r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Abre el archivo descargado en una ventana normal de Edge o Chrome que permita guardar datos locales.'))
});
async function get(k,s='meta'){let db=await dbp;return new Promise((resolve,reject)=>{let r=db.transaction(s).objectStore(s);r=k==null?r.getAll():r.get(k);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function commit(updates,check){
 let db=await dbp;return new Promise((resolve,reject)=>{
 let t=db.transaction([...new Set(updates.map(x=>x[0]))],'readwrite'),conflict=false;
 t.oncomplete=()=>resolve(true);t.onabort=()=>reject(Error(conflict?'Otra pestaña cambió los datos. Vuelve a abrir esta aplicación.':'No se pudo guardar. Revisa el espacio libre y los permisos del navegador.'));
 function put(){for(let [s,k,v] of updates){if(v===undefined)t.objectStore(s).delete(k);else t.objectStore(s).put(v,k)}}
 if(check){let [s,k,stamp]=check,r=t.objectStore(s).get(k);r.onsuccess=()=>{if(r.result?._rev!==stamp){conflict=true;t.abort()}else put()}}else put()
 })
}
const pref=(k,v)=>commit([['meta',k,v]]);
function unpack(b,office=false){
 let n=0,total=0;
 const z=fflate.unzipSync(b,{filter:e=>{
 ok(++n<6000&&(total+=e.originalSize)<(office?75000000:330000000)&&!/(^|[\\/])(\.\.|__proto__|constructor|prototype)([\\/]|$)|^[\\/]|:|\0/.test(e.name),'Paquete dañado, complejo o demasiado grande.');
 if(office)ok(!/(vbaProject\.bin|\/embeddings\/|\/activeX\/)/i.test(e.name),'Usa un archivo sin macros ni objetos incrustados.');return !e.name.endsWith('/')
 }});
 return z
}
function xml(b){
 let t=typeof b==='string'?b:dec(ok(b));ok(!/<!DOCTYPE|<!ENTITY/i.test(t));let d=new DOMParser().parseFromString(t,'application/xml');ok(!d.querySelector('parsererror'));return d
}
const nodes=(d,tag)=>[...d.getElementsByTagNameNS('*',tag)],esc=x=>String(x??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function word(title,body,org='',extra=[],study=null){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',pack='http://schemas.openxmlformats.org/package/2006/relationships',main='application/vnd.openxmlformats-officedocument.wordprocessingml.';
 const run=(t,style='')=>`<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>${style}</w:rPr><w:t xml:space="preserve">${esc(t).replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">')}</w:t></w:r>`;
 const p=(t,style='')=>`<w:p><w:pPr><w:spacing w:after="130"/></w:pPr>${run(t,style)}</w:p>`,h='<w:color w:val="126C69"/><w:b/>',notes=[];
 let text=(org?p(org,h):'')+(title?p(title,h+'<w:sz w:val="34"/>'):'')+(body?body.split(/\r?\n/).map(t=>t.startsWith('## ')?p(t.slice(3),h+'<w:sz w:val="26"/>'):p(t)).join(''):'');
 if(study){
  for(let [num,page] of study.pages.entries()){
   let str=Array.from(page),at=0,items=study.marks.filter(m=>m.page===num+1);
   if(num)text+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
   let body='';
   for(let m of items.filter(m=>m.kind==='underline').sort((a,b)=>a.box[0]-b.box[0])){
    let [l,r,q]=m.box,j=notes.length;
    ok(l>=at&&str.slice(l,r).join('')===q,'La cita ya no coincide con el texto.');
    body+=run(str.slice(at,l).join(''));
    let under=run(q,'<w:u w:val="single"/><w:color w:val="145F6A"/>');
    if(m.note){
     body+=`<w:commentRangeStart w:id="${j}"/>${under}<w:commentRangeEnd w:id="${j}"/><w:r><w:commentReference w:id="${j}"/></w:r>`;
     notes.push(`<w:comment w:id="${j}" w:author="Nexus Office">${p(m.note)}</w:comment>`)
    }else body+=under;
    at=r
   }
   text+='<w:p>'+body+run(str.slice(at).join(''))+'</w:p>';
   for(let m of items.filter(x=>x.kind!=='underline'&&x.note))text+=p('Nota · '+m.note,h)
  }
 }
 for(let {label,quote,note} of extra){
  const i=notes.length;text+=p(label,h);
  if(quote&&note){text+=`<w:p><w:commentRangeStart w:id="${i}"/>${run(quote,'<w:u w:val="single"/>')}<w:commentRangeEnd w:id="${i}"/><w:r><w:commentReference w:id="${i}"/></w:r></w:p>`;
   notes.push(`<w:comment w:id="${i}" w:author="Nexus Office">${p(note)}</w:comment>`)}
  else if(quote)text+=p(quote,'<w:u w:val="single"/>');
  if(note)text+=p(note)
 }
 let z={'[Content_Types].xml':enc(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${main}document.main+xml"/><Override PartName="/word/comments.xml" ContentType="${main}comments+xml"/></Types>`),
 '_rels/.rels':enc(`<Relationships xmlns="${pack}"><Relationship Id="rId1" Type="${rel}officeDocument" Target="word/document.xml"/></Relationships>`),
 'word/document.xml':enc(`<w:document xmlns:w="${ns}"><w:body>${text}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1250" w:bottom="1250" w:left="1300" w:right="1300"/></w:sectPr></w:body></w:document>`),
 'word/_rels/document.xml.rels':enc(`<Relationships xmlns="${pack}"><Relationship Id="rId1" Type="${rel}comments" Target="comments.xml"/></Relationships>`),
 'word/comments.xml':enc(`<w:comments xmlns:w="${ns}">${notes.join('')}</w:comments>`)};
 return zip(z)
}
let pdfLib;
async function pdf(b){
 if(!pdfLib){pdfLib=await import(url(asset('pdf')));pdfLib.GlobalWorkerOptions.workerSrc=url(asset('pdfworker'))}
 return pdfLib.getDocument({data:b.slice(),isEvalSupported:false,useWasm:false,useSystemFonts:true,stopAtErrors:false,maxImageSize:35000000}).promise
}
async function pageText(doc,n){
 const p=await doc.getPage(n),r=await p.getTextContent();p.cleanup();
 return r.items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('').replace(/ +\n/g,'\n').trim()
}
function canvas(w,h){let c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);let ctx=c.getContext('2d',{alpha:false});ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);return c}
async function render(doc,n,w=1800){
 const p=await doc.getPage(n),v=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.min(w/v.width,4100/v.height)}),c=canvas(vp.width,vp.height);
 await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;p.cleanup();return c
}
const toBlob=(c,type='image/png')=>new Promise((r,j)=>c.toBlob(x=>x?r(x):j(Error('Imagen demasiado grande.')),type,0.95));
async function withOCR(lang,fn){
 let w,worker=url(new Blob([asset('core'),'\n;\n',asset('worker')]));
 try{
 let args=lang.split('+').map(code=>({code,data:asset(code)}));
 w=await Tesseract.createWorker(args,1,{workerPath:worker,workerBlobURL:false,cacheMethod:'none',gzip:false,errorHandler:e=>console.warn(e)});
 return await fn(async c=>(await w.recognize(c)).data.text.trim())
 }finally{if(w)await w.terminate();URL.revokeObjectURL(worker)}
}
return {ok,enc,dec,U,B,from64,asset,url,zip,hash,get,commit,pref,unpack,xml,nodes,esc,word,pdf,pageText,render,canvas,toBlob,withOCR}
})();
