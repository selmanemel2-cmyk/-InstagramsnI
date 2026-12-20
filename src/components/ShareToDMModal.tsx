import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { getOrCreateConversation, sendDirectMessage } from '../services/instagramService';
import type { PostItem, UserProfile } from '../types/instagram';
import { isUserActuallyOnline } from '../utils/imageCompress';
import { Avatar } from './InstagramIcons';

interface ShareToDMModalProps {
  post: PostItem;
  currentUser: UserProfile;
  users: UserProfile[];
  onClose: () => void;
  onSentToUser: (userId: string) => void;
}

export function ShareToDMModal({
  post,
  currentUser,
  users,
  onClose,
  onSentToUser,
}: ShareToDMModalProps) {
  const [sendingUid, setSendingUid] = useState<string | null>(null);
  const [sentUids, setSentUids] = useState<Set<string>>(new Set());

  const targets = users.filter((u) => u.uid !== currentUser.uid);

  async function handleSendTo(targetUid: string) {
    if (sendingUid || sentUids.has(targetUid)) return;
    setSendingUid(targetUid);
    try {
      const convId = await getOrCreateConversation(currentUser.uid, targetUid);
      await sendDirectMessage(convId, currentUser.uid, {
        type: 'image',
        imageUrl: post.imageUrl,
        text: `@${post.authorUsername}: ${post.caption}`.slice(0, 300),
      });
      setSentUids((prev) => new Set(prev).add(targetUid));
    } finally {
      setSendingUid(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#262626] w-full max-w-[400px] rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden shadow-2xl"
      >
        <div className="h-12 px-4 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
          <div className="w-6" />
          <h3 className="text-sm font-bold text-neutral-950 dark:text-white">Paylaş</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-700/60">
          {targets.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
              Gönderiyi paylaşabileceğin başka bir kayıtlı kullanıcı henüz yok.
            </div>
          ) : (
            targets.map((u) => {
              const sent = sentUids.has(u.uid);
              const busy = sendingUid === u.uid;
              return (
                <div
                  key={u.uid}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      src={u.avatarUrl}
                      alt={u.username}
                      size="md"
                      isOnline={isUserActuallyOnline(u)}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                        {u.displayName}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">@{u.username}</p>
                    </div>
                  </div>

                  {sent ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSentToUser(u.uid);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-700 text-xs font-semibold text-neutral-900 dark:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-[#1cd14f]" />
                      Sohbete Git
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSendTo(u.uid)}
                      className="px-4 py-1.5 rounded-lg bg-[#0095f6] hover:bg-[#1877f2] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      {busy ? 'Gönderiliyor...' : 'Gönder'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
