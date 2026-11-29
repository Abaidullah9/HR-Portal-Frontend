'use client'

import { Button } from '@/components/ui/button'

interface ClearNotificationsConfirmProps {
  busy: boolean
  error: string
  onCancel: () => void
  onConfirm: () => void
}

/** Inline two-step confirmation; clearing the feed cannot be undone. */
export function ClearNotificationsConfirm({
  busy,
  error,
  onCancel,
  onConfirm,
}: ClearNotificationsConfirmProps) {
  return (
    <div
      role="group"
      aria-label="Confirm clearing notifications"
      className="border-b edge px-3 py-3"
    >
      <p className="text-sm font-medium text-foreground">Clear all notifications?</p>
      <p className="mt-1 text-xs text-foreground/65">They are removed for good.</p>

      {error && (
        <p role="alert" className="mt-2 text-xs danger-text">
          {error}
        </p>
      )}

      <div className="mt-3 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          role="menuitem"
          autoFocus
          onClick={onCancel}
          disabled={busy}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          role="menuitem"
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? 'Clearing…' : 'Clear all'}
        </Button>
      </div>
    </div>
  )
}
