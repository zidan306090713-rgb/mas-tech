import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useToast } from './state'
import { arabicError } from './utils'

const MIN_LENGTH = 8

function passwordError(err) {
  if (err.code === 'same_password') return 'كلمة المرور الجديدة لازم تكون مختلفة عن الحالية.'
  if (err.code === 'weak_password') return 'كلمة المرور الجديدة ضعيفة. استخدم حروف وأرقام ورموز أكتر.'
  if (err.code === 'over_request_rate_limit') return 'حاولت مرات كتير. استنى شوية وجرّب تاني.'
  return arabicError(err)
}

export default function PasswordDialog({ email, onClose }) {
  const toast = useToast()
  const dialog = useRef(null)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  const save = async () => {
    // Supabase only checks current_password when a project setting is on,
    // so sign in with it first: a wrong current password always stops here.
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: current })
    if (signInError) {
      return signInError.code === 'invalid_credentials' ? 'كلمة المرور الحالية غلط.' : passwordError(signInError)
    }
    const { error: updateError } = await supabase.auth.updateUser({ password: next, current_password: current })
    return updateError ? passwordError(updateError) : ''
  }

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (next.length < MIN_LENGTH) return setError(`كلمة المرور الجديدة لازم تكون ${MIN_LENGTH} حروف أو أكتر.`)
    if (next !== confirm) return setError('كلمة المرور الجديدة وتأكيدها مش زي بعض.')
    if (next === current) return setError('كلمة المرور الجديدة لازم تكون مختلفة عن الحالية.')

    setBusy(true)
    setError('')
    const problem = await save()
    setBusy(false)
    if (problem) return setError(problem)
    toast('كلمة المرور اتغيّرت ✓')
    onClose()
  }

  const field = (label, value, onChange, autoComplete, hint) => (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      {hint && <small className="adm-hint">{hint}</small>}
      <input type={show ? 'text' : 'password'} dir="ltr" autoComplete={autoComplete} required
        value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )

  return (
    <dialog ref={dialog} className="adm-dialog" aria-labelledby="adm-pass-title" onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}>
      <form className="adm-login" onSubmit={submit}>
        <h2 id="adm-pass-title">تغيير كلمة المرور</h2>
        {/* Lets password managers know which account to update */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        {field('كلمة المرور الحالية', current, setCurrent, 'current-password')}
        {field('كلمة المرور الجديدة', next, setNext, 'new-password', `${MIN_LENGTH} حروف أو أكتر`)}
        {field('تأكيد كلمة المرور الجديدة', confirm, setConfirm, 'new-password')}
        <label className="adm-show-pass">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          إظهار كلمات المرور
        </label>
        {error && <p className="adm-alert" role="alert">{error}</p>}
        <div className="adm-item-actions">
          <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'جاري الحفظ…' : 'حفظ'}</button>
          <button type="button" className="adm-btn" disabled={busy} onClick={onClose}>إلغاء</button>
        </div>
      </form>
    </dialog>
  )
}
