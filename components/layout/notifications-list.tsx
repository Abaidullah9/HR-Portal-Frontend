'use client'

import Link from 'next/link'
import { Banknote, Bell, CalendarDays, Clock, Star } from 'lucide-react'
import type { AppNotification } from '@/lib/api/notifications'

const ICONS = {
  leave: CalendarDays,
  payroll: Banknote,
  attendance: Clock,
  appraisal: Star,
  system: Bell,
} as const

interface NotificationsListProps {
  items: AppNotification[]
  readIds: string[]
  onAcknowledge: (item: AppNotification) => void
}

export function NotificationsList({ items, readIds, onAcknowledge }: NotificationsListProps) {
  return (
    <div className="max-h-80 overflow-y-auto py-1">
      {items.length === 0 ? (
        <p role="status" className="px-3 py-6 text-center text-sm text-foreground/60">
          You&apos;re all caught up.
        </p>
      ) : (
        items.map((item) => {
          const unread = !item.readAt && !readIds.includes(item._id)
          const Icon = ICONS[item.kind] ?? Bell
          return (
            <Link
              key={item._id}
              href={item.href}
              role="menuitem"
              onClick={() => onAcknowledge(item)}
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 press-sm transition-colors hover:bg-foreground/5"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg brand-tint brand-text border">
                <Icon size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="wrap-anywhere block text-sm font-medium text-foreground">
                  {item.title}
                </span>
                <span className="wrap-anywhere block text-xs text-foreground/65">
                  {item.detail}
                </span>
              </span>
              {unread && (
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[rgb(var(--brand-rgb))]" />
              )}
            </Link>
          )
        })
      )}
    </div>
  )
}
