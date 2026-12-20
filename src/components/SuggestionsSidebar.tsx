import type { UserProfile } from '../types/instagram';
import { isUserActuallyOnline } from '../utils/imageCompress';
import { Avatar } from './InstagramIcons';

interface SuggestionsSidebarProps {
  currentUser: UserProfile;
  users: UserProfile[];
  followingIds: string[];
  onOpenProfile: (userId: string, username: string) => void;
  onToggleFollow: (user: UserProfile) => void;
  onSeeAll: () => void;
}

export function SuggestionsSidebar({
  currentUser,
  users,
  followingIds,
  onOpenProfile,
  onToggleFollow,
  onSeeAll,
}: SuggestionsSidebarProps) {
  const suggestions = users
    .filter((u) => u.uid !== currentUser.uid)
    .slice(0, 6);

  return (
    <aside className="hidden lg:block w-[319px] shrink-0 pt-2">
      {/* Current User Card */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => onOpenProfile(currentUser.uid, currentUser.username)}
          className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
        >
          <Avatar src={currentUser.avatarUrl} alt={currentUser.username} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
              {currentUser.username}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 truncate">
              {currentUser.displayName}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenProfile(currentUser.uid, currentUser.username)}
          className="text-xs font-semibold text-[#0095f6] hover:text-[#1877f2] shrink-0 cursor-pointer"
        >
          Profil
        </button>
      </div>

      {/* Suggestions Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          Senin için önerilenler
        </span>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:opacity-65 cursor-pointer"
        >
          Tümünü Gör
        </button>
      </div>

      {/* Suggested Accounts */}
      <div className="space-y-3">
        {suggestions.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed py-2">
            Başka kullanıcılar giriş yaptıkça burada önerilecek ve anlık durumlarıyla görünecektir.
          </p>
        ) : (
          suggestions.map((user) => {
            const isFollowing = followingIds.includes(user.uid);
            const online = isUserActuallyOnline(user);
            return (
              <div key={user.uid} className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenProfile(user.uid, user.username)}
                  className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                >
                  <Avatar
                    src={user.avatarUrl}
                    alt={user.username}
                    size="sm"
                    isOnline={online}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                      {user.username}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {online ? 'Şu an aktif' : user.displayName}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFollow(user)}
                  className={`text-xs font-semibold shrink-0 cursor-pointer ${
                    isFollowing
                      ? 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900'
                      : 'text-[#0095f6] hover:text-[#1877f2]'
                  }`}
                >
                  {isFollowing ? 'Takiptesin' : 'Takip Et'}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Quiet Instagram Footer */}
      <footer className="mt-8 text-[11px] text-neutral-400 dark:text-neutral-500 space-y-3">
        <p className="leading-relaxed">
          Hakkında · Yardım · Basın · API · İş Fırsatları · Gizlilik · Koşullar · Konumlar · Dil
        </p>
        <p>© {new Date().getFullYear()} INSTAGRAM</p>
      </footer>
    </aside>
  );
}
