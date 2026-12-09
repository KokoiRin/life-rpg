import { useEffect } from 'react'
import { CheckCircle2, X } from 'lucide-react'
export function Toast({
  toast,
  dismiss,
}: {
  toast: { id: string; message: string } | null
  dismiss: () => void
}) {
  useEffect(() => {
    if (toast) {
      const timer = window.setTimeout(dismiss, 3200)
      return () => clearTimeout(timer)
    }
  }, [toast, dismiss])
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast">
          <CheckCircle2 size={16} />
          {toast.message}
          <button onClick={dismiss} aria-label="关闭提示">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
