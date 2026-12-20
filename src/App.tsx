import { useEffect, useMemo, useState } from 'react';
import { Camera } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CreateModal } from './components/CreateModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExploreView } from './components/ExploreView';
import { InstagramGlyph } from './components/InstagramIcons';
import { MessagesView } from './components/MessagesView';
import { NotificationsPanel } from './components/NotificationsPanel';
import { PostCard } from './components/PostCard';
import { PostDetailModal } from './components/PostDetailModal';
import { ProfileView } from './components/ProfileView';
import { ReelsView } from './components/ReelsView';
import { SearchPanel } from './components/SearchPanel';
import { ShareToDMModal } from './components/ShareToDMModal';
import { SidebarNav } from './components/SidebarNav';
import { StoriesBar } from './components/StoriesBar';
import { SuggestionsSidebar } from './components/SuggestionsSidebar';
import { CURATED_POSTS, CURATED_STORIES } from './data/curatedFeed';
import { auth, onAuthStateChanged, signOutUser } from './firebase';
import {
  addComment,
  deletePost,
  fetchUserLikedPostIds,
  subscribeConversations,
  subscribeFollowingIds,
  subscribeNotifications,
  subscribePosts,
  subscribePublicUsers,
  subscribeSavedPostIds,
  subscribeStories,
  syncUserProfileOnLogin,
  toggleFollowUser,
  toggleLikePost,
  toggleSavePost,
  updatePresence,
} from './services/instagramService';
import type {
  AppNotification,
  Conversation,
  NavTab,
  PostItem,
  StoryItem,
  UserProfile,
} from './types/instagram';
import { isUserActuallyOnline } from './utils/imageCompress';

function InstagramAppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [syncingProfile, setSyncingProfile] = useState(false);
  const [authError, setAuthError] = useState('');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [firestorePosts, setFirestorePosts] = useState<PostItem[]>([]);
  const [firestoreStories, setFirestoreStories] = useState<StoryItem[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [curatedLikedIds, setCuratedLikedIds] = useState<Set<string>>(new Set());
  const [curatedSavedIds, setCuratedSavedIds] = useState<Set<string>>(new Set());
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [feedFilter, setFeedFilter] = useState<'following' | 'forYou'>('forYou');
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [createModalMode, setCreateModalMode] = useState<'post' | 'story' | null>(null);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [sharePost, setSharePost] = useState<PostItem | null>(null);
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null);
  const [dmTargetUserId, setDmTargetUserId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('ig_theme') === 'dark';
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('ig_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('ig_theme', 'light');
    }
  }, [isDarkMode]);

  // Auth listener & initial profile sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setSyncingProfile(true);
        setAuthError('');
        try {
          const profile = await syncUserProfileOnLogin(fbUser);
          setCurrentUser(profile);
        } catch (err) {
          console.error(err);
          setCurrentUser(null);
          setAuthError('Profil oluşturulurken bir hata oluştu. Lütfen tekrar giriş yap.');
        } finally {
          setSyncingProfile(false);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const currentUid = currentUser?.uid || null;

  // Real-time Firestore subscriptions gated on authReady & currentUid
  useEffect(() => {
    if (!authReady || !currentUid) return;

    const unsubUsers = subscribePublicUsers((list) => {
      setUsers(list);
      const updatedSelf = list.find((u) => u.uid === currentUid);
      if (updatedSelf) setCurrentUser(updatedSelf);
    });
    const unsubPosts = subscribePosts(setFirestorePosts);
    const unsubStories = subscribeStories(setFirestoreStories);
    const unsubFollowing = subscribeFollowingIds(currentUid, setFollowingIds);
    const unsubSaved = subscribeSavedPostIds(currentUid, setSavedPostIds);
    const unsubConvs = subscribeConversations(currentUid, setConversations);
    const unsubNotifs = subscribeNotifications(currentUid, setNotifications);

    return () => {
      unsubUsers();
      unsubPosts();
      unsubStories();
      unsubFollowing();
      unsubSaved();
      unsubConvs();
      unsubNotifs();
    };
  }, [authReady, currentUid]);

  // Presence heartbeat & visibility tracking
  useEffect(() => {
    if (!currentUid) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        updatePresence(currentUid, true);
      }
    }, 60 * 1000);

    function handleVisibility() {
      if (!currentUid) return;
      updatePresence(currentUid, document.visibilityState === 'visible');
    }

    function handleBeforeUnload() {
      if (!currentUid) return;
      updatePresence(currentUid, false);
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handleBeforeUnload);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handleBeforeUnload);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentUid]);

  // Check liked post IDs whenever Firestore posts change
  useEffect(() => {
    if (!currentUid || firestorePosts.length === 0) return;
    let active = true;
    fetchUserLikedPostIds(
      currentUid,
      firestorePosts.map((p) => p.id),
    ).then((liked) => {
      if (active) setLikedPostIds(liked);
    });
    return () => {
      active = false;
    };
  }, [currentUid, firestorePosts]);

  const userMap = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);

  const allStories = useMemo(
    () => [...firestoreStories, ...CURATED_STORIES],
    [firestoreStories],
  );

  const allExplorePosts = useMemo(() => {
    const adjustedCurated = CURATED_POSTS.map((p) => ({
      ...p,
      likesCount: p.likesCount + (curatedLikedIds.has(p.id) ? 1 : 0),
    }));
    return [...firestorePosts, ...adjustedCurated];
  }, [firestorePosts, curatedLikedIds]);

  const followedFeedPosts = useMemo(() => {
    if (!currentUid) return [];
    const allowedAuthors = new Set([...followingIds, currentUid]);
    return firestorePosts.filter((p) => allowedAuthors.has(p.authorId));
  }, [firestorePosts, followingIds, currentUid]);

  const unreadMessagesCount = useMemo(() => {
    if (!currentUid) return 0;
    return conversations.filter(
      (c) =>
        c.lastMessageType !== 'none' &&
        c.lastMessageSenderId !== currentUid &&
        !c.seenBy.includes(currentUid),
    ).length;
  }, [conversations, currentUid]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  if (!authReady || syncingProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-white dark:bg-black">
        <InstagramGlyph className="w-12 h-12 text-neutral-400 animate-pulse" />
        {syncingProfile && (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Hesap hazırlanıyor...
          </p>
        )}
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthScreen
        externalError={authError}
        onClearExternalError={() => setAuthError('')}
      />
    );
  }

  function handleSelectTab(tab: NavTab) {
    if (tab === 'search') {
      setNotifDrawerOpen(false);
      setSearchDrawerOpen((p) => !p);
      return;
    }
    if (tab === 'notifications') {
      setSearchDrawerOpen(false);
      setNotifDrawerOpen((p) => !p);
      return;
    }
    setSearchDrawerOpen(false);
    setNotifDrawerOpen(false);
    if (tab === 'profile') {
      setViewedProfileId(currentUser?.uid || null);
    }
    setActiveTab(tab);
  }

  async function handleToggleLike(post: PostItem) {
    if (!currentUser) return;
    if (post.isCurated) {
      setCuratedLikedIds((prev) => {
        const next = new Set(prev);
        if (next.has(post.id)) next.delete(post.id);
        else next.add(post.id);
        return next;
      });
      return;
    }
    const isLiked = likedPostIds.has(post.id);
    setLikedPostIds((prev) => {
      const next = new Set(prev);
      if (isLiked) next.delete(post.id);
      else next.add(post.id);
      return next;
    });
    try {
      await toggleLikePost(post, currentUser, isLiked);
    } catch {
      // Revert optimistic state on failure
      setLikedPostIds((prev) => {
        const next = new Set(prev);
        if (isLiked) next.add(post.id);
        else next.delete(post.id);
        return next;
      });
    }
  }

  async function handleToggleSave(post: PostItem) {
    if (!currentUser) return;
    if (post.isCurated) {
      setCuratedSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(post.id)) next.delete(post.id);
        else next.add(post.id);
        return next;
      });
      return;
    }
    const isSaved = savedPostIds.includes(post.id);
    await toggleSavePost(currentUser.uid, post.id, isSaved);
  }

  async function handleAddComment(post: PostItem, text: string) {
    if (!currentUser || post.isCurated) return;
    await addComment(post, currentUser, text);
  }

  async function handleDeletePost(post: PostItem) {
    if (!currentUser || post.isCurated || post.authorId !== currentUser.uid) return;
    await deletePost(post.id, currentUser.uid);
  }

  async function handleToggleFollowUser(target: UserProfile) {
    if (!currentUser || target.isCurated) return;
    const isFollowing = followingIds.includes(target.uid);
    await toggleFollowUser(currentUser, target, isFollowing);
  }

  async function handleToggleFollowById(authorId: string) {
    const target = userMap.get(authorId);
    if (target) {
      await handleToggleFollowUser(target);
    }
  }

  function handleOpenProfile(userId: string) {
    setViewedProfileId(userId);
    setActiveTab('profile');
    setSearchDrawerOpen(false);
    setNotifDrawerOpen(false);
  }

  function handleOpenDM(userId: string) {
    setDmTargetUserId(userId);
    setActiveTab('messages');
    setSearchDrawerOpen(false);
    setNotifDrawerOpen(false);
  }

  async function handleSignOut() {
    if (currentUser) {
      await updatePresence(currentUser.uid, false);
    }
    await signOutUser();
  }

  // Resolve viewed profile (either real Firestore user or curated creator)
  const resolvedProfile: UserProfile = (() => {
    const targetId = viewedProfileId || currentUser.uid;
    const realUser = userMap.get(targetId);
    if (realUser) return realUser;
    if (targetId === currentUser.uid) return currentUser;
    const curatedPost = CURATED_POSTS.find((p) => p.authorId === targetId);
    if (curatedPost) {
      return {
        uid: curatedPost.authorId,
        username: curatedPost.authorUsername,
        displayName: curatedPost.authorUsername,
        bio: 'Fotoğraf ve görsel hikaye üreticisi',
        website: '',
        avatarUrl: curatedPost.authorAvatar,
        followersCount: 1420,
        followingCount: 184,
        postsCount: CURATED_POSTS.filter((p) => p.authorId === targetId).length,
        isOnline: false,
        isPublic: true,
        lastActiveAt: Date.now() - 1000 * 60 * 15,
        isCurated: true,
      };
    }
    return currentUser;
  })();

  const profilePosts = resolvedProfile.isCurated
    ? allExplorePosts.filter((p) => p.authorId === resolvedProfile.uid)
    : firestorePosts.filter((p) => p.authorId === resolvedProfile.uid);

  const profileSavedPosts = allExplorePosts.filter(
    (p) => savedPostIds.includes(p.id) || curatedSavedIds.has(p.id),
  );

  const compactRail = activeTab === 'messages' || searchDrawerOpen || notifDrawerOpen;
  const mainLeftMargin = compactRail ? 'md:ml-[72px]' : 'md:ml-[72px] xl:ml-[244px]';

  const displayedHomePosts =
    feedFilter === 'following' ? followedFeedPosts : allExplorePosts;

  return (
    <div className="min-h-screen bg-white dark:bg-black text-neutral-950 dark:text-neutral-100">
      <SidebarNav
        activeTab={
          searchDrawerOpen
            ? 'search'
            : notifDrawerOpen
              ? 'notifications'
              : activeTab
        }
        onSelectTab={handleSelectTab}
        onOpenCreate={() => setCreateModalMode('post')}
        currentUser={currentUser}
        unreadMessagesCount={unreadMessagesCount}
        unreadNotificationsCount={unreadNotificationsCount}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((d) => !d)}
        onSignOut={handleSignOut}
        compactRail={compactRail}
      />

      {searchDrawerOpen && (
        <SearchPanel
          users={users}
          currentUser={currentUser}
          followingIds={followingIds}
          onClose={() => setSearchDrawerOpen(false)}
          onOpenProfile={(uid) => handleOpenProfile(uid)}
          onToggleFollow={handleToggleFollowUser}
          onSendMessage={handleOpenDM}
        />
      )}

      {notifDrawerOpen && (
        <NotificationsPanel
          notifications={notifications}
          onClose={() => setNotifDrawerOpen(false)}
          onOpenProfile={(uid) => handleOpenProfile(uid)}
        />
      )}

      <main className={`${mainLeftMargin} pb-14 md:pb-0 transition-[margin] duration-200`}>
        {activeTab === 'home' && (
          <div className="max-w-[975px] mx-auto px-0 md:px-5 py-2 md:py-7 flex justify-center gap-16">
            {/* Main Feed Column */}
            <div className="w-full max-w-[470px] space-y-4">
              {/* Stories Tray */}
              <StoriesBar
                currentUser={currentUser}
                stories={allStories}
                onAddStoryClick={() => setCreateModalMode('story')}
              />

              {/* Feed Mode Switcher (Takip Edilenler / Sizin İçin) */}
              <div className="flex items-center gap-6 px-3 md:px-0 border-b border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setFeedFilter('forYou')}
                  className={`py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    feedFilter === 'forYou'
                      ? 'border-neutral-950 dark:border-white text-neutral-950 dark:text-white'
                      : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  Sizin İçin
                </button>
                <button
                  type="button"
                  onClick={() => setFeedFilter('following')}
                  className={`py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    feedFilter === 'following'
                      ? 'border-neutral-950 dark:border-white text-neutral-950 dark:text-white'
                      : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  Takip Edilenler
                </button>
              </div>

              {/* Feed Posts */}
              {displayedHomePosts.length === 0 ? (
                <div className="py-16 px-6 text-center space-y-3 border border-neutral-200 dark:border-neutral-800 rounded-xl mx-3 md:mx-0">
                  <div className="w-14 h-14 mx-auto rounded-full border-2 border-neutral-900 dark:border-white flex items-center justify-center">
                    <Camera className="w-7 h-7" strokeWidth={1.6} />
                  </div>
                  <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                    Takip ettiklerinden henüz paylaşım yok
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Kendi fotoğrafını paylaş veya sağdaki önerilen hesapları takip ederek akışını doldur.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setCreateModalMode('post')}
                      className="px-4 py-2 rounded-lg bg-[#0095f6] text-white text-xs font-semibold cursor-pointer hover:bg-[#1877f2]"
                    >
                      Fotoğraf Paylaş
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedFilter('forYou')}
                      className="px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-white cursor-pointer"
                    >
                      Keşfete Göz At
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {displayedHomePosts.map((post) => {
                    const authorObj = userMap.get(post.authorId);
                    const isLiked = post.isCurated
                      ? curatedLikedIds.has(post.id)
                      : likedPostIds.has(post.id);
                    const isSaved = post.isCurated
                      ? curatedSavedIds.has(post.id)
                      : savedPostIds.includes(post.id);
                    return (
                      <PostCard
                        key={post.id}
                        post={post}
                        currentUser={currentUser}
                        authorOnline={isUserActuallyOnline(authorObj)}
                        isLiked={isLiked}
                        isSaved={isSaved}
                        isFollowingAuthor={followingIds.includes(post.authorId)}
                        onToggleLike={handleToggleLike}
                        onToggleSave={handleToggleSave}
                        onOpenComments={setSelectedPost}
                        onAddInlineComment={handleAddComment}
                        onOpenProfile={(uid) => handleOpenProfile(uid)}
                        onToggleFollowAuthor={handleToggleFollowById}
                        onDeletePost={handleDeletePost}
                        onShareToDM={setSharePost}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Suggestions Sidebar */}
            <SuggestionsSidebar
              currentUser={currentUser}
              users={users}
              followingIds={followingIds}
              onOpenProfile={(uid) => handleOpenProfile(uid)}
              onToggleFollow={handleToggleFollowUser}
              onSeeAll={() => handleSelectTab('explore')}
            />
          </div>
        )}

        {activeTab === 'explore' && (
          <ExploreView
            posts={allExplorePosts}
            users={users}
            currentUser={currentUser}
            followingIds={followingIds}
            onSelectPost={setSelectedPost}
            onOpenProfile={(uid) => handleOpenProfile(uid)}
            onToggleFollow={handleToggleFollowUser}
          />
        )}

        {activeTab === 'reels' && <ReelsView />}

        {activeTab === 'messages' && (
          <MessagesView
            currentUser={currentUser}
            users={users}
            conversations={conversations}
            initialTargetUserId={dmTargetUserId}
            onClearInitialTarget={() => setDmTargetUserId(null)}
            onBackToHome={() => handleSelectTab('home')}
            onOpenProfile={(uid) => handleOpenProfile(uid)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profileUser={resolvedProfile}
            currentUser={currentUser}
            userPosts={profilePosts}
            savedPosts={profileSavedPosts}
            isFollowing={followingIds.includes(resolvedProfile.uid)}
            onToggleFollow={handleToggleFollowUser}
            onSendMessage={handleOpenDM}
            onSelectPost={setSelectedPost}
            onOpenCreate={() => setCreateModalMode('post')}
          />
        )}
      </main>

      {/* Modals */}
      {createModalMode && (
        <CreateModal
          currentUser={currentUser}
          initialMode={createModalMode}
          onClose={() => setCreateModalMode(null)}
          onSuccess={(mode) => {
            if (mode === 'post') {
              setActiveTab('home');
            }
          }}
        />
      )}

      {selectedPost && (
        <PostDetailModal
          post={
            allExplorePosts.find((p) => p.id === selectedPost.id) || selectedPost
          }
          currentUser={currentUser}
          isLiked={
            selectedPost.isCurated
              ? curatedLikedIds.has(selectedPost.id)
              : likedPostIds.has(selectedPost.id)
          }
          isSaved={
            selectedPost.isCurated
              ? curatedSavedIds.has(selectedPost.id)
              : savedPostIds.includes(selectedPost.id)
          }
          onClose={() => setSelectedPost(null)}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
          onAddComment={handleAddComment}
          onOpenProfile={(uid) => handleOpenProfile(uid)}
          onDeletePost={handleDeletePost}
          onShareToDM={setSharePost}
        />
      )}

      {sharePost && (
        <ShareToDMModal
          post={sharePost}
          currentUser={currentUser}
          users={users}
          onClose={() => setSharePost(null)}
          onSentToUser={(uid) => handleOpenDM(uid)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <InstagramAppContent />
    </ErrorBoundary>
  );
}
