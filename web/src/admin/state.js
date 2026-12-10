import { createContext, useContext, useEffect } from 'react'

// ---------- Unsaved changes tracking ----------

const dirtyKeys = new Set()

// Mark a form/card as having unsaved changes while `isDirty` is true.
export function useDirtyFlag(key, isDirty) {
  useEffect(() => {
    if (isDirty) dirtyKeys.add(key)
    else dirtyKeys.delete(key)
    return () => dirtyKeys.delete(key)
  }, [key, isDirty])
}

export const hasUnsaved = () => dirtyKeys.size > 0

// true = OK to leave the current screen
export const confirmLeave = () =>
  !hasUnsaved() || window.confirm('فيه تعديلات لسه ما اتحفظتش. تكمّل من غير حفظ؟')

// ---------- Toasts ----------

export const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

// ---------- Shallow compare for "is this form changed?" ----------

export const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b)
