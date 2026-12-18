import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BackgroundCanvas from '../components/layout/BackgroundCanvas';
import { JoltLogoMark } from '../assets/KineticArtwork';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });
      showToast('Welcome back to JOLT.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen text-white flex flex-col">
      <BackgroundCanvas />

      <header className="relative z-10 max-w-[1240px] w-full mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <JoltLogoMark className="w-9 h-9" />
          <span className="font-display text-2xl font-extrabold text-white">JOLT</span>
        </Link>
        <Link
          to="/register"
          className="px-4 py-2 rounded-xl text-xs font-semibold lavender-glass-soft hover:bg-white/25 transition-colors"
        >
          New to JOLT? Start for Free
        </Link>
      </header>

      <main className="relative z-10 flex-1 max-w-[1160px] w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-6 space-y-5"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full lavender-glass-soft text-xs font-semibold text-[#FFE0E9]">
            <Sparkles className="w-3.5 h-3.5 text-[#FFB7A3]" />
            Work Smarter. Live Better.
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold leading-tight">
            Return to your{' '}
            <span className="bg-gradient-to-r from-[#D9B8FF] via-[#F5A4D4] to-[#FFB7A3] bg-clip-text text-transparent">
              sunset workspace.
            </span>
          </h1>
          <p className="text-base text-[#FFE0E9]/85 max-w-md leading-relaxed">
            Sign in to access your tasks, Kanban flow, deadline calendar, and live MongoDB
            productivity telemetry.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="lg:col-span-6"
        >
          <div className="rounded-[28px] lavender-glass p-7 sm:p-10">
            <h2 className="font-display text-3xl font-bold mb-1">Sign In</h2>
            <p className="text-xs text-[#D9B8FF] mb-6">Enter your credentials to continue.</p>

            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-2xl border border-[#F5A4D4]/60 bg-[#291052]/65 text-[#FFE0E9] px-4 py-3 text-xs font-medium"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="xxxxxx@gmail.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/55 focus:outline-none focus:border-[#F5A4D4]"
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address',
                    },
                  })}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#FFB7A3]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white placeholder:text-[#D9B8FF]/55 focus:outline-none focus:border-[#F5A4D4]"
                  {...register('password', {
                    required: 'Password is required',
                  })}
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-[#FFB7A3]">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-semibold bg-gradient-to-r from-[#6735D8] via-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30 disabled:opacity-60"
              >
                {submitting ? 'Signing In...' : 'Sign In to JOLT'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
