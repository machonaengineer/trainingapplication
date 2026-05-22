'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, BarChart3, Settings } from 'lucide-react';

const items = [
  { href: '/', label: 'ホーム', icon: Home },
  { href: '/calendar', label: 'カレンダー', icon: Calendar },
  { href: '/progress', label: '進捗', icon: BarChart3 },
  { href: '/settings', label: '設定', icon: Settings },
];

export const BottomNav = () => {
  const pathname = usePathname() ?? '/';
  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-bg-base/95 backdrop-blur supports-[backdrop-filter]:bg-bg-base/80"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto flex max-w-screen-sm">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs ${
                  active ? 'text-accent' : 'text-ink-muted hover:text-ink'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
