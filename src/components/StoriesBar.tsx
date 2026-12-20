import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import type { StoryItem, UserProfile } from '../types/instagram';
import { formatRelativeTime } from '../utils/imageCompress';
import { Avatar, ResilientImage } from './InstagramIcons';

interface StoriesBarProps {
  currentUser: UserProfile;
  stories: StoryItem[];
  onAddStoryClick: () => void;
}

export function StoriesBar({ currentUser, stories, onAddStoryClick }: StoriesBarProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ownStories = stories.filter((s) => s.authorId === currentUser.uid);

  // Group stories by authorId preserving order
  const groupedAuthors: { authorId: string; username: string; avatar: string; items: StoryItem[] }[] = [];
  const map = new Map<string, number>();

  stories.forEach((story) => {
    const idx = map.get(story.authorId);
    if (idx === undefined) {
      map.set(story.authorId, groupedAuthors.length);
      groupedAuthors.push({
        authorId: story.authorId,
        username: story.authorUsername,
        avatar: story.authorAvatar,
        items: [story],
      });
    } else {
      groupedAuthors[idx].items.push(story);
    }
  });

  const flatStories = groupedAuthors.flatMap((g) => g.items);

  return (
    <>
      <div className="relative bg-white dark:bg-black border-b md:border md:rounded-lg border-neutral-200 dark:border-neutral-800 px-3 py-3.5">
        <div
          ref={scrollRef}
          className="flex items-center gap-4 overflow-x-auto no-scrollbar scroll-smooth"
        >
          {/* Current User Story Slot */}
          <div className="flex flex-col items-center gap-1.5 w-[68px] shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (ownStories.length > 0) {
                    const idx = flatStories.findIndex((s) => s.authorId === currentUser.uid);
                    if (idx >= 0) setViewerIndex(idx);
                  } else {
                    onAddStoryClick();
                  }
                }}
                className="cursor-pointer focus-visible:outline-none"
                aria-label="Hikayen"
              >
                <Avatar
                  src={currentUser.avatarUrl}
                  alt={currentUser.username}
                  size="lg"
                  hasStory={ownStories.length > 0}
                />
              </button>
              <button
                type="button"
                onClick={onAddStoryClick}
                aria-label="Hikaye ekle"
                className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#0095f6] text-white border-2 border-white dark:border-black flex items-center justify-center cursor-pointer hover:bg-[#1877f2]"
              >
                <Plus className="w-3 h-3" strokeWidth={3} />
              </button>
            </div>
            <span className="text-[11px] text-neutral-700 dark:text-neutral-300 truncate w-full text-center">
              Hikayen
            </span>
          </div>

          {/* Other Users Stories */}
          {groupedAuthors
            .filter((g) => g.authorId !== currentUser.uid)
            .map((group) => {
              const firstIndex = flatStories.findIndex((s) => s.id === group.items[0].id);
              return (
                <button
                  key={group.authorId}
                  type="button"
                  onClick={() => setViewerIndex(firstIndex)}
                  className="flex flex-col items-center gap-1.5 w-[68px] shrink-0 cursor-pointer group"
                >
                  <Avatar
                    src={group.avatar}
                    alt={group.username}
                    size="lg"
                    hasStory
                    className="group-hover:scale-[1.03] transition-transform"
                  />
                  <span className="text-[11px] text-neutral-800 dark:text-neutral-200 truncate w-full text-center">
                    {group.username}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {viewerIndex !== null && flatStories[viewerIndex] && (
        <StoryViewerModal
          stories={flatStories}
          currentIndex={viewerIndex}
          onChangeIndex={setViewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  );
}

function StoryViewerModal({
  stories,
  currentIndex,
  onChangeIndex,
  onClose,
}: {
  stories: StoryItem[];
  currentIndex: number;
  onChangeIndex: (idx: number | null) => void;
  onClose: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const story = stories[currentIndex];

  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex + 1 < stories.length) {
            onChangeIndex(currentIndex + 1);
          } else {
            onClose();
          }
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [paused, currentIndex, stories.length, onChangeIndex, onClose]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        if (currentIndex + 1 < stories.length) onChangeIndex(currentIndex + 1);
        else onClose();
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onChangeIndex(currentIndex - 1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentIndex, stories.length, onChangeIndex, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-950/95 flex items-center justify-center p-0 md:p-6"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Kapat"
        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      <div
        className="relative w-full h-full md:h-[88vh] md:max-w-[420px] md:rounded-2xl overflow-hidden bg-black flex flex-col justify-between select-none"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={() => setPaused(true)}
        onMouseUp={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div className="absolute inset-0">
          <ResilientImage src={story.imageUrl} alt={story.caption || story.authorUsername} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70 pointer-events-none" />
        </div>

        {/* Top Progress & Author */}
        <div className="relative z-10 p-3 space-y-3">
          <div className="flex gap-1">
            {stories.map((s, idx) => (
              <div key={s.id} className="h-0.5 flex-1 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{
                    width:
                      idx < currentIndex
                        ? '100%'
                        : idx === currentIndex
                          ? `${progress}%`
                          : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <Avatar src={story.authorAvatar} alt={story.authorUsername} size="sm" />
              <span className="text-sm font-semibold">{story.authorUsername}</span>
              <span className="text-xs text-white/75">{formatRelativeTime(story.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Left / Right Tap Areas */}
        <div className="relative z-10 flex-1 flex">
          <button
            type="button"
            aria-label="Önceki hikaye"
            onClick={() => currentIndex > 0 && onChangeIndex(currentIndex - 1)}
            className="w-1/3 h-full flex items-center justify-start pl-2 text-white/0 hover:text-white/80 transition-colors cursor-pointer"
          >
            {currentIndex > 0 && <ChevronLeft className="w-7 h-7 drop-shadow" />}
          </button>
          <div className="w-1/3 h-full" />
          <button
            type="button"
            aria-label="Sonraki hikaye"
            onClick={() =>
              currentIndex + 1 < stories.length ? onChangeIndex(currentIndex + 1) : onClose()
            }
            className="w-1/3 h-full flex items-center justify-end pr-2 text-white/0 hover:text-white/80 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-7 h-7 drop-shadow" />
          </button>
        </div>

        {/* Bottom Caption */}
        {story.caption && (
          <div className="relative z-10 p-4 text-center">
            <p className="text-sm text-white font-medium drop-shadow">{story.caption}</p>
          </div>
        )}
      </div>
    </div>
  );
}
