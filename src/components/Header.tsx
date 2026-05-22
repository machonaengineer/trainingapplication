'use client';

import { ChevronLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  title: string;
  back?: boolean;
  right?: React.ReactNode;
  subtitle?: string;
}

export const Header = ({ title, back, right, subtitle }: HeaderProps) => {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 -mx-4 mb-2 bg-bg-base/95 backdrop-blur px-4 py-3 flex items-center gap-2 border-b border-line">
      {back && (
        <button
          type="button"
          onClick={() => router.back()}
          className="p-1 -ml-1 rounded-lg text-ink hover:bg-bg-elev"
          aria-label="戻る"
        >
          <ChevronLeft size={24} />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold truncate">{title}</h1>
        {subtitle && <p className="text-xs text-ink-muted truncate">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
};
