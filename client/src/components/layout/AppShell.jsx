import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  ListTodo,
  Columns3,
  CalendarDays,
  BarChart3,
  User,
  LogOut,
  Plus,
  Menu,
  X,
  Sun,
  Moon,
  Search,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import BackgroundCanvas from './BackgroundCanvas';
import { JoltLogoMark } from '../../assets/KineticArtwork';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/kanban', label: 'Kanban Board', icon: Columns3 },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function AppShell({ children, onQuickCreate }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const { isDay, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = (user?.name || 'J')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    showToast('Signed out of JOLT.', 'info');
    navigate('/login');
  };

  return (
    <div className="relative min-h-screen text-white">
      <BackgroundCanvas />

      <div className="relative z-10 max-w-[1480px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col lg:flex-row gap-6">
        {/* Desktop Floating Lavender Glass Sidebar */}
        <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col justify-between rounded-[28px] lavender-glass p-5 h-[calc(100vh-3rem)] sticky top-6">
          <div className="space-y-6">
            <Link to="/dashboard" className="flex items-center gap-3 px-2">
              <JoltLogoMark className="w-10 h-10" />
              <div>
                <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                  JOLT
                </span>
                <span className="block text-[10px] font-medium text-[#D9B8FF] tracking-wide">
                  Work Smarter. Live Better.
                </span>
              </div>
            </Link>

            <nav className="space-y-1.5" aria-label="Workspace navigation">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#6735D8] via-[#9748F5] to-[#F5A4D4] text-white shadow-glow'
                        : 'text-[#FFE0E9]/80 hover:bg-white/15 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl bg-[#291052]/40 border border-white/20 p-3.5">
              <p className="text-xs font-semibold text-[#D9B8FF]">Workspace Sync</p>
              <p className="text-[11px] text-[#FFE0E9]/75 mt-0.5">
                MongoDB Cloud Connected
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#FFE0E9] bg-white/10 border border-white/20 hover:bg-[#F5A4D4]/25 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col gap-6">
          {/* Top Translucent Glass Command Header */}
          <header className="rounded-[24px] lavender-glass px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-xl bg-white/15 border border-white/25 text-white"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/dashboard" className="lg:hidden flex items-center gap-2">
                <JoltLogoMark className="w-8 h-8" />
                <span className="font-display text-xl font-bold">JOLT</span>
              </Link>

              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/12 border border-white/25 text-xs text-[#FFE0E9]/85 hover:bg-white/20 transition-colors w-64"
              >
                <Search className="w-3.5 h-3.5 text-[#D9B8FF]" />
                <span>Jump to tasks &amp; search...</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {onQuickCreate && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onQuickCreate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Task</span>
                </motion.button>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/25 transition-colors"
                title={isDay ? 'Switch to Sunset Dusk' : 'Switch to Lavender Daylight'}
                aria-label="Toggle theme"
              >
                {isDay ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#FFB7A3]" />}
              </button>

              <Link
                to="/calendar"
                className="relative p-2.5 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/25 transition-colors hidden sm:inline-flex"
                title="View deadlines"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#FFB7A3]" />
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white/15 border border-white/30 hover:bg-white/25 transition-colors shrink-0"
              >
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F5A4D4] to-[#6735D8] flex items-center justify-center text-[11px] font-bold shrink-0">
                  {initials}
                </span>
                <span className="text-xs font-medium hidden md:inline max-w-[120px] truncate">
                  {user?.name || 'Member'}
                </span>
              </Link>
            </div>
          </header>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden overflow-hidden rounded-[24px] lavender-glass p-4"
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${
                          isActive
                            ? 'bg-gradient-to-r from-[#6735D8] to-[#F5A4D4] text-white'
                            : 'bg-white/10 text-[#FFE0E9]'
                        }`
                      }
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium bg-[#F5A4D4]/25 text-[#FFE0E9]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Workspace Canvas */}
          <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </div>
  );
}
