# RosyRipple

Animated pink + white social site with Auth, Feed, Likes, Comments, Follows, Notifications, Profiles, and real-time Chats using **HTML/CSS/JS + Firebase**. Deployable to **GitHub Pages**.

## New in this build
- 👍 Likes (one per user) with realtime counts
- 💬 Comments with realtime list
- ➕ Follow/Unfollow (view others via `profile.html?uid=<uid>`)
- 🔔 In-app notifications + badge + Mark-all-as-read
- Safer Firestore Rules (member-only chats, follower-only feed visibility)
- All asset/script paths fixed for GitHub Pages (relative paths)

## Setup
1. Create Firebase project. Enable **Authentication (Email/Password)**, **Firestore**, **Storage**.
2. Open `scripts/firebase-config.js` and paste your project config.
3. (Optional) Create a chat doc: `chats/{autoId}` with `memberUids: ["<yourUid>", "<friendUid>"]` and `createdAt`.
4. Open `data-model/firestore.rules` and `data-model/storage.rules` in Firebase Console → Firestore/Storage **Rules**, then publish.
5. Serve locally (any static server) or push to GitHub and enable **Pages**.

## Using Follows & Private Feed
- To view another user's profile, go to `profile.html?uid=<theirUid>` and click **Follow**.
- Posts marked **Followers** are visible only to followers (enforced by rules).

## Notes
- Likes/comments counts are computed from subcollections in realtime.
- Notifications are stored in `notifications` and scoped per user.
