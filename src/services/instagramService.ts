import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AppNotification,
  Conversation,
  DirectMessage,
  PostComment,
  PostItem,
  StoryItem,
  UserProfile,
} from '../types/instagram';
import { sanitizeUsername, toMillis } from '../utils/imageCompress';

export async function syncUserProfileOnLogin(fbUser: FirebaseUser): Promise<UserProfile> {
  const userRef = doc(db, 'users', fbUser.uid);
  const path = `users/${fbUser.uid}`;
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const emailPrefix = fbUser.email ? fbUser.email.split('@')[0] : fbUser.displayName || 'user';
      const username = sanitizeUsername(emailPrefix, fbUser.uid);
      const displayName = (fbUser.displayName || username).trim().slice(0, 50) || 'Instagram Kullanıcısı';
      const avatarUrl = (fbUser.photoURL || '').slice(0, 350000);

      const batch = writeBatch(db);
      batch.set(userRef, {
        uid: fbUser.uid,
        username,
        displayName,
        bio: '',
        website: '',
        avatarUrl,
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        isOnline: true,
        isPublic: true,
        lastActiveAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', fbUser.uid, 'private', 'info'), {
        uid: fbUser.uid,
        email: (fbUser.email || '').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      return {
        uid: fbUser.uid,
        username,
        displayName,
        bio: '',
        website: '',
        avatarUrl,
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        isOnline: true,
        isPublic: true,
        lastActiveAt: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    } else {
      await updateDoc(userRef, {
        isOnline: true,
        lastActiveAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ...(snap.data() as UserProfile), isOnline: true, lastActiveAt: Date.now() };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updatePresence(uid: string, isOnline: boolean): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      isOnline,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Presence updates may fail silently during sign-out or tab teardown
  }
}

export async function updateUserProfile(
  uid: string,
  payload: {
    username: string;
    displayName: string;
    bio: string;
    website: string;
    avatarUrl: string;
  },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      username: sanitizeUsername(payload.username, uid),
      displayName: payload.displayName.trim().slice(0, 50) || 'Kullanıcı',
      bio: payload.bio.trim().slice(0, 160),
      website: payload.website.trim().slice(0, 100),
      avatarUrl: payload.avatarUrl.slice(0, 350000),
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribePublicUsers(
  onData: (users: UserProfile[]) => void,
): Unsubscribe {
  const path = 'users';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as UserProfile);
      list.sort((a, b) => toMillis(b.lastActiveAt) - toMillis(a.lastActiveAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export function subscribeFollowingIds(
  uid: string,
  onData: (followingIds: string[]) => void,
): Unsubscribe {
  const path = `users/${uid}/following`;
  const q = query(collection(db, path), where('followerId', '==', uid), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.id));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export function subscribeSavedPostIds(
  uid: string,
  onData: (savedIds: string[]) => void,
): Unsubscribe {
  const path = `users/${uid}/saved`;
  const q = query(collection(db, path), where('userId', '==', uid), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.id));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export function subscribePosts(onData: (posts: PostItem[]) => void): Unsubscribe {
  const path = 'posts';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(80));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as PostItem);
      list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export function subscribeStories(onData: (stories: StoryItem[]) => void): Unsubscribe {
  const path = 'stories';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      const list = snapshot.docs
        .map((d) => d.data() as StoryItem)
        .filter((s) => toMillis(s.createdAt) >= cutoff);
      list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export async function createPost(
  author: UserProfile,
  payload: {
    imageUrl: string;
    caption: string;
    location: string;
    filterName: string;
  },
): Promise<string> {
  const postRef = doc(collection(db, 'posts'));
  const postId = postRef.id;
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    batch.set(postRef, {
      id: postId,
      authorId: author.uid,
      authorUsername: author.username,
      authorAvatar: (author.avatarUrl || '').slice(0, 350000),
      imageUrl: payload.imageUrl.slice(0, 450000),
      caption: payload.caption.trim().slice(0, 2200),
      location: payload.location.trim().slice(0, 80),
      filterName: payload.filterName.slice(0, 30) || 'Normal',
      likesCount: 0,
      commentsCount: 0,
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', author.uid), {
      postsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return postId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePost(postId: string, authorId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId));
    batch.update(doc(db, 'users', authorId), {
      postsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createStory(
  author: UserProfile,
  payload: { imageUrl: string; caption: string },
): Promise<string> {
  const storyRef = doc(collection(db, 'stories'));
  const storyId = storyRef.id;
  const path = `stories/${storyId}`;
  try {
    await setDoc(storyRef, {
      id: storyId,
      authorId: author.uid,
      authorUsername: author.username,
      authorAvatar: (author.avatarUrl || '').slice(0, 350000),
      imageUrl: payload.imageUrl.slice(0, 450000),
      caption: payload.caption.trim().slice(0, 200),
      isPublic: true,
      createdAt: serverTimestamp(),
    });
    return storyId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkUserLikedPost(postId: string, uid: string): Promise<boolean> {
  const path = `posts/${postId}/likes/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'posts', postId, 'likes', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function toggleLikePost(
  post: PostItem,
  currentUser: UserProfile,
  currentlyLiked: boolean,
): Promise<void> {
  const path = `posts/${post.id}/likes/${currentUser.uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'posts', post.id, 'likes', currentUser.uid);
    const postRef = doc(db, 'posts', post.id);

    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        userId: currentUser.uid,
        postId: post.id,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      if (post.authorId !== currentUser.uid) {
        const notifRef = doc(collection(db, 'notifications'));
        batch.set(notifRef, {
          id: notifRef.id,
          recipientId: post.authorId,
          actorId: currentUser.uid,
          actorUsername: currentUser.username,
          actorAvatar: (currentUser.avatarUrl || '').slice(0, 350000),
          type: 'like',
          postId: post.id,
          postImageUrl: post.imageUrl.slice(0, 450000),
          text: 'gönderini beğendi.',
          isRead: false,
          createdAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePostComments(
  postId: string,
  onData: (comments: PostComment[]) => void,
): Unsubscribe {
  const path = `posts/${postId}/comments`;
  const q = query(collection(db, path), where('postId', '==', postId), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as PostComment);
      list.sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export async function addComment(
  post: PostItem,
  currentUser: UserProfile,
  text: string,
): Promise<void> {
  const cleanText = text.trim().slice(0, 500);
  if (!cleanText) return;
  const commentRef = doc(collection(db, 'posts', post.id, 'comments'));
  const path = `posts/${post.id}/comments/${commentRef.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(commentRef, {
      id: commentRef.id,
      postId: post.id,
      authorId: currentUser.uid,
      authorUsername: currentUser.username,
      authorAvatar: (currentUser.avatarUrl || '').slice(0, 350000),
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'posts', post.id), {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    if (post.authorId !== currentUser.uid) {
      const notifRef = doc(collection(db, 'notifications'));
      batch.set(notifRef, {
        id: notifRef.id,
        recipientId: post.authorId,
        actorId: currentUser.uid,
        actorUsername: currentUser.username,
        actorAvatar: (currentUser.avatarUrl || '').slice(0, 350000),
        type: 'comment',
        postId: post.id,
        postImageUrl: post.imageUrl.slice(0, 450000),
        text: `yorum yaptı: ${cleanText.slice(0, 120)}`,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleSavePost(
  uid: string,
  postId: string,
  currentlySaved: boolean,
): Promise<void> {
  const path = `users/${uid}/saved/${postId}`;
  try {
    const ref = doc(db, 'users', uid, 'saved', postId);
    if (currentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userId: uid,
        postId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleFollowUser(
  currentUser: UserProfile,
  targetUser: UserProfile,
  currentlyFollowing: boolean,
): Promise<void> {
  if (currentUser.uid === targetUser.uid) return;
  const path = `users/${targetUser.uid}/followers/${currentUser.uid}`;
  try {
    const batch = writeBatch(db);
    const followerRef = doc(db, 'users', targetUser.uid, 'followers', currentUser.uid);
    const followingRef = doc(db, 'users', currentUser.uid, 'following', targetUser.uid);
    const targetRef = doc(db, 'users', targetUser.uid);
    const currentRef = doc(db, 'users', currentUser.uid);

    if (currentlyFollowing) {
      batch.delete(followerRef);
      batch.delete(followingRef);
      batch.update(targetRef, {
        followersCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      batch.update(currentRef, {
        followingCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(followerRef, {
        followerId: currentUser.uid,
        targetId: targetUser.uid,
        createdAt: serverTimestamp(),
      });
      batch.set(followingRef, {
        followerId: currentUser.uid,
        targetId: targetUser.uid,
        createdAt: serverTimestamp(),
      });
      batch.update(targetRef, {
        followersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      batch.update(currentRef, {
        followingCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      const notifRef = doc(collection(db, 'notifications'));
      batch.set(notifRef, {
        id: notifRef.id,
        recipientId: targetUser.uid,
        actorId: currentUser.uid,
        actorUsername: currentUser.username,
        actorAvatar: (currentUser.avatarUrl || '').slice(0, 350000),
        type: 'follow',
        postId: '',
        postImageUrl: '',
        text: 'seni takip etmeye başladı.',
        isRead: false,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeConversations(
  uid: string,
  onData: (conversations: Conversation[]) => void,
): Unsubscribe {
  const path = 'conversations';
  const q = query(
    collection(db, path),
    where('participantIds', 'array-contains', uid),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as Conversation);
      list.sort((a, b) => toMillis(b.lastMessageAt) - toMillis(a.lastMessageAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export async function getOrCreateConversation(
  currentUid: string,
  otherUid: string,
): Promise<string> {
  const participantIds = [currentUid, otherUid].sort();
  const convId = `${participantIds[0]}_${participantIds[1]}`;
  const path = `conversations/${convId}`;
  try {
    const convRef = doc(db, 'conversations', convId);
    const snap = await getDoc(convRef);
    if (!snap.exists()) {
      await setDoc(convRef, {
        id: convId,
        participantIds,
        lastMessageText: '',
        lastMessageType: 'none',
        lastMessageSenderId: '',
        lastMessageAt: serverTimestamp(),
        seenBy: [currentUid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeMessages(
  convId: string,
  onData: (messages: DirectMessage[]) => void,
): Unsubscribe {
  const path = `conversations/${convId}/messages`;
  const q = query(collection(db, path), where('convId', '==', convId), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as DirectMessage);
      list.sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export async function sendDirectMessage(
  convId: string,
  senderId: string,
  payload: { type: 'text' | 'image' | 'heart'; text?: string; imageUrl?: string },
): Promise<void> {
  const msgRef = doc(collection(db, 'conversations', convId, 'messages'));
  const path = `conversations/${convId}/messages/${msgRef.id}`;
  const cleanText = (payload.text || '').trim().slice(0, 1000);
  const cleanImg = (payload.imageUrl || '').slice(0, 450000);

  if (payload.type === 'text' && !cleanText) return;
  if (payload.type === 'image' && !cleanImg) return;

  const previewText =
    payload.type === 'image'
      ? 'Fotoğraf gönderdi'
      : payload.type === 'heart'
        ? '❤️'
        : cleanText.slice(0, 500);

  try {
    const batch = writeBatch(db);
    batch.set(msgRef, {
      id: msgRef.id,
      convId,
      senderId,
      type: payload.type,
      text: payload.type === 'heart' ? '❤️' : cleanText,
      imageUrl: cleanImg,
      likedBy: [],
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'conversations', convId), {
      lastMessageText: previewText,
      lastMessageType: payload.type,
      lastMessageSenderId: senderId,
      lastMessageAt: serverTimestamp(),
      seenBy: [senderId],
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markConversationSeen(
  convId: string,
  uid: string,
  currentSeenBy: string[],
): Promise<void> {
  if (currentSeenBy.includes(uid)) return;
  const path = `conversations/${convId}`;
  try {
    const nextSeen = Array.from(new Set([...currentSeenBy, uid])).slice(0, 2);
    await updateDoc(doc(db, 'conversations', convId), {
      seenBy: nextSeen,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-critical seen update
  }
}

export async function toggleMessageLike(
  convId: string,
  message: DirectMessage,
  uid: string,
): Promise<void> {
  const path = `conversations/${convId}/messages/${message.id}`;
  try {
    const hasLiked = message.likedBy.includes(uid);
    const nextLiked = hasLiked
      ? message.likedBy.filter((id) => id !== uid)
      : Array.from(new Set([...message.likedBy, uid])).slice(0, 2);
    await updateDoc(doc(db, 'conversations', convId, 'messages', message.id), {
      likedBy: nextLiked,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeNotifications(
  uid: string,
  onData: (notifications: AppNotification[]) => void,
): Unsubscribe {
  const path = 'notifications';
  const q = query(collection(db, path), where('recipientId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as AppNotification);
      list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );
}

export async function markAllNotificationsRead(notifications: AppNotification[]): Promise<void> {
  const unread = notifications.filter((n) => !n.isRead);
  if (unread.length === 0) return;
  try {
    const batch = writeBatch(db);
    unread.slice(0, 30).forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), { isRead: true });
    });
    await batch.commit();
  } catch {
    // Ignore minor notification read update failures
  }
}

export async function fetchUserLikedPostIds(uid: string, postIds: string[]): Promise<Set<string>> {
  const liked = new Set<string>();
  await Promise.all(
    postIds.slice(0, 30).map(async (postId) => {
      try {
        const snap = await getDoc(doc(db, 'posts', postId, 'likes', uid));
        if (snap.exists()) liked.add(postId);
      } catch {
        // Ignore individual check error
      }
    }),
  );
  return liked;
}

export async function fetchFollowersList(userId: string): Promise<string[]> {
  const path = `users/${userId}/followers`;
  try {
    const q = query(collection(db, path), where('targetId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
