import { useEffect, useState } from 'react';
import { ArrowLeft, Check, LogOut, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { HERO_IMAGE } from '../data/destinations';
import { LegalTab } from './LegalPage';
import { SafeImage } from './SafeImage';

interface AuthAccountPageProps {
  savedCount: number;
  tripsCount: number;
  onBack: () => void;
  onOpenLegal: (tab: LegalTab) => void;
  onOpenTrips: () => void;
  onOpenSaved: () => void;
}

function readableAuthError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('auth/operation-not-allowed')) {
    return 'Email & password sign-in is not yet enabled in Firebase Console. Use Continue with Google below, or enable Email/Password under Authentication → Sign-in method.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before completing.';
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return 'Incorrect email or password.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'An account already exists for this email. Switch to Sign In.';
  }
  if (msg.includes('auth/weak-password')) {
    return 'Please choose a password of at least 6 characters.';
  }
  if (msg.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  return 'Could not complete request. Please try again.';
}

export function AuthAccountPage({
  savedCount,
  tripsCount,
  onBack,
  onOpenLegal,
  onOpenTrips,
  onOpenSaved,
}: AuthAccountPageProps) {
  const {
    user,
    profile,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendResetEmail,
    resendVerification,
    saveProfileChanges,
    signOutUser,
  } = useAuth();

  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeBase, setHomeBase] = useState('');
  const [editName, setEditName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName || '');
      setHomeBase(profile.homeBase || '');
    }
  }, [profile]);

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(readableAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (authTab === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    setBusy(true);
    try {
      if (authTab === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(name, email, password);
        setNotice(
          'Account created. Check your inbox for a verification email to sync saved stays and bookings.'
        );
      }
      setPassword('');
    } catch (err) {
      setError(readableAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError('');
    setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter your email address first to receive a reset link.');
      return;
    }
    setBusy(true);
    try {
      await sendResetEmail(email);
      setNotice('Password reset link sent to your email.');
    } catch (err) {
      setError(readableAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (editName.trim().length < 1) {
      setError('Display name cannot be empty.');
      return;
    }
    setBusy(true);
    try {
      await saveProfileChanges(editName, homeBase);
      setNotice('Profile saved to your account.');
    } catch (err) {
      setError(readableAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-white text-[#111315]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#111315] hover:text-[#1D4ED8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Wayfare</span>
          </button>

          <span className="font-display text-lg font-semibold tracking-tight">
            Wayfare<span className="text-[#1D4ED8]">.</span>
          </span>
        </div>
      </header>

      <main className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 md:py-16">
        {user ? (
          <div className="max-w-[680px] mx-auto space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-neutral-200">
              <div className="flex items-center gap-4 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={profile?.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border border-neutral-200"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#111315] text-[#DDF25F] font-display text-xl font-semibold flex items-center justify-center shrink-0">
                    {(profile?.displayName || user.email || 'W')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="font-display text-2xl font-medium tracking-tight truncate">
                    {profile?.displayName || 'Wayfare Traveller'}
                  </h1>
                  <p className="text-sm text-[#5A626D] truncate">{user.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-neutral-200 text-xs font-medium text-[#111315] hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {!user.emailVerified && (
              <div className="p-4 rounded-2xl bg-[#F4F5F6] border border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 text-[#111315]">
                  <MailCheck className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
                  <span>
                    Verify your email address to enable cloud syncing across devices.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void resendVerification().then(() =>
                      setNotice('Verification email sent.')
                    );
                  }}
                  className="text-xs font-semibold underline underline-offset-4 text-[#111315] cursor-pointer"
                >
                  Resend email
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={onOpenTrips}
                className="p-5 rounded-2xl border border-neutral-200 text-left hover:border-[#111315] transition-colors cursor-pointer"
              >
                <span className="text-xs text-[#5A626D]">Upcoming Bookings</span>
                <span className="block mt-1 font-display text-3xl font-medium tabular-nums">
                  {tripsCount}
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenSaved}
                className="p-5 rounded-2xl border border-neutral-200 text-left hover:border-[#111315] transition-colors cursor-pointer"
              >
                <span className="text-xs text-[#5A626D]">Saved Shortlist</span>
                <span className="block mt-1 font-display text-3xl font-medium tabular-nums">
                  {savedCount}
                </span>
              </button>
            </div>

            <form
              onSubmit={handleProfileSave}
              className="space-y-4 pt-4 border-t border-neutral-200"
            >
              <h2 className="font-display text-lg font-medium">
                Profile Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#5A626D]">
                    Display Name
                  </span>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={80}
                    className="h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#5A626D]">
                    Home City
                  </span>
                  <input
                    type="text"
                    value={homeBase}
                    onChange={(e) => setHomeBase(e.target.value)}
                    maxLength={80}
                    placeholder="Zurich, Lagos, Singapore..."
                    className="h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="inline-flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
                  <Check className="w-3.5 h-3.5" />
                  <span>{notice}</span>
                </p>
              )}

              <div>
                <button
                  type="submit"
                  disabled={busy || !user.emailVerified}
                  className="h-11 px-6 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>

            <div className="pt-6 border-t border-neutral-200 flex flex-wrap gap-5 text-xs text-[#5A626D]">
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="hover:text-[#111315] underline underline-offset-4 cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="hover:text-[#111315] underline underline-offset-4 cursor-pointer"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('cancellation')}
                className="hover:text-[#111315] underline underline-offset-4 cursor-pointer"
              >
                Cancellation Policy
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Editorial visual column on desktop */}
            <div className="hidden lg:block lg:col-span-6 relative min-h-[540px] rounded-3xl overflow-hidden bg-[#1a1d21]">
              <SafeImage
                src={HERO_IMAGE}
                alt="Sunlit alpine peaks and white canvas yurts"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15"
              />
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <p className="font-display text-3xl font-medium tracking-tight leading-tight">
                  Keep every stay and itinerary in one place.
                </p>
                <p className="mt-2.5 text-sm text-white/80 max-w-md">
                  Sign in to sync your saved shortlist, access booking references
                  across devices, and manage upcoming trips.
                </p>
              </div>
            </div>

            {/* Clean Sign In / Sign Up form column */}
            <div className="lg:col-span-6 flex flex-col justify-center max-w-[460px] w-full mx-auto">
              <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#111315]">
                {authTab === 'signin' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="mt-2 text-sm text-[#5A626D]">
                {authTab === 'signin'
                  ? 'Sign in to access your saved stays and reservations.'
                  : 'Join Wayfare to sync shortlists and manage bookings.'}
              </p>

              {/* Mode toggle */}
              <div className="mt-6 grid grid-cols-2 p-1 rounded-full bg-[#F4F5F6]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signin');
                    setError('');
                    setNotice('');
                  }}
                  className={`h-10 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    authTab === 'signin'
                      ? 'bg-white text-[#111315] shadow-sm'
                      : 'text-[#5A626D]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setError('');
                    setNotice('');
                  }}
                  className={`h-10 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    authTab === 'signup'
                      ? 'bg-white text-[#111315] shadow-sm'
                      : 'text-[#5A626D]'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Primary Google Sign-In button */}
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogle()}
                className="mt-6 w-full h-12 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#111315] flex items-center justify-center gap-3 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.28a12 12 0 0 0 0 10.76l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="my-6 flex items-center gap-3 text-xs text-[#848C96]">
                <span className="h-px flex-1 bg-neutral-200" />
                <span>or use email</span>
                <span className="h-px flex-1 bg-neutral-200" />
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
                {authTab === 'signup' && (
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-[#111315]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#111315]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#111315]">
                    Password
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                  />
                </label>

                {authTab === 'signin' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => void handleReset()}
                      className="text-xs font-medium text-[#5A626D] hover:text-[#111315] underline underline-offset-4 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {error && (
                  <p role="alert" className="text-xs text-red-700 font-medium leading-relaxed">
                    {error}
                  </p>
                )}
                {notice && (
                  <p role="status" className="text-xs text-emerald-800 font-medium leading-relaxed">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-12 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {busy
                    ? 'Please wait...'
                    : authTab === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-[#6B7280] leading-relaxed">
                By continuing, you agree to our{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="underline underline-offset-4 text-[#111315] cursor-pointer"
                >
                  Terms
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="underline underline-offset-4 text-[#111315] cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
