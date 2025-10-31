// app.js - auth guard, nav actions, toasts + notif badge
import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

const toastEl = document.getElementById('toast');
export function toast(msg){ if(!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); setTimeout(()=>toastEl.classList.remove('show'), 2500); }

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', async ()=>{ await signOut(auth); window.location.href = 'login.html'; });

const publicPages = ['','/','/index.html','index.html','/login.html','login.html','/signup.html','signup.html','/forgot.html','forgot.html'];

onAuthStateChanged(auth, (user)=>{
  const path = location.pathname.endsWith('/') ? 'index.html' : location.pathname.split('/').pop();
  const isPublic = ['login.html','signup.html','forgot.html'].includes(path);
  if(!user && !isPublic){ window.location.href = 'login.html'; }
  if(user && isPublic){ window.location.href = 'index.html'; }

  // Notifications badge
  const badge = document.getElementById('notifBadge');
  if(user && badge){
    const q = query(collection(db,'notifications'), where('recipientUid','==', user.uid), where('read','==', false));
    onSnapshot(q, (snap)=>{ badge.textContent = `🔔 ${snap.size}`; });
  }
});

// Reduced motion toggle
const rm = document.getElementById('reducedMotion');
if (rm) {
  rm.addEventListener('change', ()=>{
    document.documentElement.style.setProperty('scroll-behavior', rm.checked ? 'auto' : 'smooth');
  });
}
