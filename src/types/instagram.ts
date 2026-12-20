import type { Timestamp } from 'firebase/firestore';

export type NavTab =
  | 'home'
  | 'search'
  | 'explore'
  | 'reels'
  | 'messages'
  | 'notifications'
  | 'create'
  | 'profile';

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  bio: string;
  website: string;
  avatarUrl: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isOnline: boolean;
  isPublic: boolean;
  lastActiveAt: Timestamp | Date | number | null;
  createdAt?: Timestamp | Date | number | null;
  updatedAt?: Timestamp | Date | number | null;
  isCurated?: boolean;
}

export interface PostItem {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  imageUrl: string;
  caption: string;
  location: string;
  filterName: string;
  likesCount: number;
  commentsCount: number;
  isPublic: boolean;
  createdAt: Timestamp | Date | number | null;
  updatedAt?: Timestamp | Date | number | null;
  isCurated?: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  text: string;
  createdAt: Timestamp | Date | number | null;
}

export interface StoryItem {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  imageUrl: string;
  caption: string;
  isPublic: boolean;
  createdAt: Timestamp | Date | number | null;
  isCurated?: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessageText: string;
  lastMessageType: 'text' | 'image' | 'heart' | 'none';
  lastMessageSenderId: string;
  lastMessageAt: Timestamp | Date | number | null;
  seenBy: string[];
  createdAt: Timestamp | Date | number | null;
  updatedAt: Timestamp | Date | number | null;
}

export interface DirectMessage {
  id: string;
  convId: string;
  senderId: string;
  type: 'text' | 'image' | 'heart';
  text: string;
  imageUrl: string;
  likedBy: string[];
  createdAt: Timestamp | Date | number | null;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorUsername: string;
  actorAvatar: string;
  type: 'like' | 'comment' | 'follow';
  postId: string;
  postImageUrl: string;
  text: string;
  isRead: boolean;
  createdAt: Timestamp | Date | number | null;
}

export interface ReelItem {
  id: string;
  authorUsername: string;
  authorAvatar: string;
  imageUrl: string;
  caption: string;
  audioTitle: string;
  likesCount: number;
  commentsCount: number;
  accentGradient: string;
}
