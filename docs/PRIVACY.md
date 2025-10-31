# Privacy & Data Handling
- Authentication via Firebase; passwords never touch client storage except transiently in form inputs.
- Public content includes posts and avatars; private content (auth tokens) is handled by Firebase SDK.
- Users may delete their content via Firestore.
