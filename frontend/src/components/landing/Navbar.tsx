'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-xl shadow-lg shadow-emerald-950/5 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl overflow-hidden ring-2 ring-emerald-400/30 group-hover:ring-emerald-400/60 transition-all">
            <Image src="/logo_ferme.png" alt="Burkina Ferme" width={44} height={44} className="object-cover" />
          </div>
          <span
            className={`text-xl font-bold transition-colors ${
              scrolled ? 'text-emerald-900' : 'text-white'
            }`}
          >
            Burkina Ferme
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-8">
          {[
            { label: 'Accueil', href: '/' },
            { label: 'Modules', href: '#modules' },
            { label: 'À propos', href: '/a-propos' },
            { label: 'Contact', href: '#demo' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors relative group ${
                scrolled ? 'text-stone-700 hover:text-emerald-700' : 'text-white/90 hover:text-white'
              }`}
            >
              {item.label}
              <span
                className={`absolute -bottom-1 left-0 w-0 h-0.5 group-hover:w-full transition-all duration-300 ${
                  scrolled ? 'bg-emerald-600' : 'bg-emerald-300'
                }`}
              />
            </Link>
          ))}
          <Link
            href="/login"
            className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all hover:scale-105 ${
              scrolled
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-white text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            Se connecter
          </Link>
        </div>

        {/* Mobile button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className={`lg:hidden p-2 rounded-lg ${
            scrolled ? 'text-stone-900' : 'text-white'
          }`}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white shadow-xl border-t border-stone-100 mt-3">
          <div className="px-4 py-4 space-y-3">
            {[
              { label: 'Accueil', href: '/' },
              { label: 'Modules', href: '#modules' },
              { label: 'À propos', href: '/a-propos' },
              { label: 'Contact', href: '#demo' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-lg text-stone-700 font-medium hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block text-center px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition-colors"
            >
              Se connecter
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}