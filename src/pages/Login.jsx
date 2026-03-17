import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { Input } from '../components/shared/Input';
import useAuthStore from '../store/authStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Hardcoded local account
      if (email === 'shivsr2006@gmail.com' && password === '2812') {
        useAuthStore.setState({
          user: { id: 'shiv', email: 'shivsr2006@gmail.com' },
          profile: {
            id: 'shiv',
            name: 'Shiv',
            user_type: 'professional',
            email: 'shivsr2006@gmail.com',
            profile_data: { age: 22, salary: 800000, city: 'India', employerType: 'salaried' },
          },
          userType: 'professional',
          loading: false,
          session: { user: { id: 'shiv' } },
        });
        navigate('/dashboard');
        return;
      }
      await signIn(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Demo mode - skip auth
  const handleDemoMode = () => {
    useAuthStore.setState({
      user: { id: 'demo', email: 'demo@rupeeradar.app' },
      profile: {
        id: 'demo',
        name: 'Demo User',
        user_type: 'professional',
        email: 'demo@rupeeradar.app',
        profile_data: { age: 28, salary: 1200000, city: 'Mumbai', employerType: 'salaried' },
      },
      userType: 'professional',
      loading: false,
      session: { user: { id: 'demo' } },
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left Panel - Hero */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 text-center text-white max-w-lg">
          <h1 className="text-5xl font-bold mb-8">RupeeRadar</h1>
          <p className="text-xl text-white/80">
            Track your wealth. Plan your future.
          </p>
        </div>
        {/* Decorative circles */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 animate-pulse" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-white/5" />
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <span className="text-2xl font-bold gradient-text">RupeeRadar</span>
          </div>

          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Welcome back
          </h2>
          <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>
            Sign in to track your financial journey
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email"
              type="email"
              icon={Mail}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 p-1"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          <div className="mt-4">
            <Button
              variant="secondary"
              className="w-full"
              size="lg"
              onClick={handleDemoMode}
            >
              🚀 Try Demo Mode
            </Button>
          </div>

          <div className="mt-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-500 font-medium hover:underline">
              Sign up free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
