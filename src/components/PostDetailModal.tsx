import { useEffect, useState } from 'react';
import { Bookmark, Heart, MessageCircle, Send, Trash2, X } from 'lucide-react';
import { subscribePostComments } from '../services/instagramService';
import type { PostComment, PostItem, UserProfile } from '../types/instagram';
import { formatRelativeTime, getFilterCss } from '../utils/imageCompress';
import { Avatar, ResilientImage } from './InstagramIcons';

interface PostDetailModalProps {
  post: PostItem;
  currentUser: UserProfile;
  isLiked: boolean;
  isSaved: boolean;
  onClose: () => void;
  onToggleLike: (post: PostItem) => void;
  onToggleSave: (post: PostItem) => void;
  onAddComment: (post: PostItem, text: string) => Promise<void>;
  onOpenProfile: (userId: string, username: string) => void;
  onDeletePost?: (post: PostItem) => void;
  onShareToDM?: (post: PostItem) => void;
}

export function PostDetailModal({
  post,
  currentUser,
  isLiked,
  isSaved,
  onClose,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onOpenProfile,
  onDeletePost,
  onShareToDM,
}: PostDetailModalProps) {
  const [comments, setComments] = useState<PostComment[]>([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (post.isCurated) {
      setComments([
        {
          id: `${post.id}_c1`,
          postId: post.id,
          authorId: 'curated_reader',
          authorUsername: 'deniz.k',
          authorAvatar: '/src/assets/images/ig_street_style_portrait_1797081012562.jpg',
          text: 'Harika bir kadraj ve ışık!',
          createdAt: Date.now() - 1000 * 60 * 35,
        },
      ]);
      return;
    }
    const unsub = subscribePostComments(post.id, setComments);
    return unsub;
  }, [post.id, post.isCurated]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      if (post.isCurated) {
        setComments((prev) => [
          ...prev,
          {
            id: `local_${Date.now()}`,
            postId: post.id,
            authorId: currentUser.uid,
            authorUsername: currentUser.username,
            authorAvatar: currentUser.avatarUrl,
            text: text.trim(),
            createdAt: Date.now(),
          },
        ]);
      } else {
        await onAddComment(post, text);
      }
      setText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 md:p-8"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Kapat"
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-black w-full max-w-[980px] max-h-[90vh] rounded-xl overflow-hidden flex flex-col md:flex-row border border-neutral-200 dark:border-neutral-800 shadow-2xl"
      >
        {/* Left Image */}
        <div className="md:w-[58%] bg-black flex items-center justify-center aspect-square md:aspect-auto md:min-h-[540px]">
          <ResilientImage
            src={post.imageUrl}
            alt={post.caption || post.authorUsername}
            style={{ filter: getFilterCss(post.filterName) }}
          />
        </div>

        {/* Right Details & Comments */}
        <div className="md:w-[42%] flex flex-col max-h-[50vh] md:max-h-[90vh] bg-white dark:bg-black">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfile(post.authorId, post.authorUsername);
              }}
              className="flex items-center gap-3 min-w-0 cursor-pointer"
            >
              <Avatar src={post.authorAvatar} alt={post.authorUsername} size="sm" hasStory />
              <div className="text-left min-w-0">
                <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                  {post.authorUsername}
                </p>
                {post.location && (
                  <p className="text-xs text-neutral-500 truncate">{post.location}</p>
                )}
              </div>
            </button>

            {post.authorId === currentUser.uid && !post.isCurated && onDeletePost && (
              <button
                type="button"
                onClick={() => {
                  onDeletePost(post);
                  onClose();
                }}
                aria-label="Gönderiyi Sil"
                className="p-2 text-neutral-500 hover:text-[#ed4956] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {post.caption && (
              <div className="flex items-start gap-3">
                <Avatar src={post.authorAvatar} alt={post.authorUsername} size="sm" />
                <div className="text-sm space-y-1">
                  <p className="text-neutral-900 dark:text-neutral-100 leading-snug">
                    <span className="font-semibold mr-1.5">{post.authorUsername}</span>
                    {post.caption}
                  </p>
                  <p className="text-xs text-neutral-400">{formatRelativeTime(post.createdAt)}</p>
                </div>
              </div>
            )}

            {comments.length === 0 ? (
              <div className="py-10 text-center space-y-1">
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Henüz yorum yok.
                </p>
                <p className="text-xs text-neutral-500">Sohbeti başlat.</p>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProfile(comment.authorId, comment.authorUsername);
                    }}
                    className="shrink-0 cursor-pointer"
                  >
                    <Avatar src={comment.authorAvatar} alt={comment.authorUsername} size="sm" />
                  </button>
                  <div className="text-sm space-y-1 min-w-0">
                    <p className="text-neutral-900 dark:text-neutral-100 leading-snug break-words">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProfile(comment.authorId, comment.authorUsername);
                        }}
                        className="font-semibold mr-1.5 hover:opacity-70 cursor-pointer"
                      >
                        {comment.authorUsername}
                      </button>
                      {comment.text}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {formatRelativeTime(comment.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Actions & Composer */}
          <div className="border-t border-neutral-200 dark:border-neutral-800 px-4 pt-3 pb-2 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onToggleLike(post)}
                  aria-label="Beğen"
                  className="cursor-pointer hover:opacity-65"
                >
                  <Heart
                    className={`w-6 h-6 ${isLiked ? 'text-[#ff3040]' : 'text-neutral-950 dark:text-white'}`}
                    fill={isLiked ? '#ff3040' : 'none'}
                  />
                </button>
                <button
                  type="button"
                  aria-label="Yorum"
                  className="text-neutral-950 dark:text-white cursor-pointer"
                >
                  <MessageCircle className="w-6 h-6" />
                </button>
                {onShareToDM && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onShareToDM(post);
                    }}
                    aria-label="Mesajla gönder"
                    className="text-neutral-950 dark:text-white cursor-pointer hover:opacity-65"
                  >
                    <Send className="w-6 h-6" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onToggleSave(post)}
                aria-label="Kaydet"
                className="text-neutral-950 dark:text-white cursor-pointer hover:opacity-65"
              >
                <Bookmark className="w-6 h-6" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="text-sm font-semibold text-neutral-950 dark:text-white tabular-nums">
              {post.likesCount.toLocaleString('tr-TR')} beğenme
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-neutral-100 dark:border-neutral-800 pt-2.5"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Yorum ekle..."
                maxLength={500}
                className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none py-1"
              />
              <button
                type="submit"
                disabled={!text.trim() || submitting}
                className="text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] disabled:opacity-40 cursor-pointer"
              >
                Paylaş
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
