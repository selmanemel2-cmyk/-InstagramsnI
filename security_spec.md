# Instagram Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`UserPublic`, `UserPrivateInfo`, `Post`, `Story`, `PostComment`, `PostLike`, `SavedPost`, `DirectMessage`, `Notification`) must enforce that the incoming author/sender/owner ID strictly matches `request.auth.uid`.
2. **PII Isolation**: User email addresses are stored exclusively in `/users/{userId}/private/info` and readable/writable only by `userId == request.auth.uid`.
3. **Atomic Relational Counts**:
   - Creating/deleting `/posts/{postId}/likes/{userId}` must atomically synchronize `likesCount` (+/-1) on `/posts/{postId}` in the same write batch via `existsAfter` / `!existsAfter`.
   - Creating `/posts/{postId}/comments/{commentId}` must atomically increment `commentsCount` (+1) on `/posts/{postId}`.
   - Creating/deleting `/users/{targetId}/followers/{followerId}` must atomically synchronize `followersCount` (+/-1) on `/users/{targetId}` and `followingCount` (+/-1) on `/users/{followerId}`.
4. **Conversation Isolation**: Only the two participants in `participantIds` (`size() == 2`) can read, list, update, or send messages inside `/conversations/{convId}` and `/conversations/{convId}/messages/{messageId}`.
5. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` are validated against `request.time`; `createdAt`, `authorId`, `senderId`, `uid`, `id`, and `participantIds` are immutable after creation.
6. **Bounded Payloads**: All string and array fields enforce strict `.size()` bounds; path IDs enforce `^[a-zA-Z0-9_\-]+$` up to 128 chars (`convId` up to 260 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on User Create**: Sending `isAdmin: true` or `shadowBadge: "vip"` in `/users/{uid}` -> Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on Post Create**: Creating `/posts/{postId}` with `authorId: "victim_uid"` while authenticated as `"attacker_uid"` -> Rejected by `incoming().authorId == request.auth.uid`.
3. **PII Scrape Attempt**: Reading `/users/{victimUid}/private/info` as `"attacker_uid"` -> Rejected by `isOwner(userId)`.
4. **Unverified Email Write**: Writing to `/posts/{postId}` when `request.auth.token.email_verified == false` -> Rejected by `isVerifiedUser()`.
5. **Path ID Poisoning**: Creating `/posts/invalid..path$id` or a 500-char document ID -> Rejected by `isValidId()`.
6. **Client Timestamp Forgery**: Creating a post with `createdAt` set to a past or future client timestamp instead of `serverTimestamp()` (`request.time`) -> Rejected by `incoming().createdAt == request.time`.
7. **Orphaned Like Counter Manipulation**: Incrementing `likesCount` on `/posts/{postId}` without creating `/posts/{postId}/likes/{request.auth.uid}` in the same batch -> Rejected by `existsAfter(...)`.
8. **Follower Count Inflation**: Updating another user's `/users/{targetId}.followersCount` by `+100` instead of `+1` -> Rejected by strict `+1/-1` + `existsAfter` gate.
9. **DM Eavesdropping**: Listing or reading `/conversations/{convId}/messages` when `request.auth.uid` is not in `participantIds` -> Rejected by `isConvParticipant(convId)`.
10. **DM Sender Impersonation**: Creating a message inside a conversation where `senderId` is the other participant -> Rejected by `incoming().senderId == request.auth.uid`.
11. **Unbounded Array / Payload Exhaustion**: Creating a conversation with 10 `participantIds` or a 1MB caption -> Rejected by `participantIds.size() == 2` and `caption.size() <= 2200`.
12. **Blanket List Scraping**: Attempting to list `/conversations` without scoping to `request.auth.uid in resource.data.participantIds`, or listing `/notifications` for another `recipientId` -> Rejected by `allow list` resource filters.
