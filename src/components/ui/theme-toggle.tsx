import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';

/** Round; the menu passes its size so it matches the items beside it. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const Icon = theme === 'light' ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`flex shrink-0 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-muted/60 hover:text-foreground ${className}`}
      title={`Currently in ${theme} mode - click to switch`}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}
