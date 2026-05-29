import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { register } from '../api/auth';
import { buildTenantLoginUrl } from '../utils/tenant';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (!organization.trim()) {
      setError('Organization Name is required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const response = await register(email, password, organization, name);
      if (response.success) {
        window.location.href = buildTenantLoginUrl(response.data.tenantSlug);
      } else {
        setError(response.error?.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-background">
      <div className="w-full max-w-sm px-6">
        <div className="bg-card border border-border rounded-3xl p-8 shadow-custom">
          <div className="mb-10 text-center">
            <div className="mx-auto mb-6 h-16 w-32 rounded-2xl bg-surface border border-border" />
            <h1 className="text-3xl font-bold font-heading text-text">Create an Organization</h1>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                required
                className="w-full px-4 py-2 border border-border rounded-lg bg-surface text-text placeholder-text focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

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

            <div>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Organization Name"
                required
                className="w-full px-4 py-2 border border-border rounded-lg bg-surface text-text placeholder-text focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Confirm Password"
                required
                className="w-full px-4 py-2 pr-12 border border-border rounded-lg bg-surface text-text placeholder-text focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text hover:text-text transition-colors"
                aria-label="Toggle password visibility"
              >
                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

            {error && <p className="text-text text-sm mt-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 mt-4 bg-accent text-text font-semibold rounded-lg border border-border hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full px-4 py-2 mt-2 bg-surface text-text font-semibold rounded-lg border border-border hover:bg-muted transition-colors"
            >
              Back to Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
