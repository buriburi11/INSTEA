import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Info, ShieldCheck } from 'lucide-react'
import insteaLogo from '../../assets/instea-logo.svg'
import { saveStaffSession } from '../../services/staffSessionService.js'
import './StaffLogin.css'

export default function StaffLogin() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [sessionError, setSessionError] = useState('')
  const resetDialogRef = useRef(null)
  const forgotButtonRef = useRef(null)

  function handleSubmit(event) {
    event.preventDefault()

    // Demo only. No credentials are checked or stored.
    if (!saveStaffSession()) {
      setSessionError('We couldn’t start your preview session. Allow session storage in your browser and try again.')
      return
    }
    event.currentTarget.reset()
    const destination = typeof state?.from === 'string' && /^\/admin(?:\/|$)/.test(state.from) ? state.from : '/admin'
    navigate(destination, { replace: true })
  }

  return (
    <main className="staff-login">
      <section
        className="staff-login__card"
        aria-labelledby="staff-login-title"
      >
        <div className="staff-login__brand">
          <img src={insteaLogo} alt="INSTEA" />
          <span>Staff console</span>
        </div>

        {/* Replace this demo notice when real authentication is added. */}
        <div className="staff-login__notice" id="staff-login-demo">
          <Info size={20} aria-hidden="true" />
          <p>
            Mock staff sign-in. Use sample details, not a real password.
            This starts a preview session without verifying credentials.
          </p>
        </div>

        <h1 id="staff-login-title">Staff sign in</h1>
        <p className="staff-login__intro">
          Authorized INSTEA team members only.
        </p>

        {state?.signInRequired && <p className="staff-login__intro" role="status">Please sign in to access the staff console.</p>}
        {sessionError && <p className="staff-login__intro" role="alert">{sessionError}</p>}

        <form
          onSubmit={handleSubmit}
          aria-describedby="staff-login-demo"
        >
          <p className="staff-login__required-note">* indicates required.</p>
          <div className="staff-login__field">
            <label htmlFor="staff-email">Work email <span aria-hidden="true">*</span></label>
            <input
              id="staff-email"
              name="email"
              type="email"
              autoComplete="off"
              placeholder="staff@example.com"
              required
            />
          </div>

          <div className="staff-login__field">
            <div className="staff-login__label-row">
              <label htmlFor="staff-password">Password <span aria-hidden="true">*</span></label>
              <button
                type="button"
                className="staff-login__forgot"
                ref={forgotButtonRef}
                aria-haspopup="dialog"
                aria-controls="staff-password-help"
                onClick={() => resetDialogRef.current?.showModal()}
              >
                Forgot password?
              </button>
            </div>

            <input
              id="staff-password"
              name="password"
              type="password"
              autoComplete="off"
              required
            />
          </div>

          <button type="submit" className="staff-login__submit">
            <ShieldCheck size={20} aria-hidden="true" />
            Sign in
          </button>
        </form>

        <Link to="/" className="staff-login__back">
          Back to customer site
        </Link>
      </section>
      <dialog
        ref={resetDialogRef}
        id="staff-password-help"
        className="staff-login__reset-dialog"
        aria-labelledby="staff-password-help-title"
        aria-describedby="staff-password-help-description"
        onClose={() => forgotButtonRef.current?.focus()}
      >
        <h2 id="staff-password-help-title">Trouble signing in?</h2>
        <p id="staff-password-help-description">
          If you’ve forgotten your password or cannot access your account,
          please contact an Admin or Manager for help.
        </p>
        <button
          type="button"
          className="staff-login__submit"
          autoFocus
          onClick={() => resetDialogRef.current?.close()}
        >
          Close
        </button>
      </dialog>
    </main>
  )
}
