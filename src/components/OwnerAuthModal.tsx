import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { AlertCircle, Lock, LogOut, ShieldCheck, X } from 'lucide-react';
import { auth, FIREBASE_PROJECT_ID, googleProvider, PRIMARY_OWNER_EMAIL } from '../firebase';

interface OwnerAuthModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: User | null;
  isOwner: boolean;
  authChecked: boolean;
  onEnterDashboard: () => void;
}

export function OwnerAuthModal({
  open,
  onClose,
  currentUser,
  isOwner,
  authChecked,
  onEnterDashboard,
}: OwnerAuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [unauthorizedHost, setUnauthorizedHost] = useState('');

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    setUnauthorizedHost('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: string }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        setUnauthorizedHost(window.location.hostname);
        setErrorMsg(
          `This preview domain (${window.location.hostname}) is not yet in Firebase Authorized Domains for project "${FIREBASE_PROJECT_ID}".`
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Sign-in popup was closed before completing login.');
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          `Google Sign-In is disabled in Firebase Console for "${FIREBASE_PROJECT_ID}". Enable Google under Authentication → Sign-in method.`
        );
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to complete sign-in.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await signOut(auth);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close owner login dialog"
          className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="owner-auth-title" className="font-display text-lg font-bold text-slate-950">
              Owner Portal Access
            </h2>
            <p className="text-xs text-slate-500">
              Firebase Project: {FIREBASE_PROJECT_ID}
            </p>
          </div>
        </div>

        {!authChecked ? (
          <p className="mt-6 text-sm text-slate-600">Checking authentication status...</p>
        ) : currentUser && isOwner ? (
          <div className="mt-6 space-y-5">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-950">Verified Owner</p>
                <p className="text-xs text-emerald-800 mt-0.5">{currentUser.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onEnterDashboard}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors min-h-[44px]"
              >
                Open Owner Dashboard
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={loading}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[44px]"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : currentUser && !isOwner ? (
          <div className="mt-6 space-y-5">
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div className="text-xs text-red-900 space-y-1">
                <p className="font-semibold text-sm">Access Restricted to Owner Only</p>
                <p>
                  Signed in as <span className="font-mono">{currentUser.email}</span>, which is
                  not authorized to edit Bhardwaj Brothers Tech Hub.
                </p>
                <p className="text-red-800">
                  Authorized owner account: <span className="font-mono">{PRIMARY_OWNER_EMAIL}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out and Switch Account</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with the authorized owner Google account ({PRIMARY_OWNER_EMAIL}) to edit
              courses, projects, GameZone links, Dabhra contact details, and view student
              inquiries.
            </p>

            {errorMsg && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
                <p className="font-semibold">{errorMsg}</p>
                {unauthorizedHost && (
                  <p className="text-amber-900">
                    Open Firebase Console → <span className="font-semibold">{FIREBASE_PROJECT_ID}</span> → Authentication → Settings → Authorized domains, and add{' '}
                    <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">
                      {unauthorizedHost}
                    </code>
                    .
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors min-h-[44px]"
            >
              {loading ? 'Connecting to Google...' : 'Sign In with Google (Owner Only)'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
