import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function Modal({
  title,
  onClose,
  children,
  drawer = false,
  kicker,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  drawer?: boolean
  kicker?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null),
    titleId = useId()
  useEffect(() => {
    const el = ref.current,
      overflow = document.body.style.overflow
    el?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el?.close()
      document.body.style.overflow = overflow
    }
  }, [])
  return (
    <dialog
      className={drawer ? 'drawer' : 'modal'}
      ref={ref}
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect()
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose()
        }
      }}
    >
      <div className="dialog-head">
        <div>
          {kicker}
          <h2 id={titleId}>{title}</h2>
        </div>
        <button autoFocus className="icon-button" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
