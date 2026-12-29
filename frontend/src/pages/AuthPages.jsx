import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Lock, User, Eye, EyeOff, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AuroraBackground, EASE_OUT_EXPO } from '../animations/motionPrimitives';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

function AuthShell({ title, subtitle, children, footer }) {
  const { apiOnline, enterDemoSandbox } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      <AuroraBackground intensity="subtle" />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        className="w-full max-w-md space-y-6"
      >
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>

        {!apiOnline && (
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 backdrop-blur-xl p-4 flex items-start gap-3 text-xs text-amber-100">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="font-medium">Backend API is currently offline.</p>
              <p className="text-amber-200/80">Real login requires the Express + PostgreSQL server running. You can explore every builder, template, and editor screen in Demo Sandbox mode right now.</p>
              <button
                onClick={() => {
                  enterDemoSandbox();
                  navigate('/dashboard');
                }}
                className="inline-flex items-center gap-1.5 text-amber-200 font-semibold underline hover:text-white pt-1"
              >
                Enter Demo Sandbox <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        <div className="glass-panel-strong rounded-3xl p-7 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-white">{title}</h1>
            <p className="text-sm text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>

        {footer && <div className="text-center text-xs text-slate-400">{footer}</div>}
      </motion.div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, enterDemoSandbox } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Welcome back to PORTIFY!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your portfolios and analytics"
      footer={
        <>
          Don’t have an account?{' '}
          <Link to="/signup" className="text-violet-300 hover:text-white font-medium">Create one free</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Email address</label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="glass-input pl-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">Password</label>
            <Link to="/forgot-password" className="text-[11px] text-violet-300 hover:text-white">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="glass-input pl-10 pr-10"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="relative py-1">
        <div className="border-t border-white/[0.08]" />
        <span className="absolute left-1/2 -translate-x-1/2 -top-2 bg-[#111626] px-3 text-[11px] text-slate-500">or</span>
      </div>

      <button
        type="button"
        onClick={() => {
          enterDemoSandbox();
          navigate('/dashboard');
        }}
        className="btn-glass w-full py-2.5 text-xs"
      >
        <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> Explore Interactive Demo Sandbox
      </button>
    </AuthShell>
  );
}

export function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await signup(fullName, email, password);
      toast.success(res.message || 'Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Could not create account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your PORTIFY account"
      subtitle="Build and publish your professional identity in minutes"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-violet-300 hover:text-white font-medium">Sign in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Full name</label>
          <div className="relative">
            <User className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Aarav Mehta" className="glass-input pl-10" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Email address</label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" className="glass-input pl-10" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Password</label>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 chars, 1 uppercase, 1 number" className="glass-input pl-10" />
          </div>
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Creating account...' : 'Create Account'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.auth.forgotPassword(email);
      setSent(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email to receive a secure reset link"
      footer={<Link to="/login" className="text-violet-300 hover:text-white">Back to login</Link>}
    >
      {sent ? (
        <div className="text-center space-y-3 py-4">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
          <p className="text-sm text-slate-200">If an account matches <span className="font-semibold text-white">{email}</span>, a password reset link has been sent.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" className="glass-input" />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = params.get('token') || '';
    setLoading(true);
    try {
      await api.auth.resetPassword({ token, password });
      toast.success('Password reset! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters with an uppercase letter and number">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="glass-input" />
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState('idle');
  const toast = useToast();

  const verify = async () => {
    setStatus('loading');
    try {
      await api.auth.verifyEmail(params.get('token') || '');
      setStatus('done');
      toast.success('Email verified!');
    } catch (err) {
      setStatus('error');
      toast.error(err.message);
    }
  };

  return (
    <AuthShell title="Verify your email" subtitle="Confirm your email address to unlock publishing">
      <div className="text-center space-y-4">
        {status === 'done' ? (
          <>
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <p className="text-sm text-emerald-200">Email verified successfully!</p>
            <Link to="/dashboard" className="btn-primary w-full py-2.5">Go to Dashboard</Link>
          </>
        ) : (
          <button onClick={verify} disabled={status === 'loading'} className="btn-primary w-full py-3">
            {status === 'loading' ? 'Verifying...' : 'Confirm Verification'}
          </button>
        )}
      </div>
    </AuthShell>
  );
}
