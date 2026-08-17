'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import LoginModal from './LoginModal';
import CartDrawer from './CartDrawer';

// ─── Icons ────────────────────────────────────────────────────────────────────
const CartIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const ChevronDown = ({ open }: { open: boolean }) => (
  <svg
    className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
    fill="none" stroke="currentColor" viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
  </svg>
);

// ─── Nav links ────────────────────────────────────────────────────────────────
const navLinks = [
  { label: 'Home',       href: '/' },
  { label: 'Shop',       href: '/products' },
  { label: 'Consult',    href: '/book' },
  { label: 'Dosha Quiz', href: '/dosha-quiz' },
  { label: 'Blog',       href: '/blog' },
  { label: 'About',      href: '/about' },
];

// ─── Dropdown items ───────────────────────────────────────────────────────────
const dropdownItems = [
  {
    label: 'My Profile',
    href: '/profile',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    label: 'My Orders',
    href: '/orders',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    ),
  },
  {
    label: 'My Appointments',
    href: '/appointments',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalItems, toggleCart } = useCartStore();

  const [scrolled, setScrolled]       = useState(false);
  const [menuOpen, setMenuOpen]       = useState(false);
  const [loginOpen, setLoginOpen]     = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ── Scroll detection ──────────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Close dropdown on outside click ──────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Close mobile menu on route change ────────────────────────────────────
  useEffect(() => { setMenuOpen(false); setDropdownOpen(false); }, [pathname]);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    router.push('/');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? '?';

  const firstName = user?.name?.split(' ')[0] ?? 'Account';

  return (
    <>
      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/98 backdrop-blur-xl shadow-[0_2px_24px_rgba(0,0,0,0.08)] border-b border-gray-100'
            : 'bg-white/90 backdrop-blur-md'
        }`}
      >
        <div className="container-brand">
          <div className="flex items-center justify-between h-16 md:h-[72px]">

            {/* ── Logo ──────────────────────────────────────────────────── */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all duration-200">
                <span className="text-white font-heading font-bold text-sm tracking-wide">KA</span>
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="font-heading font-bold text-primary text-[15px] leading-none">Krishna Ayurved</p>
                <p className="text-[9px] text-secondary tracking-[0.15em] font-semibold uppercase mt-0.5">
                  &amp; Panchkarma Centre
                </p>
              </div>
            </Link>

            {/* ── Desktop Nav Links ──────────────────────────────────────── */}
            <nav className="hidden md:flex items-center gap-0.5">
              {navLinks.map((link) => {
                const active = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 group ${
                      active ? 'text-primary' : 'text-gray-600 hover:text-primary'
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute bottom-1 left-3.5 right-3.5 h-[2px] rounded-full bg-primary transition-all duration-200 origin-left ${
                        active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-60'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* ── Right Side ────────────────────────────────────────────── */}
            <div className="flex items-center gap-2">

              {/* Cart */}
              <button
                id="navbar-cart-btn"
                onClick={toggleCart}
                aria-label="Open cart"
                className="relative p-2.5 rounded-xl text-gray-600 hover:text-primary hover:bg-primary/5 transition-all duration-150"
              >
                <CartIcon />
                <AnimatePresence>
                  {totalItems() > 0 && (
                    <motion.span
                      key="badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full gradient-primary text-white text-[9px] flex items-center justify-center font-bold leading-none"
                    >
                      {totalItems() > 9 ? '9+' : totalItems()}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* WhatsApp */}
              <a
                href="https://wa.me/919898344040"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-300 transition-all duration-150"
              >
                <WhatsAppIcon />
                <span>Chat</span>
              </a>

              {/* ── Auth section ──────────────────────────────────────── */}
              {isAuthenticated && user ? (

                /* Logged-in user dropdown */
                <div ref={dropdownRef} className="relative">
                  <button
                    id="user-menu-btn"
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="true"
                    className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border transition-all duration-150 ${
                      dropdownOpen
                        ? 'border-primary/40 bg-primary/5 shadow-sm'
                        : 'border-gray-200 hover:border-primary/30 hover:bg-gray-50'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center shrink-0 shadow-sm">
                      <span className="text-white text-[11px] font-bold tracking-wide">{initials}</span>
                    </div>
                    <span className="hidden sm:block text-sm font-semibold text-gray-700 max-w-[80px] truncate">
                      {firstName}
                    </span>
                    <ChevronDown open={dropdownOpen} />
                  </button>

                  {/* Dropdown panel */}
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-0 top-[calc(100%+8px)] w-56 bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.14)] border border-gray-100 overflow-hidden"
                      >
                        {/* User info header */}
                        <div className="px-4 py-3.5 border-b border-gray-100 bg-gradient-to-br from-primary/5 to-transparent">
                          <p className="text-sm font-semibold text-gray-800 truncate">{user.name ?? 'Guest'}</p>
                          <p className="text-xs text-gray-400 truncate mt-0.5">{user.email ?? user.phone}</p>
                        </div>

                        {/* Menu items */}
                        <div className="py-1.5">
                          {dropdownItems.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              id={`nav-${item.href.replace('/', '')}`}
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors duration-100 group"
                            >
                              <span className="text-gray-400 group-hover:text-primary transition-colors duration-100">
                                {item.icon}
                              </span>
                              {item.label}
                            </Link>
                          ))}

                          {/* Dashboard link — doctor/admin only */}
                          {(user.role === 'DOCTOR' || user.role === 'ADMIN') && (
                            <Link
                              href="/dashboard"
                              id="nav-dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/5 transition-colors duration-100 group"
                            >
                              <span className="text-primary">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                              </span>
                              Doctor Dashboard
                            </Link>
                          )}

                          <div className="my-1.5 h-px bg-gray-100 mx-3" />

                          {/* Logout */}
                          <button
                            id="logout-btn"
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors duration-100 group"
                          >
                            <svg className="w-4 h-4 text-red-400 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              ) : (

                /* Not logged in — show Sign In + Sign Up */
                <div className="flex items-center gap-2">
                  <button
                    id="login-btn"
                    onClick={() => setLoginOpen(true)}
                    className="hidden sm:block text-sm font-semibold text-gray-600 hover:text-primary px-3 py-2 rounded-lg hover:bg-primary/5 transition-all duration-150"
                  >
                    Sign In
                  </button>
                  <button
                    id="signup-btn"
                    onClick={() => setLoginOpen(true)}
                    className="text-sm font-semibold px-4 py-2 rounded-xl gradient-primary text-white shadow-sm hover:shadow-md hover:opacity-95 active:scale-[0.97] transition-all duration-150"
                  >
                    Get Started
                  </button>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                id="mobile-menu-btn"
                className="md:hidden ml-1 p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors duration-150"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <motion.path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
                    transition={{ duration: 0.2 }}
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden border-t border-gray-100 bg-white overflow-hidden"
            >
              <div className="px-4 py-3 space-y-0.5">
                {navLinks.map((link, i) => {
                  const active = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          active
                            ? 'text-primary bg-primary/5'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                })}

                {/* Mobile auth */}
                <div className="pt-3 border-t border-gray-100 mt-2">
                  {isAuthenticated && user ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 px-4 py-2 mb-1">
                        <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{initials}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{user.name ?? 'User'}</p>
                          <p className="text-xs text-gray-400">{user.email ?? user.phone}</p>
                        </div>
                      </div>
                      {dropdownItems.map((item) => (
                        <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors">
                          <span className="text-gray-400">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}
                      {(user.role === 'DOCTOR' || user.role === 'ADMIN') && (
                        <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-primary hover:bg-primary/5 transition-colors">
                          Dashboard
                        </Link>
                      )}
                      <button onClick={() => { handleLogout(); setMenuOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50 transition-colors mt-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2 px-2">
                      <button onClick={() => { setLoginOpen(true); setMenuOpen(false); }}
                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                        Sign In
                      </button>
                      <button onClick={() => { setLoginOpen(true); setMenuOpen(false); }}
                        className="flex-1 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold shadow-sm transition-all">
                        Get Started
                      </button>
                    </div>
                  )}

                  {/* WhatsApp mobile */}
                  <a href="https://wa.me/919898344040" target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-3 mt-2 rounded-xl text-sm text-emerald-700 font-medium hover:bg-emerald-50 transition-colors">
                    <WhatsAppIcon />
                    WhatsApp: +91 98983 44040
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Login Modal */}
      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />

      {/* Cart Drawer */}
      <CartDrawer />
    </>
  );
}
