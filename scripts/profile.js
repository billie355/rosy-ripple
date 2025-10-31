// profile.js - profile view/edit + follow system
import { auth, db, storage } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { doc, getDoc, updateDoc, collection, query, where, getDocs, setDoc, deleteDoc, serverTimestamp, addDoc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";
import { toast } from './app.js';

const params = new URLSearchParams(location.search);
const viewUid = params.get('uid');

const avatarImg = document.getElementById('avatarImg');
const displayNameText = document.getElementById('displayNameText');
const usernameText = document.getElementById('usernameText');
const bioText = document.getElementById('bioText');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const selfControls = document.getElementById('selfControls');
const followBtn = document.getElementById('followBtn');
const unfollowBtn = document.getElementById('unfollowBtn');
const followersCount = document.getElementById('followersCount');
const followingCount = document.getElementById('followingCount');

let profileUid = null;

onAuthStateChanged(auth, async (user)=>{
  if(!user) return;
  profileUid = viewUid || user.uid;
  const snap = await getDoc(doc(db,'users',profileUid));
  const u = snap.data()||{};
  avatarImg.src = u.photoURL || 'assets/logo.svg';
  displayNameText.textContent = u.displayName || 'Anonymous';
  usernameText.textContent = `@${u.username||'unknown'}`;
  bioText.value = u.bio || '';

  // Show/hide edit vs follow
  const isSelf = profileUid === user.uid;
  selfControls.style.display = isSelf ? 'flex' : 'none';
  followBtn.style.display = isSelf ? 'none' : 'inline-block';
  unfollowBtn.style.display = 'none';

  // Counts
  const followers = await getDocs(collection(db,'users',profileUid,'followers'));
  followersCount.textContent = `${followers.size} Followers`;
  const following = await getDocs(collection(db,'users',profileUid,'following'));
  followingCount.textContent = `${following.size} Following`;

  if(!isSelf){
    const myFollowDoc = await getDoc(doc(db,'users',profileUid,'followers', user.uid));
    if(myFollowDoc.exists()) { followBtn.style.display='none'; unfollowBtn.style.display='inline-block'; }
  }
});

if(saveProfileBtn){
  saveProfileBtn.addEventListener('click', async ()=>{
    const user = auth.currentUser; if(!user) return;
    const file = document.getElementById('avatarFile').files[0];
    let photoURL = null;
    try{
      if(file){ const r = ref(storage, `avatars/${user.uid}/${Date.now()}-${file.name}`); await uploadBytes(r,file); photoURL = await getDownloadURL(r); }
      const data = { bio: bioText.value };
      if(photoURL) data.photoURL = photoURL;
      await updateDoc(doc(db,'users',user.uid), data);
      toast('Profile updated');
    }catch(e){ toast(e.message); }
  })
}

followBtn?.addEventListener('click', async ()=>{
  const user = auth.currentUser; if(!user||!profileUid) return;
  try{
    await setDoc(doc(db,'users',profileUid,'followers', user.uid), { createdAt: serverTimestamp() });
    await setDoc(doc(db,'users',user.uid,'following', profileUid), { createdAt: serverTimestamp() });
    followBtn.style.display='none'; unfollowBtn.style.display='inline-block';
    toast('Followed');
    // Notification to profile owner
    await addDoc(collection(db,'notifications'), { recipientUid: profileUid, type:'follow', createdAt: serverTimestamp(), read:false, fromUid: user.uid, fromName: user.displayName });
  }catch(e){ toast(e.message); }
});

unfollowBtn?.addEventListener('click', async ()=>{
  const user = auth.currentUser; if(!user||!profileUid) return;
  try{
    await deleteDoc(doc(db,'users',profileUid,'followers', user.uid));
    await deleteDoc(doc(db,'users',user.uid,'following', profileUid));
    followBtn.style.display='inline-block'; unfollowBtn.style.display='none';
    toast('Unfollowed');
  }catch(e){ toast(e.message); }
});
