import { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  CheckSquare,
  CalendarDays,
  TrendingUp,
  RefreshCw,
  Sun,
  Moon,
  Menu,
  X,
  Check,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import BackgroundCanvas from '../components/layout/BackgroundCanvas';
import { JoltLogoMark } from '../assets/KineticArtwork';
import FloatingDashboard3D from '../components/ui/FloatingDashboard3D';

const JoltStudioScene3D = lazy(() => import('../components/ui/JoltStudioScene3D'));

const FEATURE_CARDS = [
  {
    title: 'Smart Task Management',
    description:
      'Capture tasks with priorities, categories, deadlines, and instant search across your workspace.',
    icon: CheckSquare,
    iconBg: 'from-[#9748F5] to-[#6735D8]',
  },
  {
    title: 'Beautiful Calendar View',
    description:
      'Visualize monthly deadlines at a glance with overdue highlights and day-by-day planning.',
    icon: CalendarDays,
    iconBg: 'from-[#F5A4D4] to-[#FFB7A3]',
  },
  {
    title: 'Track Progress',
    description:
      'Real-time completion rings, weekly productivity trends, and priority/category analytics.',
    icon: TrendingUp,
    iconBg: 'from-[#6735D8] to-[#F5A4D4]',
  },
  {
    title: 'Seamless Sync',
    description:
      'Every Kanban move, status update, and deadline change persists instantly to MongoDB.',
    icon: RefreshCw,
    iconBg: 'from-[#FFB7A3] to-[#9748F5]',
  },
];

const PRICING_TIERS = [
  {
    name: 'Personal Studio',
    price: '$0',
    period: 'forever',
    highlight: false,
    points: [
      'Unlimited tasks & categories',
      '4-stage drag-and-drop Kanban board',
      'Monthly calendar & overdue alerts',
      'Real-time productivity analytics',
    ],
  },
  {
    name: 'Jolt Pro',
    price: '$9',
    period: 'per month',
    highlight: true,
    points: [
      'Everything in Personal Studio',
      'Priority deadline intelligence',
      'Advanced weekly velocity trends',
      'Multi-device instant MongoDB sync',
    ],
  },
];

const FAQS = [
  {
    q: 'Is JOLT connected to a real database?',
    a: 'Yes. Every registration, task, Kanban transition, calendar deadline, and analytics metric is persisted in MongoDB through a secured Express REST API.',
  },
  {
    q: 'How is my workspace data protected?',
    a: 'Passwords are hashed with bcrypt, API routes are guarded with JWT authentication, and every query enforces strict user ownership checks.',
  },
  {
    q: 'Does JOLT work on mobile and tablet screens?',
    a: 'Yes. Both the sunset studio landing page and the internal lavender-glass workspace adapt cleanly across desktop, laptop, tablet, and mobile viewports.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { isDay, toggleTheme } = useTheme();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div id="home" className="relative min-h-screen text-white overflow-x-hidden">
      <BackgroundCanvas />

      {/* Top Glass Navigation Bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 pt-4">
        <div className="max-w-[1360px] mx-auto rounded-2xl lavender-glass-soft px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <JoltLogoMark className="w-9 h-9" />
            <span className="font-display text-xl font-extrabold tracking-tight text-white">
              JOLT
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#FFE0E9]/90">
            <a href="#home" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/25 transition-colors"
              title={isDay ? 'Switch to Sunset Dusk' : 'Switch to Lavender Daylight'}
              aria-label="Toggle theme"
            >
              {isDay ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#FFB7A3]" />}
            </button>

            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#6735D8] via-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30 hover:opacity-95 transition-opacity"
            >
              {isAuthenticated ? 'Open App' : 'Get Started'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              className="md:hidden p-2 rounded-xl bg-white/15 border border-white/25"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="md:hidden max-w-[1360px] mx-auto mt-2 rounded-2xl lavender-glass p-4 flex flex-col gap-2 text-sm font-medium"
            >
              {['Home', 'Features', 'About', 'Pricing', 'FAQ'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  onClick={() => setMobileNavOpen(false)}
                  className="px-3 py-2 rounded-xl hover:bg-white/15"
                >
                  {item}
                </a>
              ))}
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="mt-1 text-center py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4]"
              >
                {isAuthenticated ? 'Open App' : 'Get Started'}
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-10 pb-14 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-5 space-y-7 relative z-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full lavender-glass-soft text-xs font-semibold text-[#FFE0E9]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FFB7A3]" />
              <span>Work Smarter. Live Better.</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="space-y-3.5"
            >
              <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.25rem] font-extrabold leading-[1.04] tracking-tight text-white">
                Jolt Your{' '}
                <span className="bg-gradient-to-r from-[#D9B8FF] via-[#F5A4D4] to-[#FFB7A3] bg-clip-text text-transparent">
                  Productivity.
                </span>
              </h1>
              <p className="font-display text-xl sm:text-2xl font-semibold text-[#FFE0E9]">
                Plan. Organize. Achieve.
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="text-base sm:text-[17px] text-[#FFE0E9]/85 leading-relaxed max-w-lg"
            >
              A smart, beautiful and intuitive productivity platform to manage your tasks, track
              progress and stay ahead — effortlessly.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="pt-2"
            >
              <Link
                to="/register"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-sm sm:text-base font-semibold bg-gradient-to-r from-[#6735D8] via-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/35 hover:scale-[1.03] hover:brightness-110 transition-all"
              >
                <span>Start for Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>

          {/* Right Hero Column — 3D Studio Scene + Floating Translucent Lavender Dashboard */}
          <div className="lg:col-span-7 relative min-h-[460px] sm:min-h-[540px] flex items-center justify-center">
            {/* Full 3D WebGL Environment behind & beside the floating dashboard */}
            <div className="absolute inset-0 -inset-x-6 -inset-y-6 z-0">
              <Suspense fallback={null}>
                <JoltStudioScene3D />
              </Suspense>
            </div>

            {/* Translucent Floating 3D Dashboard Interface */}
            <div className="relative z-10 w-full">
              <FloatingDashboard3D />
            </div>
          </div>
        </div>

        {/* PART 4 — BOTTOM 4 TRANSLUCENT FEATURE CARDS */}
        <section id="features" className="pt-14 sm:pt-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURE_CARDS.map(({ title, description, icon: Icon, iconBg }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -6, scale: 1.01 }}
                className="rounded-3xl lavender-glass p-6 transition-all"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${iconBg} flex items-center justify-center shadow-glass-sm border border-white/40 mb-5`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h2 className="font-display text-lg font-bold text-white mb-2">{title}</h2>
                <p className="text-xs sm:text-sm text-[#FFE0E9]/80 leading-relaxed">
                  {description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          className="rounded-[32px] lavender-glass p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold uppercase tracking-widest text-[#FFB7A3]">
              About JOLT
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Designed like a calm sunset studio, engineered on the MERN stack.
            </h2>
            <p className="text-sm sm:text-base text-[#FFE0E9]/85 leading-relaxed">
              JOLT unites an atmospheric lavender-glass workspace with real MongoDB persistence,
              JWT security, drag-and-drop Kanban boards, monthly deadline calendars, and live
              productivity telemetry.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {[
              { label: 'Core Views', value: '6 Modules' },
              { label: 'Kanban Stages', value: '4 Columns' },
              { label: 'Auth Security', value: 'JWT + Bcrypt' },
              { label: 'Database', value: 'MongoDB' },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-[#291052]/40 border border-white/20 p-4">
                <span className="block text-[11px] text-[#D9B8FF]">{item.label}</span>
                <span className="font-display text-xl font-bold text-white mt-1 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 py-14">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
            Simple Plans
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Start free, scale effortlessly.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-[28px] p-8 flex flex-col justify-between ${
                tier.highlight
                  ? 'lavender-glass ring-2 ring-[#F5A4D4]/70'
                  : 'lavender-glass-soft'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl font-bold text-white">{tier.name}</h3>
                  {tier.highlight && (
                    <span className="px-3 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white">
                      Popular
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="font-display text-4xl font-extrabold text-white">
                    {tier.price}
                  </span>
                  <span className="text-xs text-[#D9B8FF]">/ {tier.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {tier.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-sm text-[#FFE0E9]/90">
                      <span className="w-5 h-5 rounded-full bg-[#9748F5]/45 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </span>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/register"
                className={`text-center py-3 rounded-xl text-xs font-semibold transition-all ${
                  tier.highlight
                    ? 'bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow'
                    : 'bg-white/15 border border-white/25 text-white hover:bg-white/25'
                }`}
              >
                Start for Free
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="relative z-10 max-w-[960px] mx-auto px-4 sm:px-8 py-14">
        <div className="text-center mb-8">
          <h2 className="font-display text-3xl font-bold text-white">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="rounded-2xl lavender-glass-soft overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-display font-semibold text-sm sm:text-base text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#F5A4D4] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-sm text-[#FFE0E9]/85 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/20 bg-[#291052]/55 backdrop-blur-md mt-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D9B8FF]">
          <div className="flex items-center gap-2.5">
            <JoltLogoMark className="w-7 h-7" animated={false} />
            <span className="font-display font-bold text-white">JOLT</span>
            <span>· Work Smarter. Live Better.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-white">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-white">
              Start for Free
            </Link>
            <span className="text-[#F5A4D4]">Frigga Cloud Labs Assessment</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
