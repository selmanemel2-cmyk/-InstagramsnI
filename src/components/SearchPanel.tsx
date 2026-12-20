import { useState } from 'react';
import { Search, X } from 'lucide-react';
import type { UserProfile } from '../types/instagram';
import { formatPresenceText, isUserActuallyOnline } from '../utils/imageCompress';
import { Avatar } from './InstagramIcons';

interface SearchPanelProps {
  users: UserProfile[];
  currentUser: UserProfile;
  followingIds: string[];
  onClose: () => void;
  onOpenProfile: (userId: string, username: string) => void;
  onToggleFollow: (user: UserProfile) => void;
  onSendMessage: (userId: string) => void;
}

export function SearchPanel({
  users,
  currentUser,
  followingIds,
  onClose,
  onOpenProfile,
  onToggleFollow,
  onSendMessage,
}: SearchPanelProps) {
  const [queryText, setQueryText] = useState('');

  const others = users.filter((u) => u.uid !== currentUser.uid);
  const trimmed = queryText.trim().toLowerCase();
  const filtered = trimmed
    ? others.filter(
        (u) =>
          u.username.toLowerCase().includes(trimmed) ||
          u.displayName.toLowerCase().includes(trimmed),
      )
    : others;

  return (
    <div
      className="fixed inset-0 md:left-[72px] z-30 bg-black/30 md:bg-transparent flex"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:w-[396px] h-full bg-white dark:bg-black border-r border-neutral-200 dark:border-neutral-800 shadow-xl flex flex-col"
      >
        <div className="px-5 pt-6 pb-4 border-b border-neutral-200 dark:border-neutral-800 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">Ara</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Ara"
              autoFocus
              className="w-full pl-10 pr-8 py-2 rounded-lg bg-neutral-100 dark:bg-[#262626] text-sm text-neutral-950 dark:text-white placeholder:text-neutral-500 focus:outline-none"
            />
            {queryText && (
              <button
                type="button"
                onClick={() => setQueryText('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                aria-label="Temizle"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <p className="px-5 py-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            {trimmed ? 'Arama Sonuçları' : 'Kayıtlı Kullanıcılar'}
          </p>

          {filtered.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-neutral-500">
              Sonuç bulunamadı.
            </p>
          ) : (
            filtered.map((user) => {
              const online = isUserActuallyOnline(user);
              const isFollowing = followingIds.includes(user.uid);
              return (
                <div
                  key={user.uid}
                  className="px-5 py-2.5 flex items-center justify-between gap-2 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onOpenProfile(user.uid, user.username);
                      onClose();
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <Avatar
                      src={user.avatarUrl}
                      alt={user.username}
                      size="md"
                      isOnline={online}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                        {user.username}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">
                        {user.displayName} · {online ? 'Aktif' : formatPresenceText(user)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onSendMessage(user.uid);
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-white cursor-pointer hover:bg-neutral-200 dark:hover:bg-neutral-700"
                    >
                      Mesaj
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFollow(user)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        isFollowing
                          ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                          : 'bg-[#0095f6] text-white'
                      }`}
                    >
                      {isFollowing ? 'Takiptesin' : 'Takip Et'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
