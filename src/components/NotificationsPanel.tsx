import { useEffect } from 'react';
import { Heart, X } from 'lucide-react';
import { markAllNotificationsRead } from '../services/instagramService';
import type { AppNotification } from '../types/instagram';
import { formatRelativeTime } from '../utils/imageCompress';
import { Avatar, ResilientImage } from './InstagramIcons';

interface NotificationsPanelProps {
  notifications: AppNotification[];
  onClose: () => void;
  onOpenProfile: (userId: string, username: string) => void;
}

export function NotificationsPanel({
  notifications,
  onClose,
  onOpenProfile,
}: NotificationsPanelProps) {
  useEffect(() => {
    markAllNotificationsRead(notifications);
  }, [notifications]);

  return (
    <div
      className="fixed inset-0 md:left-[72px] z-30 bg-black/30 md:bg-transparent flex"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:w-[396px] h-full bg-white dark:bg-black border-r border-neutral-200 dark:border-neutral-800 shadow-xl flex flex-col"
      >
        <div className="px-5 py-5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
            Bildirimler
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-900">
          {notifications.length === 0 ? (
            <div className="px-6 py-16 flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full border-2 border-neutral-900 dark:border-white flex items-center justify-center">
                <Heart className="w-8 h-8 text-neutral-900 dark:text-white" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                Gönderilerindeki Hareketler
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-[240px]">
                Birisi fotoğrafını beğendiğinde, yorum yaptığında veya seni takip ettiğinde burada göreceksin.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    onOpenProfile(n.actorId, n.actorUsername);
                    onClose();
                  }}
                  className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                >
                  <Avatar src={n.actorAvatar} alt={n.actorUsername} size="md" />
                  <p className="text-sm text-neutral-900 dark:text-neutral-100 leading-snug">
                    <span className="font-semibold mr-1">{n.actorUsername}</span>
                    {n.text}{' '}
                    <span className="text-xs text-neutral-400">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </p>
                </button>

                {n.postImageUrl && (
                  <div className="w-11 h-11 rounded overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-800">
                    <ResilientImage src={n.postImageUrl} alt="Gönderi" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
