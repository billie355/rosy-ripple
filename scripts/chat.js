// chat.js - simple DM
import { auth, db, storage } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { collection, addDoc, doc, setDoc, query, where, onSnapshot, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";
import { toast } from './app.js';

const chatList = document.getElementById('chatList');
const messagesEl = document.getElementById('messages');
const sendBtn = document.getElementById('sendBtn');
const msgText = document.getElementById('msgText');
const msgImage = document.getElementById('msgImage');
let activeChatId = null;

onAuthStateChanged(auth, async (user)=>{
  if(!user) return;
  // List chats where user is a member
  const q = query(collection(db,'chats'), where('memberUids','array-contains', user.uid), orderBy('lastMessageAt','desc'));
  onSnapshot(q, (snap)=>{
    chatList.innerHTML='';
    snap.forEach(c=>{
      const data = c.data();
      const item = document.createElement('div'); item.className='card';
      item.textContent = `Chat ${c.id} (${data.memberUids.length} members)`;
      item.addEventListener('click', ()=> loadChat(c.id));
      chatList.appendChild(item);
    })
  });
});

async function loadChat(chatId){
  activeChatId = chatId;
  messagesEl.innerHTML='';
  document.getElementById('chatHeader').textContent = `Chat ${chatId}`;
  const q = query(collection(db,'chats',chatId,'messages'), orderBy('createdAt','asc'));
  onSnapshot(q, (snap)=>{
    messagesEl.innerHTML='';
    snap.forEach(m=>{
      const d = m.data();
      const el = document.createElement('div'); el.className = 'message' + (d.authorUid===auth.currentUser?.uid?' me':'');
      el.innerHTML = `${escapeHTML(d.text||'')}${d.imageURL?`<div><img src="${d.imageURL}" alt="attachment"/></div>`:''}`;
      messagesEl.appendChild(el);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    })
  });
}

if(sendBtn){
  sendBtn.addEventListener('click', async ()=>{
    const user = auth.currentUser; if(!user) return;
    if(!activeChatId){ return toast('Select a chat'); }
    const text = msgText.value.trim();
    const file = msgImage.files[0];
    let imageURL = '';
    try{
      if(file){ const r = ref(storage, `chats/${activeChatId}/${Date.now()}-${file.name}`); await uploadBytes(r,file); imageURL = await getDownloadURL(r); }
      await addDoc(collection(db,'chats',activeChatId,'messages'), { authorUid:user.uid, text, imageURL, createdAt: serverTimestamp() });
      await setDoc(doc(db,'chats',activeChatId), { lastMessageAt: serverTimestamp() }, { merge:true });
      msgText.value=''; msgImage.value='';
    }catch(e){ toast(e.message); }
  })
}

function escapeHTML(str){ return str.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',''':'&#39;','"':'&quot;'}[c])); }
