// app.js – auth guard (GitHub Pages friendly)
import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

// Toast helper
const toastEl = document.getElementById('toast');
export function toast(msg){
  if(!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(()=>toastEl.classList.remove('show'), 2500);
}

// Normalize current file name (handles /, /repo/, /index.html)
function currentFile(){
  let file = location.pathname.split('/').pop();
  if(!file || file === '') file = 'index.html';
  return file.toLowerCase();
}

// Logout → go to login
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async ()=>{
    await signOut(auth);
    // Use relative path for GitHub Pages
    window.location.href = 'login.html';
  });
}

// Auth guard
onAuthStateChanged(auth, (user)=>{
  const file = currentFile();
  const PUBLIC = new Set(['login.html','signup.html','forgot.html']); // public pages only

  // Not signed in → must be on a public page; otherwise redirect to login
  if(!user && !PUBLIC.has(file)){
    window.location.replace('login.html');
    return;
  }

  // Signed in but on a public page → send to feed (index.html)
  if(user && PUBLIC.has(file)){
    window.location.replace('index.html');
    return;
  }

  // 🔔 Notifications badge (optional)
  const badge = document.getElementById('notifBadge');
  if(user && badge){
    const q = query(collection(db,'notifications'),
      where('recipientUid','==', user.uid),
      where('read','==', false)
    );
    onSnapshot(q, (snap)=>{ badge.textContent = `🔔 ${snap.size}`; });
  }
});
