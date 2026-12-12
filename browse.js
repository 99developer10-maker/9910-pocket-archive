'use strict';
const here=location.pathname.split('/').pop()||'index.html';
const active=here.startsWith('museum')?'museum.html':here;
document.querySelectorAll('.pocket-nav a').forEach(a=>{if(a.getAttribute('href')===active)a.setAttribute('aria-current','page')});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{document.getElementById('offline-status').textContent='Ready for offline use'}).catch(()=>{document.getElementById('offline-status').textContent='Open online to cache'});
const shelf=document.getElementById('phone-shelf');
if(shelf){
 const req=indexedDB.open('archive9910',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('records',{keyPath:'id'});
 req.onerror=()=>shelf.textContent='Local storage is unavailable.';
 req.onsuccess=()=>{const db=req.result,q=db.transaction('records').objectStore('records').getAll();q.onsuccess=()=>{
 const books=q.result.filter(r=>String(r.collection).toLowerCase()==='shelf'||r.recordType==='shelf');
 if(!books.length)shelf.textContent='No shelf materials saved on this iPhone yet.';
 for(const row of books){const a=document.createElement('a');a.href='records.html#record='+encodeURIComponent(row.id);a.textContent=row.title;shelf.append(a)}
 const add=document.createElement('a');add.href='records.html#new';add.textContent='Add shelf material';shelf.append(add);db.close();
 }}
}
