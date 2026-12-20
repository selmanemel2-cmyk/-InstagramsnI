import { useState } from 'react';
import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2,
} from 'lucide-react';
import type { PostItem, UserProfile } from '../types/instagram';
import { formatRelativeTime, getFilterCss } from '../utils/imageCompress';
import { Avatar, ResilientImage } from './InstagramIcons';

interface PostCardProps {
  post: PostItem;
  currentUser: UserProfile;
  authorOnline?: boolean;
  isLiked: boolean;
  isSaved: boolean;
  isFollowingAuthor: boolean;
  onToggleLike: (post: PostItem) => void;
  onToggleSave: (post: PostItem) => void;
  onOpenComments: (post: PostItem) => void;
  onAddInlineComment: (post: PostItem, text: string) => Promise<void>;
  onOpenProfile: (userId: string, username: string) => void;
  onToggleFollowAuthor?: (authorId: string) => void;
  onDeletePost?: (post: PostItem) => void;
  onShareToDM?: (post: PostItem) => void;
}

export function PostCard({
  post,
  currentUser,
  authorOnline = false,
  isLiked,
  isSaved,
  isFollowingAuthor,
  onToggleLike,
  onToggleSave,
  onOpenComments,
  onAddInlineComment,
  onOpenProfile,
  onToggleFollowAuthor,
  onDeletePost,
  onShareToDM,
}: PostCardProps) {
  const [heartAnim, setHeartAnim] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedCaption, setExpandedCaption] = useState(false);

  const isOwnPost = post.authorId === currentUser.uid;

  function handleDoubleTap() {
    setHeartAnim(true);
    window.setTimeout(() => setHeartAnim(false), 900);
    if (!isLiked) {
      onToggleLike(post);
    }
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      await onAddInlineComment(post, commentText);
      setCommentText('');
    } finally {
      setSubmittingComment(false);
    }
  }

  return (
    <article className="bg-white dark:bg-black border-b border-neutral-200 dark:border-neutral-800 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-3 md:px-0 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onOpenProfile(post.authorId, post.authorUsername)}
            className="cursor-pointer shrink-0"
          >
            <Avatar
              src={post.authorAvatar}
              alt={post.authorUsername}
              size="sm"
              hasStory
              isOnline={authorOnline}
            />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm">
              <button
                type="button"
                onClick={() => onOpenProfile(post.authorId, post.authorUsername)}
                className="font-semibold text-neutral-950 dark:text-neutral-100 hover:opacity-70 truncate cursor-pointer"
              >
                {post.authorUsername}
              </button>
              <span className="text-neutral-400" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                {formatRelativeTime(post.createdAt)}
              </span>
              {!isOwnPost && !post.isCurated && !isFollowingAuthor && onToggleFollowAuthor && (
                <>
                  <span className="text-neutral-400" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFollowAuthor(post.authorId)}
                    className="text-xs font-semibold text-[#0095f6] hover:text-[#1877f2] cursor-pointer whitespace-nowrap"
                  >
                    Takip Et
                  </button>
                </>
              )}
            </div>
            {post.location && (
              <p className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
                {post.location}
              </p>
            )}
          </div>
        </div>

        {/* Options menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            aria-label="Gönderi seçenekleri"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:opacity-60 cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-10 w-48 bg-white dark:bg-[#262626] rounded-xl shadow-lg border border-neutral-200 dark:border-neutral-800 py-1 z-20 text-sm">
              {isOwnPost && !post.isCurated && onDeletePost && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeletePost(post);
                  }}
                  className="w-full px-4 py-2.5 text-left text-[#ed4956] font-semibold flex items-center gap-2 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Gönderiyi Sil
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfile(post.authorId, post.authorUsername);
                }}
                className="w-full px-4 py-2.5 text-left text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 cursor-pointer"
              >
                Hesaba git
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="w-full px-4 py-2.5 text-left text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 cursor-pointer"
              >
                İptal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Media Frame */}
      <div
        onDoubleClick={handleDoubleTap}
        className="relative aspect-square w-full bg-neutral-100 dark:bg-neutral-900 md:rounded-[4px] overflow-hidden select-none cursor-pointer border border-neutral-200/70 dark:border-neutral-800"
      >
        <ResilientImage
          src={post.imageUrl}
          alt={post.caption || `${post.authorUsername} paylaşımı`}
          style={{ filter: getFilterCss(post.filterName) }}
        />

        {heartAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart
              className="w-24 h-24 text-white drop-shadow-2xl animate-ig-heart"
              fill="white"
              strokeWidth={0}
            />
          </div>
        )}
      </div>

      {/* Action Buttons Row */}
      <div className="px-3 md:px-0 pt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike(post)}
            aria-label={isLiked ? 'Beğenmekten vazgeç' : 'Beğen'}
            className="hover:opacity-65 active:scale-90 transition-transform cursor-pointer"
          >
            <Heart
              className={`w-6 h-6 ${
                isLiked ? 'text-[#ff3040]' : 'text-neutral-950 dark:text-white'
              }`}
              fill={isLiked ? '#ff3040' : 'none'}
              strokeWidth={1.9}
            />
          </button>
          <button
            type="button"
            onClick={() => onOpenComments(post)}
            aria-label="Yorum yap"
            className="text-neutral-950 dark:text-white hover:opacity-65 active:scale-90 transition-transform cursor-pointer"
          >
            <MessageCircle className="w-6 h-6" strokeWidth={1.9} />
          </button>
          {onShareToDM && (
            <button
              type="button"
              onClick={() => onShareToDM(post)}
              aria-label="Mesaj olarak gönder"
              className="text-neutral-950 dark:text-white hover:opacity-65 active:scale-90 transition-transform cursor-pointer"
            >
              <Send className="w-6 h-6" strokeWidth={1.9} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(post)}
          aria-label={isSaved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
          className="text-neutral-950 dark:text-white hover:opacity-65 active:scale-90 transition-transform cursor-pointer"
        >
          <Bookmark
            className="w-6 h-6"
            fill={isSaved ? 'currentColor' : 'none'}
            strokeWidth={1.9}
          />
        </button>
      </div>

      {/* Likes & Caption */}
      <div className="px-3 md:px-0 pt-2 space-y-1.5 text-sm">
        <p className="font-semibold text-neutral-950 dark:text-white tabular-nums">
          {post.likesCount.toLocaleString('tr-TR')} beğenme
        </p>

        {post.caption && (
          <p className="text-neutral-900 dark:text-neutral-100 leading-snug">
            <button
              type="button"
              onClick={() => onOpenProfile(post.authorId, post.authorUsername)}
              className="font-semibold mr-1.5 hover:opacity-70 cursor-pointer"
            >
              {post.authorUsername}
            </button>
            <span className={!expandedCaption && post.caption.length > 130 ? 'line-clamp-2' : ''}>
              {post.caption}
            </span>
            {!expandedCaption && post.caption.length > 130 && (
              <button
                type="button"
                onClick={() => setExpandedCaption(true)}
                className="text-neutral-500 ml-1 cursor-pointer"
              >
                devamı
              </button>
            )}
          </p>
        )}

        {post.commentsCount > 0 && (
          <button
            type="button"
            onClick={() => onOpenComments(post)}
            className="block text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer tabular-nums"
          >
            {post.commentsCount} yorumun tümünü gör
          </button>
        )}

        {/* Inline Quick Comment Input */}
        <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Yorum ekle..."
            maxLength={500}
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none py-1"
          />
          {commentText.trim().length > 0 && (
            <button
              type="submit"
              disabled={submittingComment}
              className="text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] disabled:opacity-50 cursor-pointer"
            >
              Paylaş
            </button>
          )}
        </form>
      </div>
    </article>
  );
}
