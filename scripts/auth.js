// auth.js - signup/login/reset
import { auth, db, storage } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";
import { toast } from './app.js';

const loginBtn = document.getElementById('loginBtn');
if(loginBtn){
  loginBtn.addEventListener('click', async ()=>{
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    try{ await signInWithEmailAndPassword(auth,email,password); toast('Logged in'); window.location.href='index.html'; }
    catch(e){ toast(e.message); }
  })
}

const signupBtn = document.getElementById('signupBtn');
if(signupBtn){
  signupBtn.addEventListener('click', async ()=>{
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const username = document.getElementById('username').value.trim();
    const displayName = document.getElementById('displayName').value.trim();
    const bio = document.getElementById('bio').value.trim();
    const avatar = document.getElementById('avatar').files[0];
    if(!username){ return toast('Username required'); }
    try{
      const cred = await createUserWithEmailAndPassword(auth,email,password);
      let photoURL = '';
      if(avatar){
        const r = ref(storage, `avatars/${cred.user.uid}/${avatar.name}`);
        await uploadBytes(r, avatar);
        photoURL = await getDownloadURL(r);
      }
      await updateProfile(cred.user, { displayName, photoURL });
      await setDoc(doc(db,'users',cred.user.uid),{ username, displayName, bio, photoURL, createdAt: serverTimestamp(), followersCount:0, followingCount:0, lastSeen: serverTimestamp() });
      toast('Account created'); window.location.href='index.html';
    }catch(e){ toast(e.message); }
  })
}

const resetBtn = document.getElementById('resetBtn');
if(resetBtn){
  resetBtn.addEventListener('click', async ()=>{
    const email = document.getElementById('email').value.trim();
    try{ await sendPasswordResetEmail(auth,email); toast('Reset email sent'); }
    catch(e){ toast(e.message); }
  })
}
