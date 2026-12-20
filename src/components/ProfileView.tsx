import { useRef, useState } from 'react';
import {
  Bookmark,
  Camera,
  Grid3X3,
  Heart,
  Link as LinkIcon,
  MessageCircle,
  X,
} from 'lucide-react';
import { updateUserProfile } from '../services/instagramService';
import type { PostItem, UserProfile } from '../types/instagram';
import {
  compressImageFile,
  formatPresenceText,
  getFilterCss,
  isUserActuallyOnline,
} from '../utils/imageCompress';
import { Avatar, ResilientImage } from './InstagramIcons';

interface ProfileViewProps {
  profileUser: UserProfile;
  currentUser: UserProfile;
  userPosts: PostItem[];
  savedPosts: PostItem[];
  isFollowing: boolean;
  onToggleFollow: (user: UserProfile) => void;
  onSendMessage: (userId: string) => void;
  onSelectPost: (post: PostItem) => void;
  onOpenCreate: () => void;
}

export function ProfileView({
  profileUser,
  currentUser,
  userPosts,
  savedPosts,
  isFollowing,
  onToggleFollow,
  onSendMessage,
  onSelectPost,
  onOpenCreate,
}: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts');
  const [editOpen, setEditOpen] = useState(false);

  const isOwnProfile = profileUser.uid === currentUser.uid;
  const displayedPosts = activeTab === 'posts' ? userPosts : savedPosts;
  const online = isUserActuallyOnline(profileUser);

  return (
    <div className="max-w-[935px] mx-auto px-4 md:px-6 py-6 md:py-9 space-y-8">
      {/* Profile Header */}
      <header className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-16 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-6 md:justify-center md:w-[240px] shrink-0">
          <Avatar
            src={profileUser.avatarUrl}
            alt={profileUser.username}
            size="2xl"
            isOnline={!isOwnProfile && online}
          />
          {/* Mobile Username & Actions */}
          <div className="md:hidden space-y-2.5 min-w-0">
            <h1 className="text-xl font-semibold text-neutral-950 dark:text-white truncate">
              {profileUser.username}
            </h1>
            <div className="flex flex-wrap gap-2">
              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="px-4 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-950 dark:text-white cursor-pointer"
                >
                  Profili düzenle
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(profileUser)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      isFollowing
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-950 dark:text-white'
                        : 'bg-[#0095f6] text-white'
                    }`}
                  >
                    {isFollowing ? 'Takiptesin' : 'Takip Et'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendMessage(profileUser.uid)}
                    className="px-4 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-950 dark:text-white cursor-pointer"
                  >
                    Mesaj Gönder
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Details */}
        <div className="flex-1 space-y-4 min-w-0 w-full">
          <div className="hidden md:flex items-center gap-4 flex-wrap">
            <h1 className="text-xl font-semibold text-neutral-950 dark:text-white">
              {profileUser.username}
            </h1>

            {isOwnProfile ? (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-sm font-semibold text-neutral-950 dark:text-white transition-colors cursor-pointer"
              >
                Profili düzenle
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFollow(profileUser)}
                  className={`px-5 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    isFollowing
                      ? 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-950 dark:text-white'
                      : 'bg-[#0095f6] hover:bg-[#1877f2] text-white'
                  }`}
                >
                  {isFollowing ? 'Takiptesin' : 'Takip Et'}
                </button>
                <button
                  type="button"
                  onClick={() => onSendMessage(profileUser.uid)}
                  className="px-4 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-sm font-semibold text-neutral-950 dark:text-white transition-colors cursor-pointer"
                >
                  Mesaj Gönder
                </button>
              </div>
            )}

            {!isOwnProfile && !profileUser.isCurated && (
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {formatPresenceText(profileUser)}
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-around md:justify-start md:gap-10 py-2 md:py-0 border-y md:border-y-0 border-neutral-100 dark:border-neutral-800 text-sm">
            <div className="flex flex-col md:flex-row items-center md:gap-1.5">
              <span className="font-semibold text-neutral-950 dark:text-white tabular-nums">
                {userPosts.length}
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">gönderi</span>
            </div>
            <div className="flex flex-col md:flex-row items-center md:gap-1.5">
              <span className="font-semibold text-neutral-950 dark:text-white tabular-nums">
                {profileUser.followersCount}
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">takipçi</span>
            </div>
            <div className="flex flex-col md:flex-row items-center md:gap-1.5">
              <span className="font-semibold text-neutral-950 dark:text-white tabular-nums">
                {profileUser.followingCount}
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">takip</span>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-neutral-950 dark:text-white">
              {profileUser.displayName}
            </p>
            {profileUser.bio && (
              <p className="text-neutral-800 dark:text-neutral-200 whitespace-pre-line">
                {profileUser.bio}
              </p>
            )}
            {profileUser.website && (
              <a
                href={
                  profileUser.website.startsWith('http')
                    ? profileUser.website
                    : `https://${profileUser.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#00376b] dark:text-[#e0f1ff] font-semibold hover:underline"
              >
                <LinkIcon className="w-3.5 h-3.5" />
                {profileUser.website}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex items-center justify-center gap-12 -mt-8">
        <button
          type="button"
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-2 py-3.5 border-t-2 text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors ${
            activeTab === 'posts'
              ? 'border-neutral-950 dark:border-white text-neutral-950 dark:text-white'
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
          }`}
        >
          <Grid3X3 className="w-4 h-4" />
          Gönderiler
        </button>

        {isOwnProfile && (
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 py-3.5 border-t-2 text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors ${
              activeTab === 'saved'
                ? 'border-neutral-950 dark:border-white text-neutral-950 dark:text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            Kaydedilenler
          </button>
        )}
      </div>

      {/* Photo Grid */}
      {displayedPosts.length === 0 ? (
        <div className="py-16 flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-full border-2 border-neutral-900 dark:border-white flex items-center justify-center">
            <Camera className="w-8 h-8 text-neutral-900 dark:text-white" strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
            {activeTab === 'saved' ? 'Henüz kaydedilen gönderi yok' : 'Henüz gönderi yok'}
          </h2>
          <p className="text-sm text-neutral-500 max-w-xs">
            {activeTab === 'saved'
              ? 'Daha sonra tekrar görmek istediğin fotoğraf ve gönderileri kaydet.'
              : isOwnProfile
                ? 'Fotoğraf paylaştığında burada profilinde görünecektir.'
                : 'Bu kullanıcı henüz bir fotoğraf paylaşmadı.'}
          </p>
          {isOwnProfile && activeTab === 'posts' && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] cursor-pointer"
            >
              İlk fotoğrafını paylaş
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {displayedPosts.map((post) => (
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
      )}

      {editOpen && (
        <EditProfileModal
          user={currentUser}
          onClose={() => setEditOpen(false)}
        />
      )}
    </div>
  );
}

function EditProfileModal({
  user,
  onClose,
}: {
  user: UserProfile;
  onClose: () => void;
}) {
  const [username, setUsername] = useState(user.username);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio);
  const [website, setWebsite] = useState(user.website);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleAvatarChange(file: File | undefined) {
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageFile(file, 480, 220000);
      setAvatarUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profil fotoğrafı yüklenemedi.');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateUserProfile(user.uid, {
        username,
        displayName,
        bio,
        website,
        avatarUrl,
      });
      onClose();
    } catch {
      setError('Profil güncellenemedi. Kullanıcı adının en az 3 karakter olduğundan emin ol.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#262626] w-full max-w-[460px] rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden shadow-2xl"
      >
        <div className="h-12 px-4 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
          <div className="w-6" />
          <h2 className="text-sm font-bold text-neutral-950 dark:text-white">
            Profili düzenle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="flex items-center justify-between bg-neutral-100 dark:bg-neutral-800 rounded-xl p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar src={avatarUrl} alt={username} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-neutral-950 dark:text-white truncate">
                  {username}
                </p>
                <p className="text-xs text-neutral-500 truncate">{displayName}</p>
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAvatarChange(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-1.5 rounded-lg bg-[#0095f6] hover:bg-[#1877f2] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              Fotoğrafı değiştir
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
              Ad Soyad
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              required
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm text-neutral-950 dark:text-white focus:outline-none focus:border-[#0095f6]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
              Kullanıcı Adı
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
              required
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm text-neutral-950 dark:text-white focus:outline-none focus:border-[#0095f6]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
              Biyografi
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              rows={3}
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm text-neutral-950 dark:text-white focus:outline-none focus:border-[#0095f6] resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
              İnternet Sitesi
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              maxLength={100}
              placeholder="ornek.com"
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm text-neutral-950 dark:text-white focus:outline-none focus:border-[#0095f6]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#ed4956] font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#0095f6] hover:bg-[#1877f2] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
