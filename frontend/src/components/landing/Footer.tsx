import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

// SVG inline pour les reseaux sociaux (lucide-react ne les exporte plus)
function FacebookIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TwitterIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  const socials = [
    { Icon: FacebookIcon, label: 'Facebook', href: '#' },
    { Icon: TwitterIcon, label: 'Twitter/X', href: '#' },
    { Icon: LinkedinIcon, label: 'LinkedIn', href: '#' },
    { Icon: InstagramIcon, label: 'Instagram', href: '#' },
  ];

  return (
    <footer className="bg-emerald-950 text-emerald-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500 rounded-full blur-3xl opacity-10 -ml-40 -mt-40" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-400 rounded-full blur-3xl opacity-5 -mr-40 -mb-40" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl overflow-hidden ring-2 ring-emerald-400/30">
                <Image src="/logo_ferme.png" alt="Burkina Ferme" width={48} height={48} />
              </div>
              <div>
                <p className="text-white font-bold text-lg">Burkina Ferme</p>
                <p className="text-emerald-400/70 text-[10px] uppercase tracking-wider">
                  SaaS Agricole
                </p>
              </div>
            </div>
            <p className="text-sm text-emerald-100/60 leading-relaxed mb-6">
              La plateforme intégrale de gestion des exploitations agricoles et d&apos;élevage
              au Burkina Faso et en Afrique de l&apos;Ouest.
            </p>
            <div className="flex gap-2">
              {socials.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-emerald-900/50 hover:bg-emerald-600 flex items-center justify-center transition-all hover:scale-110"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Produit */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Produit
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { label: 'Fonctionnalités', href: '#modules' },
                { label: 'Tarifs', href: '#demo' },
                { label: 'Demander une démo', href: '#demo' },
                { label: 'Se connecter', href: '/login' },
              ].map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-emerald-100/60 hover:text-emerald-300 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Entreprise */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Entreprise
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { label: 'À propos', href: '/a-propos' },
                { label: 'Conditions générales', href: '/cgu' },
                { label: 'Confidentialité', href: '/confidentialite' },
                { label: 'Mentions légales', href: '/mentions-legales' },
              ].map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-emerald-100/60 hover:text-emerald-300 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Contact
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-emerald-100/60">
                <MapPin size={16} className="mt-0.5 shrink-0 text-emerald-400" />
                <span>Ouagadougou, Burkina Faso</span>
              </li>
              <li className="flex items-center gap-2 text-emerald-100/60">
                <Phone size={16} className="shrink-0 text-emerald-400" />
                <a href="tel:+22670000000" className="hover:text-emerald-300 transition-colors">
                  +226 70 00 00 00
                </a>
              </li>
              <li className="flex items-center gap-2 text-emerald-100/60">
                <Mail size={16} className="shrink-0 text-emerald-400" />
                <a
                  href="mailto:contact@burkinaferme.bf"
                  className="hover:text-emerald-300 transition-colors"
                >
                  contact@burkinaferme.bf
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-emerald-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-emerald-100/50">
            © {year} Burkina Ferme. Tous droits réservés.
          </p>
          <p className="text-xs text-emerald-100/50">Fait avec 💚 au Burkina Faso</p>
        </div>
      </div>
    </footer>
  );
}