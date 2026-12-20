export function InstagramWordmark({ className = 'h-8 w-auto' }: { className?: string }) {
  return (
    <svg
      aria-label="Instagram"
      className={className}
      viewBox="0 0 175 51"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <text
        x="2"
        y="38"
        fill="currentColor"
        style={{
          fontFamily: "'Grand Hotel', Georgia, serif",
          fontWeight: 400,
          fontSize: '42px',
          letterSpacing: '0.01em',
        }}
      >
        Instagram
      </text>
    </svg>
  );
}

export function InstagramGlyph({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ReelsIcon({ active = false, className = 'w-6 h-6' }: { active?: boolean; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={active ? '1.6' : '1.9'}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <line x1="3" y1="8.5" x2="21" y2="8.5" stroke="currentColor" strokeWidth="1.9" />
      <line x1="8.5" y1="3" x2="11" y2="8.5" stroke="currentColor" strokeWidth="1.9" />
      <line x1="14" y1="3" x2="16.5" y2="8.5" stroke="currentColor" strokeWidth="1.9" />
      <polygon
        points="10,11.5 16,14.8 10,18.1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function MessengerIcon({ active = false, className = 'w-6 h-6' }: { active?: boolean; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2.5C6.48 2.5 2 6.64 2 11.75c0 2.9 1.45 5.49 3.72 7.18V22l3.34-1.84c.93.26 1.92.4 2.94.4 5.52 0 10-4.14 10-9.25S17.52 2.5 12 2.5z" />
      <path
        d="M13.1 14.3L10.6 11.6 5.9 14.3l5.1-5.4 2.5 2.7 4.7-2.7-5.1 5.4z"
        fill={active ? '#fff' : 'currentColor'}
        stroke="none"
      />
    </svg>
  );
}

export function Avatar({
  src,
  alt,
  size = 'md',
  hasStory = false,
  isOnline = false,
  className = '',
}: {
  src?: string;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  hasStory?: boolean;
  isOnline?: boolean;
  className?: string;
}) {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
    '2xl': 'w-[77px] h-[77px] md:w-[150px] md:h-[150px]',
  }[size];

  const dotSizeClasses = {
    xs: 'w-2 h-2',
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
    xl: 'w-4 h-4',
    '2xl': 'w-5 h-5',
  }[size];

  const initial = (alt || 'U').charAt(0).toUpperCase();

  const inner = (
    <div
      className={`${sizeClasses} rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center shrink-0 border border-black/10 dark:border-white/10`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <span className="font-semibold text-neutral-600 dark:text-neutral-300 select-none text-sm">
          {initial}
        </span>
      )}
    </div>
  );

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {hasStory ? (
        <div className="ig-story-ring p-[2.5px] rounded-full">
          <div className="p-[2px] bg-white dark:bg-black rounded-full">{inner}</div>
        </div>
      ) : (
        inner
      )}
      {isOnline && (
        <span
          title="Şu an aktif"
          aria-label="Şu an aktif"
          className={`absolute bottom-0 right-0 ${dotSizeClasses} rounded-full bg-[#1cd14f] border-2 border-white dark:border-black`}
        />
      )}
    </div>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className="relative w-full h-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden flex items-center justify-center">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={style}
        className={`w-full h-full object-cover ${className}`}
        onError={(e) => {
          const el = e.currentTarget;
          el.style.display = 'none';
          const sibling = el.nextElementSibling as HTMLElement | null;
          if (sibling) sibling.style.display = 'flex';
        }}
      />
      <div
        style={{ display: 'none' }}
        className="absolute inset-0 flex-col items-center justify-center gap-2 p-4 text-center bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-900 dark:to-neutral-800 text-neutral-500 dark:text-neutral-400"
      >
        <InstagramGlyph className="w-8 h-8 opacity-50" />
        <span className="text-xs font-medium line-clamp-2">{alt}</span>
      </div>
    </div>
  );
}
