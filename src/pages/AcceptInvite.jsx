import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff } from 'lucide-react';
import { checkInvite, acceptInvite } from '../api/users';
import { loginSuccess } from '../store/authSlice';
import { persistAuth } from '../utils/authCookies';
import { normalizeUser } from '../services/sdkHelpers';
import { syncSdkTokens } from '../services/sdk';

const ERROR_MESSAGES = {
  INVITE_ALREADY_USED: 'This invite link has already been used.',
  INVITE_EXPIRED: 'This invite link has expired. Please ask for a new one.',
  INVALID_TOKEN: 'This invite link is invalid.',
};

const parseTokenExpiry = (token) => {
  try {
    const seg = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(seg));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

const AcceptInvite = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [checkState, setCheckState] = useState('loading'); // loading | error | ready
  const [checkError, setCheckError] = useState('');
  const [invite, setInvite] = useState(null);

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const verify = async () => {
      const response = await checkInvite(token);
      if (response.success && response.data) {
        setInvite(response.data);
        setCheckState('ready');
      } else {
        const code = response.error?.code ?? response.error;
        setCheckError(ERROR_MESSAGES[code] ?? 'This invite link is invalid or has expired.');
        setCheckState('error');
      }
    };
    verify();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!invite.isExistingUser && !name.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (password.length < 8) {
      setSubmitError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await acceptInvite(token, password, invite.isExistingUser ? undefined : name.trim());
      if (response.success && response.data) {
        const { user, tokens } = response.data;
        const expiresAt = parseTokenExpiry(tokens.accessToken) ?? Date.now() + 15 * 60 * 1000;
        const normalizedUserData = normalizeUser(user);
        syncSdkTokens(tokens.accessToken, tokens.refreshToken, expiresAt);
        persistAuth({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, expiresAt, user: normalizedUserData });
        dispatch(loginSuccess({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, expiresAt, user: normalizedUserData }));
        navigate('/');
      } else {
        const code = response.error?.code ?? response.error;
        setSubmitError(ERROR_MESSAGES[code] ?? response.error ?? 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setSubmitError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkState === 'loading') {
    return (
      <div className="flex justify-center items-center h-screen bg-sidebar">
        <p className="text-text opacity-60">Verifying invite…</p>
      </div>
    );
  }

  if (checkState === 'error') {
    return (
      <div className="flex justify-center items-center h-screen bg-sidebar">
        <div className="w-full max-w-sm px-6">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-custom text-center">
            <h1 className="text-2xl font-bold font-heading text-text mb-3">Invite Invalid</h1>
            <p className="text-sm text-text opacity-60 mb-6">{checkError}</p>
            <button
              onClick={() => navigate('/login')}
              className="w-full px-4 py-2 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold rounded-lg transition-colors"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center h-screen bg-sidebar">
      <div className="w-full max-w-sm px-6">
        <div className="bg-card border border-border rounded-3xl p-8 shadow-custom">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold font-heading text-text">Join the team</h1>
            {invite.isExistingUser ? (
              <p className="text-sm text-text mt-2 opacity-60">
                Welcome back{invite.existingName ? `, ${invite.existingName}` : ''}! Enter your password to accept the invite.
              </p>
            ) : (
              <p className="text-sm text-text mt-2 opacity-60">
                You&apos;ve been invited as <strong>{invite.role}</strong>. Set up your account to get started.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <input
                type="email"
                value={invite.email}
                readOnly
                className="w-full px-4 py-2 rounded-lg border border-border bg-surface text-text opacity-60 cursor-not-allowed"
              />
            </div>

            {!invite.isExistingUser && (
              <div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            )}

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 8 characters)"
                className="w-full px-4 py-2 rounded-lg border border-border bg-background text-text focus:outline-none focus:ring-2 focus:ring-primary pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {submitError && (
              <p className="text-sm text-red-500">{submitError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-2 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              {submitting ? 'Setting up account…' : 'Accept Invite'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AcceptInvite;
