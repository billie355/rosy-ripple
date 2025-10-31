# Firestore Schema (RosyRipple)

## Collections
- users/{uid}: { username, displayName, bio, photoURL, createdAt, followersCount, followingCount, lastSeen }
- posts/{postId}: { authorUid, text, imageURL, createdAt, likeCount, commentCount, visibility }
- posts/{postId}/likes/{uid}: { createdAt }
- posts/{postId}/comments/{commentId}: { authorUid, text, createdAt }
- chats/{chatId}: { memberUids:[uid,...], createdAt, lastMessageAt }
- chats/{chatId}/messages/{messageId}: { authorUid, text, imageURL, createdAt }
- notifications/{notifId}: { recipientUid, type, refId, createdAt, read }

## Indexes
- posts: createdAt desc, visibility composite as needed
- chats/messages: createdAt asc
