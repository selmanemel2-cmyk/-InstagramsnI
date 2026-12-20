import { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  Music2,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CURATED_REELS } from '../data/curatedFeed';
import { Avatar, ResilientImage } from './InstagramIcons';

export function ReelsView() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [muted, setMuted] = useState(true);

  const reel = CURATED_REELS[activeIndex];
  const isLiked = likedIds.has(reel.id);
  const isSaved = savedIds.has(reel.id);

  function toggleLike() {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(reel.id)) next.delete(reel.id);
      else next.add(reel.id);
      return next;
    });
  }

  function toggleSave() {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(reel.id)) next.delete(reel.id);
      else next.add(reel.id);
      return next;
    });
  }

  return (
    <div className="min-h-[calc(100vh-48px)] md:min-h-screen flex items-center justify-center py-4 md:py-6 px-3">
      <div className="relative flex items-center gap-4">
        {/* Reel Vertical Card */}
        <div className="relative w-[340px] sm:w-[380px] h-[75vh] max-h-[680px] rounded-2xl overflow-hidden bg-black shadow-2xl border border-neutral-800 flex flex-col justify-between">
          <div className="absolute inset-0">
            <ResilientImage src={reel.imageUrl} alt={reel.caption} />
            <div className={`absolute inset-0 bg-gradient-to-b ${reel.accentGradient}`} />
          </div>

          {/* Top Bar */}
          <div className="relative z-10 p-4 flex items-center justify-between text-white">
            <span className="text-base font-bold">Reels</span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Sesi aç' : 'Sessize al'}
              className="w-9 h-9 rounded-full bg-black/45 flex items-center justify-center cursor-pointer hover:bg-black/65"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Bottom Author & Right Actions */}
          <div className="relative z-10 p-4 flex items-end justify-between gap-3 text-white">
            <div className="space-y-2.5 min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <Avatar src={reel.authorAvatar} alt={reel.authorUsername} size="sm" />
                <span className="text-sm font-semibold">{reel.authorUsername}</span>
              </div>
              <p className="text-sm leading-snug line-clamp-2">{reel.caption}</p>
              <div className="flex items-center gap-2 text-xs text-white/85">
                <Music2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{reel.audioTitle}</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 shrink-0 pb-1">
              <button
                type="button"
                onClick={toggleLike}
                className="flex flex-col items-center gap-1 cursor-pointer"
              >
                <Heart
                  className={`w-7 h-7 ${isLiked ? 'text-[#ff3040]' : 'text-white'}`}
                  fill={isLiked ? '#ff3040' : 'none'}
                />
                <span className="text-xs font-medium tabular-nums">
                  {reel.likesCount + (isLiked ? 1 : 0)}
                </span>
              </button>

              <div className="flex flex-col items-center gap-1">
                <MessageCircle className="w-7 h-7" />
                <span className="text-xs font-medium tabular-nums">{reel.commentsCount}</span>
              </div>

              <Send className="w-6 h-6" />

              <button type="button" onClick={toggleSave} className="cursor-pointer">
                <Bookmark className="w-6 h-6" fill={isSaved ? 'white' : 'none'} />
              </button>
            </div>
          </div>
        </div>

        {/* Up / Down Reel Navigation */}
        <div className="hidden sm:flex flex-col gap-2">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            aria-label="Önceki Reel"
            className="w-11 h-11 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white flex items-center justify-center disabled:opacity-30 cursor-pointer hover:bg-neutral-200 dark:hover:bg-neutral-700"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            disabled={activeIndex === CURATED_REELS.length - 1}
            onClick={() => setActiveIndex((i) => Math.min(CURATED_REELS.length - 1, i + 1))}
            aria-label="Sonraki Reel"
            className="w-11 h-11 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white flex items-center justify-center disabled:opacity-30 cursor-pointer hover:bg-neutral-200 dark:hover:bg-neutral-700"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
