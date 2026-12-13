import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

/* ===== Аватар с первой буквой email ===== */

function Avatar({ email, size = 36 }) {
  const initial = (email || '?')[0].toUpperCase()
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden="true"
    >
      {initial}
    </div>
  )
}

/* ===== Выпадающее меню аккаунта ===== */

export function AccountMenu({ email, onLogout }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="avatar-btn"
        aria-label="Аккаунт"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar email={email} />
      </button>

      {open && (
        <Dialog open={true} onOpenChange={(v) => !v && setOpen(false)}>
          <DialogContent position="bottom" className="account-menu--sheet" onOpenChange={() => setOpen(false)}>
            <div className="account-menu">
              <div className="account-menu-header">
                <Avatar email={email} size={48} />
                <div className="account-menu-email">{email}</div>
              </div>
              <div className="account-menu-actions">
                <Button variant="outline" className="account-menu-btn" onClick={() => setOpen(false)}>
                  Закрыть
                </Button>
                <Button variant="destructive" className="account-menu-btn" onClick={onLogout}>
                  Выйти
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
