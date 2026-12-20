import { useState } from 'react';
import { Heart, MessageCircle, Search } from 'lucide-react';
import type { PostItem, UserProfile } from '../types/instagram';
import { getFilterCss, isUserActuallyOnline } from '../utils/imageCompress';
import { Avatar, ResilientImage } from './InstagramIcons';

interface ExploreViewProps {
  posts: PostItem[];
  users: UserProfile[];
  currentUser: UserProfile;
  followingIds: string[];
  onSelectPost: (post: PostItem) => void;
  onOpenProfile: (userId: string, username: string) => void;
  onToggleFollow: (user: UserProfile) => void;
}

export function ExploreView({
  posts,
  users,
  currentUser,
  followingIds,
  onSelectPost,
  onOpenProfile,
  onToggleFollow,
}: ExploreViewProps) {
  const [queryText, setQueryText] = useState('');

  const trimmed = queryText.trim().toLowerCase();
  const matchingUsers = trimmed
    ? users.filter(
        (u) =>
          u.uid !== currentUser.uid &&
          (u.username.toLowerCase().includes(trimmed) ||
            u.displayName.toLowerCase().includes(trimmed)),
      )
    : [];

  return (
    <div className="max-w-[975px] mx-auto px-0 md:px-5 py-3 md:py-6 space-y-5">
      {/* Search bar */}
      <div className="px-3 md:px-0">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Kullanıcı adı veya gönderi ara"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-neutral-100 dark:bg-[#262626] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600"
          />
        </div>
      </div>

      {/* Matching users if searching */}
      {trimmed && (
        <div className="px-3 md:px-0 space-y-2">
          <h3 className="text-xs font-semibold text-neutral-500">Hesaplar</h3>
          {matchingUsers.length === 0 ? (
            <p className="text-sm text-neutral-500 py-3">Eşleşen hesap bulunamadı.</p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-black">
              {matchingUsers.map((u) => {
                const isFollowing = followingIds.includes(u.uid);
                return (
                  <div
                    key={u.uid}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProfile(u.uid, u.username)}
                      className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
                    >
                      <Avatar
                        src={u.avatarUrl}
                        alt={u.username}
                        size="md"
                        isOnline={isUserActuallyOnline(u)}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                          {u.username}
                        </p>
                        <p className="text-xs text-neutral-500 truncate">{u.displayName}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFollow(u)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        isFollowing
                          ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                          : 'bg-[#0095f6] text-white'
                      }`}
                    >
                      {isFollowing ? 'Takiptesin' : 'Takip Et'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3-Column Instagram Explore Grid */}
      <div className="grid grid-cols-3 gap-1">
        {posts.map((post) => (
          <button
            key={post.id}
            type="button"
            onClick={() => onSelectPost(post)}
            className="relative aspect-square bg-neutral-100 dark:bg-neutral-900 overflow-hidden group cursor-pointer"
          >
            <ResilientImage
              src={post.imageUrl}
              alt={post.caption || post.authorUsername}
              style={{ filter: getFilterCss(post.filterName) }}
              className="group-hover:scale-[1.02] transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-5 text-white font-semibold text-sm">
              <span className="flex items-center gap-1.5 tabular-nums">
                <Heart className="w-5 h-5" fill="white" />
                {post.likesCount}
              </span>
              <span className="flex items-center gap-1.5 tabular-nums">
                <MessageCircle className="w-5 h-5" fill="white" />
                {post.commentsCount}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
