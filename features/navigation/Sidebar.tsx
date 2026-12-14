"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { isActive, navigation } from './navigation.data';

/** Grouped workspace navigation with collapsible dropdown sections; Dashboard stays top-level. */
export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { can } = useAuth();
  const activeGroup = navigation.find((g) => g.collapsible && g.items.some((item) => isActive(item.href, path)))?.group;
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  function toggleGroup(group: string, currentlyOpen: boolean) {
    setToggled((prev) => ({ ...prev, [group]: !currentlyOpen }));
  }

  return (
    <nav aria-label="Workspaces" className="space-y-3 px-3 py-4">
      {navigation.map(({ group, collapsible, items }) => {
        const visible = items.filter((item) => can(item.permission));
        if (!visible.length) return null;

        if (!collapsible) {
          return (
            <ul key={group} className="space-y-0.5 border-b border-line pb-3">
              {visible.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive(item.href, path) ? 'page' : undefined}
                    className="relative flex min-h-10 items-center px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink aria-[current=page]:bg-surface-3 aria-[current=page]:text-ink aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-0 aria-[current=page]:before:left-0 aria-[current=page]:before:w-0.5 aria-[current=page]:before:bg-accent"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          );
        }

        const hasActive = visible.some((item) => isActive(item.href, path));
        const isOpen = group in toggled ? toggled[group] : hasActive || group === activeGroup;

        return (
          <div key={group} className="border-b border-line pb-2 last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleGroup(group, isOpen)}
              className="flex min-h-9 w-full items-center justify-between px-3 py-1.5 text-left font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-subtle transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <span>{group}</span>
              <span aria-hidden="true" className={`text-xs transition-transform ${isOpen ? 'rotate-90 text-accent' : ''}`}>
                ▸
              </span>
            </button>
            {isOpen && (
              <ul className="mt-1 space-y-0.5 pl-1">
                {visible.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive(item.href, path) ? 'page' : undefined}
                      className="relative flex min-h-9 items-center px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink aria-[current=page]:bg-surface-3 aria-[current=page]:text-ink aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-0 aria-[current=page]:before:left-0 aria-[current=page]:before:w-0.5 aria-[current=page]:before:bg-accent"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
