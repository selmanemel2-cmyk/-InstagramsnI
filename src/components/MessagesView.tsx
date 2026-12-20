import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Image as ImageIcon,
  Info,
  Search,
  Send,
  SquarePen,
  X,
} from 'lucide-react';
import {
  getOrCreateConversation,
  markConversationSeen,
  sendDirectMessage,
  subscribeMessages,
  toggleMessageLike,
} from '../services/instagramService';
import type { Conversation, DirectMessage, UserProfile } from '../types/instagram';
import {
  compressImageFile,
  formatPresenceText,
  formatRelativeTime,
  isUserActuallyOnline,
} from '../utils/imageCompress';
import { Avatar, MessengerIcon, ResilientImage } from './InstagramIcons';

interface MessagesViewProps {
  currentUser: UserProfile;
  users: UserProfile[];
  conversations: Conversation[];
  initialTargetUserId?: string | null;
  onClearInitialTarget: () => void;
  onBackToHome: () => void;
  onOpenProfile: (userId: string, username: string) => void;
}

export function MessagesView({
  currentUser,
  users,
  conversations,
  initialTargetUserId,
  onClearInitialTarget,
  onBackToHome,
  onOpenProfile,
}: MessagesViewProps) {
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [text, setText] = useState('');
  const [pendingImage, setPendingImage] = useState('');
  const [sending, setSending] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const otherUsers = users.filter((u) => u.uid !== currentUser.uid);
  const userMap = new Map(users.map((u) => [u.uid, u]));

  // Open target conversation if navigated from a profile or Share button
  useEffect(() => {
    if (!initialTargetUserId || initialTargetUserId === currentUser.uid) return;
    let cancelled = false;
    (async () => {
      try {
        const convId = await getOrCreateConversation(currentUser.uid, initialTargetUserId);
        if (!cancelled) {
          setSelectedConvId(convId);
          onClearInitialTarget();
        }
      } catch {
        // Handled by service
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialTargetUserId, currentUser.uid, onClearInitialTarget]);

  const activeConv = conversations.find((c) => c.id === selectedConvId) || null;
  const activeOtherUid =
    activeConv?.participantIds.find((id) => id !== currentUser.uid) || null;
  const activeOtherUser = activeOtherUid ? userMap.get(activeOtherUid) || null : null;

  // Subscribe to messages for selected conversation
  useEffect(() => {
    if (!selectedConvId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeMessages(selectedConvId, setMessages);
    return unsub;
  }, [selectedConvId]);

  // Mark conversation seen when active and messages arrive
  useEffect(() => {
    if (!activeConv) return;
    if (!activeConv.seenBy.includes(currentUser.uid)) {
      markConversationSeen(activeConv.id, currentUser.uid, activeConv.seenBy);
    }
  }, [activeConv, currentUser.uid, messages.length]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedConvId]);

  async function handleStartChatWithUser(otherUid: string) {
    setErrorMsg('');
    try {
      const convId = await getOrCreateConversation(currentUser.uid, otherUid);
      setSelectedConvId(convId);
      setNewChatOpen(false);
    } catch {
      setErrorMsg('Sohbet başlatılamadı.');
    }
  }

  async function handlePickPhoto(file: File | undefined) {
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file, 900, 300000);
      setPendingImage(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Fotoğraf yüklenemedi.');
    }
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (!selectedConvId || sending) return;
    if (!pendingImage && !text.trim()) return;

    setSending(true);
    setErrorMsg('');
    try {
      if (pendingImage) {
        await sendDirectMessage(selectedConvId, currentUser.uid, {
          type: 'image',
          imageUrl: pendingImage,
          text: text.trim(),
        });
        setPendingImage('');
        setText('');
      } else {
        await sendDirectMessage(selectedConvId, currentUser.uid, {
          type: 'text',
          text: text.trim(),
        });
        setText('');
      }
    } catch {
      setErrorMsg('Mesaj gönderilemedi.');
    } finally {
      setSending(false);
    }
  }

  async function handleSendHeart() {
    if (!selectedConvId || sending) return;
    setSending(true);
    try {
      await sendDirectMessage(selectedConvId, currentUser.uid, {
        type: 'heart',
      });
    } finally {
      setSending(false);
    }
  }

  const filteredConversations = conversations.filter((conv) => {
    const otherId = conv.participantIds.find((id) => id !== currentUser.uid);
    const other = otherId ? userMap.get(otherId) : undefined;
    if (!searchFilter.trim()) return true;
    const q = searchFilter.trim().toLowerCase();
    return (
      other?.username.toLowerCase().includes(q) ||
      other?.displayName.toLowerCase().includes(q) ||
      conv.lastMessageText.toLowerCase().includes(q)
    );
  });

  const lastOutgoingMsgId = [...messages]
    .reverse()
    .find((m) => m.senderId === currentUser.uid)?.id;
  const isSeenByOther =
    Boolean(activeOtherUid) &&
    Boolean(activeConv?.seenBy.includes(activeOtherUid as string));

  return (
    <div className="h-[calc(100vh-48px)] md:h-screen flex bg-white dark:bg-black overflow-hidden">
      {/* Left Thread List Pane */}
      <section
        className={`${
          selectedConvId ? 'hidden md:flex' : 'flex'
        } w-full md:w-[340px] lg:w-[390px] shrink-0 flex-col border-r border-neutral-200 dark:border-neutral-800`}
      >
        {/* Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToHome}
              className="md:hidden p-1.5 -ml-1.5 text-neutral-900 dark:text-white cursor-pointer"
              aria-label="Ana Sayfaya Dön"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-neutral-950 dark:text-white truncate">
              {currentUser.username}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            aria-label="Yeni mesaj"
            className="p-2 text-neutral-900 dark:text-white hover:opacity-65 cursor-pointer"
          >
            <SquarePen className="w-6 h-6" strokeWidth={1.85} />
          </button>
        </div>

        {/* Search Input */}
        <div className="px-4 py-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Ara"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-100 dark:bg-[#262626] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Active Users / Notes Strip */}
        {otherUsers.length > 0 && (
          <div className="px-4 py-2.5 border-b border-neutral-100 dark:border-neutral-900">
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
              {otherUsers.map((u) => {
                const online = isUserActuallyOnline(u);
                return (
                  <button
                    key={u.uid}
                    type="button"
                    onClick={() => handleStartChatWithUser(u.uid)}
                    className="flex flex-col items-center gap-1 w-16 shrink-0 cursor-pointer group"
                  >
                    <Avatar
                      src={u.avatarUrl}
                      alt={u.username}
                      size="lg"
                      isOnline={online}
                      className="group-hover:scale-[1.03] transition-transform"
                    />
                    <span className="text-[11px] text-neutral-700 dark:text-neutral-300 truncate w-full text-center">
                      {u.username}
                    </span>
                    <span className="text-[10px] text-neutral-400 truncate w-full text-center">
                      {online ? 'Aktif' : 'Çevrimdışı'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Messages Header */}
        <div className="px-5 pt-3 pb-1.5 flex items-center justify-between">
          <span className="text-sm font-bold text-neutral-950 dark:text-white">Mesajlar</span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
            {filteredConversations.length} sohbet
          </span>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Henüz mesajlaşma yok.
              </p>
              <button
                type="button"
                onClick={() => setNewChatOpen(true)}
                className="px-4 py-2 rounded-lg bg-[#0095f6] text-white text-xs font-semibold cursor-pointer hover:bg-[#1877f2]"
              >
                Yeni Sohbet Başlat
              </button>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const otherId = conv.participantIds.find((id) => id !== currentUser.uid);
              const other = otherId ? userMap.get(otherId) : undefined;
              const online = isUserActuallyOnline(other);
              const isSelected = conv.id === selectedConvId;
              const isUnread =
                conv.lastMessageType !== 'none' &&
                conv.lastMessageSenderId !== currentUser.uid &&
                !conv.seenBy.includes(currentUser.uid);

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`w-full px-5 py-3 flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-100 dark:bg-neutral-900'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-950'
                  }`}
                >
                  <Avatar
                    src={other?.avatarUrl}
                    alt={other?.username || 'Kullanıcı'}
                    size="lg"
                    isOnline={online}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm truncate ${
                        isUnread
                          ? 'font-bold text-neutral-950 dark:text-white'
                          : 'font-medium text-neutral-900 dark:text-neutral-100'
                      }`}
                    >
                      {other?.displayName || other?.username || 'Kullanıcı'}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span
                        className={`truncate ${
                          isUnread
                            ? 'font-semibold text-neutral-950 dark:text-white'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {conv.lastMessageType === 'none'
                          ? online
                            ? 'Şu an aktif'
                            : 'Sohbeti başlat'
                          : `${
                              conv.lastMessageSenderId === currentUser.uid ? 'Sen: ' : ''
                            }${conv.lastMessageText}`}
                      </span>
                      {conv.lastMessageType !== 'none' && (
                        <>
                          <span className="text-neutral-400">·</span>
                          <span className="text-neutral-400 shrink-0">
                            {formatRelativeTime(conv.lastMessageAt)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  {isUnread && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-[#0095f6] shrink-0"
                      aria-label="Okunmamış mesaj"
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Active Chat Pane */}
      <section
        className={`${
          selectedConvId ? 'flex' : 'hidden md:flex'
        } flex-1 flex-col bg-white dark:bg-black min-w-0`}
      >
        {!activeConv ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-24 h-24 rounded-full border-2 border-neutral-900 dark:border-white flex items-center justify-center">
              <MessengerIcon className="w-12 h-12 text-neutral-900 dark:text-white" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
                Mesajların
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Bir arkadaşına gizli fotoğraflar ve mesajlar gönder.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="px-5 py-2.5 rounded-lg bg-[#0095f6] hover:bg-[#1877f2] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Mesaj gönder
            </button>
          </div>
        ) : (
          <>
            {/* Active Chat Header */}
            <header className="h-16 px-4 md:px-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedConvId(null)}
                  className="md:hidden p-1.5 -ml-1.5 text-neutral-900 dark:text-white cursor-pointer"
                  aria-label="Geri"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    activeOtherUser &&
                    onOpenProfile(activeOtherUser.uid, activeOtherUser.username)
                  }
                  className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                >
                  <Avatar
                    src={activeOtherUser?.avatarUrl}
                    alt={activeOtherUser?.username || 'Kullanıcı'}
                    size="md"
                    isOnline={isUserActuallyOnline(activeOtherUser)}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                      {activeOtherUser?.displayName || activeOtherUser?.username || 'Kullanıcı'}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {formatPresenceText(activeOtherUser)}
                    </p>
                  </div>
                </button>
              </div>

              {activeOtherUser && (
                <button
                  type="button"
                  onClick={() => onOpenProfile(activeOtherUser.uid, activeOtherUser.username)}
                  aria-label="Profili Gör"
                  className="p-2 text-neutral-800 dark:text-neutral-200 hover:opacity-65 cursor-pointer"
                >
                  <Info className="w-6 h-6" />
                </button>
              )}
            </header>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-2.5">
              {/* Instagram DM Profile Intro */}
              {activeOtherUser && (
                <div className="py-6 flex flex-col items-center text-center space-y-2.5">
                  <Avatar
                    src={activeOtherUser.avatarUrl}
                    alt={activeOtherUser.username}
                    size="xl"
                    isOnline={isUserActuallyOnline(activeOtherUser)}
                  />
                  <div>
                    <p className="text-base font-bold text-neutral-950 dark:text-white">
                      {activeOtherUser.displayName}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {activeOtherUser.username} · Instagram
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(activeOtherUser.uid, activeOtherUser.username)}
                    className="px-4 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-white hover:bg-neutral-200 dark:hover:bg-neutral-700 cursor-pointer"
                  >
                    Profili Gör
                  </button>
                </div>
              )}

              {messages.map((msg) => {
                const isMine = msg.senderId === currentUser.uid;
                const hasHeartReaction = msg.likedBy.length > 0;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      onDoubleClick={() => toggleMessageLike(activeConv.id, msg, currentUser.uid)}
                      title="Beğenmek için çift tıkla"
                      className={`relative max-w-[75%] md:max-w-[60%] select-text cursor-pointer ${
                        hasHeartReaction ? 'mb-2.5' : ''
                      }`}
                    >
                      {msg.type === 'heart' ? (
                        <span className="text-4xl leading-none block py-1">❤️</span>
                      ) : msg.type === 'image' ? (
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => setLightboxImage(msg.imageUrl)}
                            className="block rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 max-w-[260px] cursor-pointer"
                          >
                            <ResilientImage
                              src={msg.imageUrl}
                              alt="Gönderilen fotoğraf"
                              className="max-h-[320px] w-auto object-cover"
                            />
                          </button>
                          {msg.text && (
                            <div
                              className={`px-4 py-2 rounded-[20px] text-sm break-words ${
                                isMine
                                  ? 'bg-[#3797f0] text-white'
                                  : 'bg-[#efefef] dark:bg-[#262626] text-neutral-950 dark:text-neutral-100'
                              }`}
                            >
                              {msg.text}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`px-4 py-2.5 rounded-[22px] text-sm leading-snug break-words ${
                            isMine
                              ? 'bg-[#3797f0] text-white rounded-br-[6px]'
                              : 'bg-[#efefef] dark:bg-[#262626] text-neutral-950 dark:text-neutral-100 rounded-bl-[6px]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      )}

                      {hasHeartReaction && (
                        <span
                          className={`absolute -bottom-2.5 ${
                            isMine ? 'left-2' : 'right-2'
                          } px-1.5 py-0.5 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs shadow-xs`}
                        >
                          ❤️
                        </span>
                      )}
                    </div>

                    {isMine && msg.id === lastOutgoingMsgId && isSeenByOther && (
                      <span className="text-[11px] text-neutral-400 mt-0.5 pr-1">
                        Görüldü
                      </span>
                    )}
                  </div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer Area */}
            <div className="px-4 md:px-6 py-3 border-t border-neutral-100 dark:border-neutral-900 space-y-2 shrink-0">
              {errorMsg && (
                <p className="text-xs text-[#ed4956] px-2" role="alert">
                  {errorMsg}
                </p>
              )}

              {pendingImage && (
                <div className="relative inline-block ml-2">
                  <img
                    src={pendingImage}
                    alt="Gönderilecek fotoğraf"
                    className="h-24 w-24 object-cover rounded-xl border border-neutral-200 dark:border-neutral-700"
                  />
                  <button
                    type="button"
                    onClick={() => setPendingImage('')}
                    aria-label="Fotoğrafı kaldır"
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border border-neutral-300 dark:border-neutral-700 rounded-full px-3.5 py-1.5 min-h-[44px]"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Mesaj yaz..."
                  maxLength={1000}
                  className="flex-1 bg-transparent text-sm text-neutral-950 dark:text-white placeholder:text-neutral-500 focus:outline-none py-1"
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handlePickPhoto(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />

                {!text.trim() && !pendingImage ? (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Fotoğraf gönder"
                      className="p-1.5 text-neutral-800 dark:text-neutral-200 hover:opacity-65 cursor-pointer"
                    >
                      <ImageIcon className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSendHeart}
                      disabled={sending}
                      aria-label="Kalp gönder"
                      className="p-1.5 text-neutral-800 dark:text-neutral-200 hover:text-[#ff3040] cursor-pointer"
                    >
                      <Heart className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Fotoğraf ekle"
                      className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:opacity-75 cursor-pointer"
                    >
                      <ImageIcon className="w-5 h-5" />
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="px-2 py-1 text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-4 h-4 md:hidden" />
                      <span className="hidden md:inline">Gönder</span>
                    </button>
                  </>
                )}
              </form>
            </div>
          </>
        )}
      </section>

      {/* New Message User Picker Modal */}
      {newChatOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setNewChatOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#262626] w-full max-w-[400px] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-700 shadow-2xl"
          >
            <div className="h-12 px-4 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
              <div className="w-6" />
              <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                Yeni mesaj
              </h3>
              <button
                type="button"
                onClick={() => setNewChatOpen(false)}
                aria-label="Kapat"
                className="text-neutral-700 dark:text-neutral-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-700/60">
              {otherUsers.length === 0 ? (
                <div className="p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  Henüz başka kayıtlı kullanıcı bulunmuyor. Başka bir Google hesabıyla giriş yaptığında burada canlı görünecektir.
                </div>
              ) : (
                otherUsers.map((u) => {
                  const online = isUserActuallyOnline(u);
                  return (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => handleStartChatWithUser(u.uid)}
                      className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-700/40 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          src={u.avatarUrl}
                          alt={u.username}
                          size="md"
                          isOnline={online}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                            {u.displayName}
                          </p>
                          <p className="text-xs text-neutral-500 truncate">
                            @{u.username} · {online ? 'Şu an aktif' : formatPresenceText(u)}
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-[#0095f6] text-white text-xs font-semibold shrink-0">
                        Sohbet
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo Message Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Kapat"
            className="fixed top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Fotoğraf önizleme"
            className="max-w-full max-h-[88vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
