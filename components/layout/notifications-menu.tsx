'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  clearNotifications,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from '@/lib/api/notifications'
import { useMenuNav } from '@/lib/hooks/use-menu-nav'
import { ClearNotificationsConfirm } from './clear-notifications-confirm'
import { ICON_BUTTON } from './icon-button'
import { NotificationsList } from './notifications-list'

/**
 * The header's bell. Entries are written server-side when something happens
 * (a leave request, a decision, a payroll run), so every signed-in user sees
 * the same feed regardless of which page they are on.
 */
export function NotificationsMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [items, setItems] = useState<AppNotification[]>([])
  const [readIds, setReadIds] = useState<string[]>([])
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [clearError, setClearError] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    try {
      const feed = await fetchNotifications()
      setItems(feed.items)
    } catch {
      // A bell that cannot refresh should stay quiet rather than show an error.
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // New entries arrive while the page sits open, so refresh on focus and once a
  // minute while the tab is visible — no websocket needed for a badge.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') void load()
    }
    const interval = window.setInterval(refresh, 60_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [load])

  // Closing the panel abandons an unconfirmed clear rather than leaving the
  // destructive prompt waiting for the next visit.
  useEffect(() => {
    if (!open) {
      setConfirmingClear(false)
      setClearError('')
    }
  }, [open])

  const isUnread = (item: AppNotification) => !item.readAt && !readIds.includes(item._id)
  const unread = items.filter(isUnread)

  useMenuNav({
    open,
    containerRef: panelRef,
    triggerRef,
    wrapperRef: containerRef,
    onClose: () => onOpenChange(false),
  })

  const markAllRead = () => {
    setReadIds(items.map((item) => item._id))
    void markAllNotificationsRead().catch(() => undefined)
  }

  const acknowledge = (item: AppNotification) => {
    if (!isUnread(item)) return
    setReadIds((prev) => (prev.includes(item._id) ? prev : [...prev, item._id]))
    void markNotificationRead(item._id).catch(() => undefined)
    onOpenChange(false)
  }

  const clearAll = async () => {
    setClearing(true)
    setClearError('')
    try {
      await clearNotifications()
      setItems([])
      setReadIds([])
      setConfirmingClear(false)
    } catch {
      setClearError('Could not clear notifications. Try again.')
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => onOpenChange(!open)}
        className={cn(ICON_BUTTON, open && 'bg-white/80 dark:surface-95')}
        aria-label={unread.length > 0 ? `Notifications, ${unread.length} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Bell size={18} />
        {unread.length > 0 && (
          <span className="danger-solid absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold shadow-sm">
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        /* At narrow widths a w-80 panel anchored right-0 to a bell near the
           left of the viewport hangs 168px off-screen, so below sm it anchors
           to the viewport underneath the header instead. */
        <div
          ref={panelRef}
          className="fixed inset-x-4 top-20 z-50 w-auto rounded-2xl border edge bg-white/90 p-2 backdrop-blur-xl shadow-2xl shadow-black/10 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80 dark:surface-95 dark:shadow-black/50"
          role="menu"
          aria-label="Notifications"
        >
          <div className="flex items-center justify-between border-b edge px-3 py-2.5">
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            {!confirmingClear && (
              <div className="flex items-center gap-0.5">
                {unread.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium brand-text press transition-colors hover:bg-foreground/5"
                    role="menuitem"
                  >
                    <CheckCheck size={13} />
                    Mark all read
                  </button>
                )}
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearError('')
                      setConfirmingClear(true)
                    }}
                    aria-label="Clear notifications"
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-foreground/65 press transition-colors hover:bg-foreground/5 hover:danger-text"
                    role="menuitem"
                  >
                    <Trash2 size={13} />
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>

          {confirmingClear && (
            <ClearNotificationsConfirm
              busy={clearing}
              error={clearError}
              onCancel={() => setConfirmingClear(false)}
              onConfirm={() => void clearAll()}
            />
          )}

          <NotificationsList items={items} readIds={readIds} onAcknowledge={acknowledge} />
        </div>
      )}
    </div>
  )
}
