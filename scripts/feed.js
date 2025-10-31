// feed.js - posts CRUD, realtime, likes & comments + notifs
import { auth, db, storage } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, setDoc, deleteDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";
import { toast } from './app.js';

const feedEl = document.getElementById('feed');
const publishBtn = document.getElementById('publishBtn');

onAuthStateChanged(auth, (user)=>{
  if(!user) return;
  const q = query(collection(db,'posts'), orderBy('createdAt','desc'));
  onSnapshot(q, (snap)=>{
    feedEl.innerHTML = '';
    snap.forEach(docu=>{
      const p = docu.data();
      const postId = docu.id;
      const card = document.createElement('div'); card.className='card post';
      card.innerHTML = `
        <img class="avatar" src="${p.authorPhoto||'assets/logo.svg'}" alt="avatar"/> 
        <div>
          <div class="meta"><strong>${p.authorName||'Unknown'}</strong> • <span>${timeAgo(p.createdAt?.toDate?.()||new Date())}</span> • <span class="badge">${p.visibility||'public'}</span></div>
          <div>${escapeHTML(p.text||'')}</div>
          ${p.imageURL?`<img class="media" src="${p.imageURL}" alt="post image" loading="lazy"/>`:''}
          <div style="display:flex;gap:10px;margin-top:8px;align-items:center">
            <button class="badge like" data-post="${postId}">❤ Like</button>
            <span id="likeCount-${postId}" class="muted">0</span>
            <button class="badge" data-toggle-comments="${postId}">💬 Comments</button>
            <span id="commentCount-${postId}" class="muted">0</span>
          </div>
          <div id="comments-${postId}" class="card" style="display:none;margin-top:8px">
            <div id="commentsList-${postId}" style="display:grid;gap:8px"></div>
            <div style="display:flex;gap:8px;margin-top:8px"><input id="commentInput-${postId}" class="input" placeholder="Write a comment"/><button class="btn" data-send-comment="${postId}">Send</button></div>
          </div>
        </div>`;
      feedEl.appendChild(card);

      // Likes listener
      const likesQ = collection(db,'posts',postId,'likes');
      onSnapshot(likesQ, (lSnap)=>{ document.getElementById(`likeCount-${postId}`).textContent = lSnap.size; });

      // Comments listener
      const commentsQ = collection(db,'posts',postId,'comments');
      onSnapshot(commentsQ, (cSnap)=>{
        document.getElementById(`commentCount-${postId}`).textContent = cSnap.size;
        const list = document.getElementById(`commentsList-${postId}`);
        if(list){ list.innerHTML=''; cSnap.forEach(c=>{ const d=c.data(); const item=document.createElement('div'); item.className=''; item.innerHTML = `<strong>${d.authorName||'User'}</strong>: ${escapeHTML(d.text||'')}`; list.appendChild(item); }); }
      });
    })
  })
});

if(publishBtn){
  publishBtn.addEventListener('click', async ()=>{
    const user = auth.currentUser; if(!user) return toast('Login first');
    const text = document.getElementById('postText').value.trim();
    const imgFile = document.getElementById('postImage').files[0];
    const visibility = document.getElementById('postVisibility').value;
    let imageURL = '';
    try{
      if(imgFile){ const r = ref(storage, `posts/${user.uid}/${Date.now()}-${imgFile.name}`); await uploadBytes(r, imgFile); imageURL = await getDownloadURL(r); }
      await addDoc(collection(db,'posts'),{ authorUid:user.uid, authorName:user.displayName, authorPhoto:user.photoURL, text, imageURL, createdAt: serverTimestamp(), likeCount:0, commentCount:0, visibility });
      document.getElementById('postText').value=''; document.getElementById('postImage').value='';
      toast('Posted!');
    }catch(e){ toast(e.message); }
  })
}

// Delegated events for like, toggle comments, and send comment
feedEl?.addEventListener('click', async (e)=>{
  const likeBtn = e.target.closest('[data-post]');
  const toggleBtn = e.target.closest('[data-toggle-comments]');
  const sendBtn = e.target.closest('[data-send-comment]');
  const user = auth.currentUser;

  if(likeBtn && user){
    const postId = likeBtn.getAttribute('data-post');
    try{
      const likeRef = doc(db,'posts',postId,'likes', user.uid);
      const exists = await getDoc(likeRef);
      if(exists.exists()){
        await deleteDoc(likeRef);
      } else {
        await setDoc(likeRef, { createdAt: serverTimestamp() });
        // Notification to author (if not liking own post)
        const postDoc = await getDoc(doc(db,'posts',postId));
        const p = postDoc.data();
        if(p && p.authorUid && p.authorUid !== user.uid){
          await addDoc(collection(db,'notifications'), { recipientUid: p.authorUid, type:'like', refId: postId, createdAt: serverTimestamp(), read:false, fromUid: user.uid, fromName: user.displayName });
        }
      }
    }catch(err){ toast(err.message); }
  }

  if(toggleBtn){
    const postId = toggleBtn.getAttribute('data-toggle-comments');
    const box = document.getElementById(`comments-${postId}`);
    if(box) box.style.display = box.style.display==='none' ? 'block' : 'none';
  }

  if(sendBtn && user){
    const postId = sendBtn.getAttribute('data-send-comment');
    const input = document.getElementById(`commentInput-${postId}`);
    const text = input.value.trim(); if(!text) return;
    try{
      await addDoc(collection(db,'posts',postId,'comments'), { authorUid:user.uid, authorName:user.displayName, text, createdAt: serverTimestamp() });
      input.value='';
      // Notification to author
      const postDoc = await getDoc(doc(db,'posts',postId));
      const p = postDoc.data();
      if(p && p.authorUid && p.authorUid !== user.uid){
        await addDoc(collection(db,'notifications'), { recipientUid: p.authorUid, type:'comment', refId: postId, createdAt: serverTimestamp(), read:false, fromUid: user.uid, fromName: user.displayName, text });
      }
    }catch(err){ toast(err.message); }
  }
});

function escapeHTML(str){ return str.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',''':'&#39;','"':'&quot;'}[c])); }
function timeAgo(date){ const d = (Date.now()-date.getTime())/1000; if(d<60) return `${Math.floor(d)}s ago`; if(d<3600) return `${Math.floor(d/60)}m ago`; if(d<86400) return `${Math.floor(d/3600)}h ago`; return `${Math.floor(d/86400)}d ago`; }
