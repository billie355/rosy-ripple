// notifications.js - list + mark read
import { auth, db } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { collection, query, where, orderBy, onSnapshot, writeBatch, doc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

const list = document.getElementById('notifList');
const markAll = document.getElementById('markAllRead');

let unsub = null;

onAuthStateChanged(auth, (user)=>{
  if(unsub) { unsub(); unsub = null; }
  if(!user) return;
  const q = query(collection(db,'notifications'), where('recipientUid','==', user.uid), orderBy('createdAt','desc'));
  unsub = onSnapshot(q, (snap)=>{
    list.innerHTML='';
    snap.forEach(n=>{
      const d = n.data();
      const el = document.createElement('div'); el.className='card';
      el.style.margin='0';
      el.style.border='1px solid #f3e0eb';
      el.textContent = `${d.fromName||'Someone'} ${d.type==='like'?'liked':'commented on'} your post` + (d.read?'':' • new');
      list.appendChild(el);
    });
  });
});

markAll?.addEventListener('click', async ()=>{
  const user = auth.currentUser; if(!user) return;
  const q = query(collection(db,'notifications'), where('recipientUid','==', user.uid), where('read','==', false));
  const batch = writeBatch(db);
  const snap = await (await import('https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js')).getDocs(q);
  snap.forEach(docu=> batch.update(doc(db,'notifications',docu.id), { read:true }));
  await batch.commit();
});
