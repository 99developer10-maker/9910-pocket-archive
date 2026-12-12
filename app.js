'use strict';
const el = id => document.getElementById(id);
const tell = message => el('status').textContent = message;
let db, rows = [], current, pendingPhoto;
const openRequest = indexedDB.open('archive9910', 1);
openRequest.onupgradeneeded = () => openRequest.result.createObjectStore('records', {keyPath:'id'});
openRequest.onerror = () => tell('Local storage is unavailable. Open the app in Safari and try again.');
openRequest.onsuccess = async () => {
  db = openRequest.result;
  await refresh();
  if(location.hash === "#new") edit();
  if(location.hash.startsWith("#record=")){const item=rows.find(row=>row.id===decodeURIComponent(location.hash.slice(8))); if(item) edit(item);}
};
function refresh() {
  return new Promise((resolve,reject) => {
    const query = db.transaction('records').objectStore('records').getAll();
    query.onsuccess = () => {rows = query.result; render(); resolve();};
    query.onerror = () => reject(query.error);
  });
}
function render() {
  const term = el('search').value.trim().toLowerCase();
  const list = el('list');
  list.replaceChildren();
  const filtered = rows.filter(row => [row.title,row.collection,row.archiveNumber].join(' ').toLowerCase().includes(term));
  filtered.sort((a,b) => String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
  for (const row of filtered) {
    const button = document.createElement('button');
    button.className = 'record';
    const title = document.createElement('strong'), code = document.createElement('small');
    title.textContent = row.title; code.textContent = row.archiveNumber;
    button.append(title,code); button.onclick = () => edit(row); list.append(button);
  }
  if (!filtered.length) list.textContent = rows.length ? 'No matching records.' : 'Your archive is empty. Add a record or import an archive file.';
}
function write(records) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction('records','readwrite');
    const store = tx.objectStore('records');
    for (const row of records) store.put(row);
    tx.oncomplete = resolve; tx.onabort = () => reject(tx.error);
  });
}
function showPhoto() {
  el('preview').hidden = !pendingPhoto;
  if (pendingPhoto) el('preview').src = 'data:image/jpeg;base64,' + pendingPhoto;
  else el('preview').removeAttribute('src');
}
function edit(row) {
  current = row || {id:crypto.randomUUID(),archiveNumber:'9910-SH-'+crypto.randomUUID().slice(0,8).toUpperCase(),collection:'Shelf'};
  pendingPhoto = current.localPhoto || '';
  el('library').hidden = true; el('editor').hidden = false; el('photo').value = '';
  el('number').textContent = current.archiveNumber;
  for (const key of ['title','collection','description']) el(key).value = current[key] || '';
  showPhoto(); tell(''); el('title').focus();
}
function closeEditor() { el('library').hidden = false; el('editor').hidden = true; current = null; }
el('add').onclick = () => db && edit();
el('cancel').onclick = closeEditor;
el('search').oninput = render;
el('photo').onchange = async () => {
  const file = el('photo').files[0]; if (!file) return;
  const url = URL.createObjectURL(file), image = new Image();
  el('save').disabled = true; el('cancel').disabled = true; el('photo').disabled = true;
  try {
    image.src = url; await image.decode();
    const ratio = Math.min(1,1600 / Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(image.width*ratio)); canvas.height = Math.max(1,Math.round(image.height*ratio));
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(image,0,0,canvas.width,canvas.height);
    pendingPhoto = canvas.toDataURL('image/jpeg',0.85).split(',')[1]; showPhoto(); tell('');
  } catch {tell('This photo could not be read. Try a JPEG or PNG.');}
  finally {URL.revokeObjectURL(url); el('save').disabled = false; el('cancel').disabled = false; el('photo').disabled = false;}
};
el('editor').onsubmit = async event => {
  event.preventDefault();
  const title = el('title').value.trim(); if (!title) {tell('Enter a title.'); return;}
  const row = {...current,title,collection:el('collection').value.trim(),description:el('description').value.trim(),updatedAt:new Date().toISOString()};
  if (pendingPhoto) row.localPhoto = pendingPhoto;
  try {await write([row]); await refresh(); closeEditor(); tell('Saved on this device.');}
  catch {tell('Could not save. Check available storage and try again.');}
};
el('export').onclick = () => {
  const blob = new Blob([JSON.stringify(rows,null,2)],{type:'application/json'});
  const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
  link.download = '9910-archive-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(link.href),60000);
};
el('restore').onclick = () => el('backup').click();
el('backup').onchange = async () => {
  const file = el('backup').files[0]; if (!file) return;
  try {
    const items = JSON.parse(await file.text());
    if (!Array.isArray(items) || !items.every(row => row && ['id','archiveNumber','title'].every(key=>typeof row[key]==='string' && row[key].trim()) && (!row.localPhoto || typeof row.localPhoto==='string'))) throw Error();
    const ids = new Set(rows.map(row=>row.id)), additions = items.filter(row=> {if(ids.has(row.id)) return false; ids.add(row.id); return true;});
    await write(additions); await refresh();
    tell('Imported '+additions.length+' records. Skipped '+(items.length-additions.length)+' existing or duplicate records.');
  } catch {tell('Import failed. Choose a 9910 archive JSON backup and check available storage.');}
  finally {el('backup').value='';}
};
(async () => {
  try {
    const registration = await navigator.serviceWorker.register('./sw.js');
    const worker = registration.installing;
    if (worker) worker.addEventListener('statechange',()=>{if(worker.state==='redundant') el('ready').textContent='Offline setup failed. Reopen while online.';});
    await navigator.serviceWorker.ready;
    el('ready').textContent = 'Ready for offline use';
  } catch {el('ready').textContent='Offline setup failed. Reopen in Safari while online.';}
})();
