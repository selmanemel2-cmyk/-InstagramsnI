import { useState } from 'react';
import {
  Compass,
  Heart,
  Home,
  LogOut,
  Menu,
  Moon,
  PlusSquare,
  Search,
  Sun,
} from 'lucide-react';
import type { NavTab, UserProfile } from '../types/instagram';
import {
  Avatar,
  InstagramGlyph,
  InstagramWordmark,
  MessengerIcon,
  ReelsIcon,
} from './InstagramIcons';

interface SidebarNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenCreate: () => void;
  currentUser: UserProfile;
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onSignOut: () => void;
  compactRail: boolean;
}

export function SidebarNav({
  activeTab,
  onSelectTab,
  onOpenCreate,
  currentUser,
  unreadMessagesCount,
  unreadNotificationsCount,
  isDarkMode,
  onToggleDarkMode,
  onSignOut,
  compactRail,
}: SidebarNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems: {
    id: NavTab;
    label: string;
    badge?: number;
    renderIcon: (active: boolean) => React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Ana Sayfa',
      renderIcon: (active) => (
        <Home className="w-6 h-6" strokeWidth={active ? 2.5 : 1.85} />
      ),
      onClick: () => onSelectTab('home'),
    },
    {
      id: 'search',
      label: 'Ara',
      renderIcon: (active) => (
        <Search className="w-6 h-6" strokeWidth={active ? 2.6 : 1.85} />
      ),
      onClick: () => onSelectTab('search'),
    },
    {
      id: 'explore',
      label: 'Keşfet',
      renderIcon: (active) => (
        <Compass className="w-6 h-6" strokeWidth={active ? 2.5 : 1.85} />
      ),
      onClick: () => onSelectTab('explore'),
    },
    {
      id: 'reels',
      label: 'Reels',
      renderIcon: (active) => <ReelsIcon active={active} className="w-6 h-6" />,
      onClick: () => onSelectTab('reels'),
    },
    {
      id: 'messages',
      label: 'Mesajlar',
      badge: unreadMessagesCount,
      renderIcon: (active) => <MessengerIcon active={active} className="w-6 h-6" />,
      onClick: () => onSelectTab('messages'),
    },
    {
      id: 'notifications',
      label: 'Bildirimler',
      badge: unreadNotificationsCount,
      renderIcon: (active) => (
        <Heart
          className="w-6 h-6"
          fill={active ? 'currentColor' : 'none'}
          strokeWidth={active ? 2.2 : 1.85}
        />
      ),
      onClick: () => onSelectTab('notifications'),
    },
    {
      id: 'create',
      label: 'Oluştur',
      renderIcon: (active) => (
        <PlusSquare className="w-6 h-6" strokeWidth={active ? 2.5 : 1.85} />
      ),
      onClick: onOpenCreate,
    },
    {
      id: 'profile',
      label: 'Profil',
      renderIcon: (active) => (
        <div
          className={`rounded-full ${
            active ? 'ring-2 ring-neutral-950 dark:ring-white' : ''
          }`}
        >
          <Avatar src={currentUser.avatarUrl} alt={currentUser.username} size="xs" />
        </div>
      ),
      onClick: () => onSelectTab('profile'),
    },
  ];

  const widthClass = compactRail ? 'md:w-[72px]' : 'md:w-[72px] xl:w-[244px]';

  return (
    <>
      {/* Desktop / Tablet Left Navigation Rail */}
      <aside
        className={`hidden md:flex flex-col justify-between fixed top-0 left-0 bottom-0 z-40 bg-white dark:bg-black border-r border-neutral-200 dark:border-neutral-800 px-3 pt-6 pb-5 transition-[width] duration-200 ${widthClass}`}
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className={`px-3 py-2 flex items-center text-neutral-950 dark:text-white cursor-pointer ${
              compactRail ? 'justify-center' : 'justify-center xl:justify-start'
            }`}
            aria-label="Instagram Ana Sayfa"
          >
            {compactRail ? (
              <InstagramGlyph className="w-6 h-6" />
            ) : (
              <>
                <InstagramGlyph className="w-6 h-6 xl:hidden" />
                <InstagramWordmark className="hidden xl:block h-8" />
              </>
            )}
          </button>

          <nav className="space-y-1" aria-label="Ana navigasyon">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl text-[15px] transition-colors cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-900 ${
                    compactRail ? 'justify-center' : 'justify-center xl:justify-start'
                  } ${
                    active
                      ? 'font-bold text-neutral-950 dark:text-white'
                      : 'font-normal text-neutral-800 dark:text-neutral-200'
                  }`}
                >
                  <span className="relative shrink-0">
                    {item.renderIcon(active)}
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff3040] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </span>
                  {!compactRail && (
                    <span className="hidden xl:inline whitespace-nowrap truncate">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom More Menu */}
        <div className="relative">
          {moreOpen && (
            <div className="absolute bottom-14 left-0 w-60 bg-white dark:bg-[#262626] rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-800 p-2 z-50">
              <button
                type="button"
                onClick={() => {
                  onToggleDarkMode();
                  setMoreOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  Görünümü değiştir
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {isDarkMode ? 'Koyu' : 'Açık'}
                </span>
              </button>
              <div className="my-1 h-px bg-neutral-200 dark:bg-neutral-700" />
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm text-[#ed4956] hover:bg-neutral-100 dark:hover:bg-neutral-700/60 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Çıkış yap
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMoreOpen((p) => !p)}
            className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl text-[15px] text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer ${
              compactRail ? 'justify-center' : 'justify-center xl:justify-start'
            }`}
          >
            <Menu className="w-6 h-6 shrink-0" />
            {!compactRail && (
              <span className="hidden xl:inline whitespace-nowrap">Daha fazla</span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (48px height, hidden in messages thread view handled cleanly) */}
      {activeTab !== 'messages' && activeTab !== 'reels' && (
        <header className="md:hidden sticky top-0 z-30 h-12 px-4 bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="text-neutral-950 dark:text-white cursor-pointer"
            aria-label="Instagram"
          >
            <InstagramWordmark className="h-7" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-neutral-800 dark:text-neutral-200"
              aria-label="Tema değiştir"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('notifications')}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-neutral-800 dark:text-neutral-200"
              aria-label="Bildirimler"
            >
              <Heart className="w-6 h-6" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#ff3040]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('messages')}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-neutral-800 dark:text-neutral-200"
              aria-label="Mesajlar"
            >
              <MessengerIcon className="w-6 h-6" />
              {unreadMessagesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#ff3040] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                </span>
              )}
            </button>
          </div>
        </header>
      )}

      {/* Mobile Bottom Navigation Bar (48px height -> 48+48=96px <= 15% of mobile viewport) */}
      <nav
        aria-label="Mobil navigasyon"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-12 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="h-12 flex items-center justify-center text-neutral-950 dark:text-white"
          aria-label="Ana Sayfa"
        >
          <Home className="w-6 h-6" strokeWidth={activeTab === 'home' ? 2.6 : 1.8} />
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('explore')}
          className="h-12 flex items-center justify-center text-neutral-950 dark:text-white"
          aria-label="Keşfet"
        >
          <Search className="w-6 h-6" strokeWidth={activeTab === 'explore' || activeTab === 'search' ? 2.6 : 1.8} />
        </button>
        <button
          type="button"
          onClick={onOpenCreate}
          className="h-12 flex items-center justify-center text-neutral-950 dark:text-white"
          aria-label="Oluştur"
        >
          <PlusSquare className="w-6 h-6" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('reels')}
          className="h-12 flex items-center justify-center text-neutral-950 dark:text-white"
          aria-label="Reels"
        >
          <ReelsIcon active={activeTab === 'reels'} className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className="h-12 flex items-center justify-center"
          aria-label="Profil"
        >
          <div className={`rounded-full ${activeTab === 'profile' ? 'ring-2 ring-neutral-950 dark:ring-white' : ''}`}>
            <Avatar src={currentUser.avatarUrl} alt={currentUser.username} size="xs" />
          </div>
        </button>
      </nav>
    </>
  );
}
