import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { loginSuccess } from '../store/authSlice';
import { login } from '../api/auth';
import { persistAuth } from '../utils/authCookies';
import { getTenantSlug } from '../utils/tenant';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const tenantSlug = getTenantSlug();

  if (!tenantSlug) {
    return (
      <div className="flex justify-center items-center h-screen bg-sidebar">
        <div className="w-full max-w-sm px-6">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-custom text-center">
            <h1 className="text-2xl font-bold font-heading text-text mb-4">No Organization Found</h1>
            <p className="text-text text-sm mb-6">
              Access your organization&apos;s login page, or create a new one.
            </p>
            <button
              onClick={() => navigate('/register')}
              className="w-full px-4 py-2 bg-primary hover:bg-primary-hover text-primary-foreground border border-border font-semibold rounded-lg transition-colors"
            >
              Create Organization
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await login(email, password, tenantSlug);
      if (response.success) {
        dispatch(loginSuccess(response.data));
        persistAuth(response.data);
        navigate('/');
      } else {
        setError(response.error.message);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Login failed');
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen v-screen bg-sidebar">
      <div className="w-full max-w-sm px-6">
        <div className="bg-card border border-border rounded-3xl p-8 shadow-custom">
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-bold font-heading text-text">Admin Dashboard</h1>
            <p className="text-sm text-text mt-2 opacity-60">{tenantSlug}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full px-4 py-2 border border-border rounded-lg bg-surface text-text placeholder-text focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Password"
                required
                className="w-full px-4 py-2 pr-12 border border-border rounded-lg bg-surface text-text placeholder-text focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text hover:text-text transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

            {error && <p className="text-text text-sm mt-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 mt-4 bg-primary hover:bg-primary-hover text-primary-foreground border border-border font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/register')}
              className="w-full px-4 py-2 mt-2 bg-primary hover:bg-primary-hover text-primary-foreground border border-border font-semibold rounded-lg transition-colors"
            >
              Create New Account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
