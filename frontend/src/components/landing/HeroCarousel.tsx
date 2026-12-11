'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1498408040764-ab6eb772a145?q=80&w=1920&auto=format&fit=crop',
    title: 'Gérez votre ferme,',
    titleHighlight: 'récoltez plus !',
    subtitle:
      "La plateforme complète pour piloter votre exploitation agricole et d'élevage au Burkina Faso. Suivez tout depuis votre téléphone, même sans internet.",
    cta: 'Demander une démo',
    ctaHref: '#demo',
  },
  {
    image: 'https://images.unsplash.com/photo-1470687372616-d48d122e3b06?q=80&w=1920&auto=format&fit=crop',
    title: "L'élevage sous contrôle,",
    titleHighlight: 'jour après jour.',
    subtitle:
      "Ponte, incubation, santé animale, alimentation… Ne perdez plus aucune donnée et prenez de meilleures décisions avec des indicateurs clairs.",
    cta: 'Découvrir les modules',
    ctaHref: '#modules',
  },
  {
    image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?q=80&w=1920&auto=format&fit=crop',
    title: 'Vos stocks et finances,',
    titleHighlight: 'enfin maîtrisés.',
    subtitle:
      "Un seul outil pour suivre les mouvements de stock, les ventes, les dépenses et les marges. Fini les cahiers perdus et les erreurs de calcul.",
    cta: 'Commencer maintenant',
    ctaHref: '#demo',
  },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[index];

  return (
    <section className="relative h-screen min-h-[600px] max-h-[900px] overflow-hidden bg-emerald-950">
      {/* Background images with crossfade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/85 via-emerald-900/70 to-emerald-950/85" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-emerald-100 text-xs font-semibold uppercase tracking-wider mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Plateforme SaaS agricole #1 au Burkina Faso
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-[1.05] mb-6 tracking-tight">
              {slide.title}{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-amber-200 to-emerald-300 bg-clip-text text-transparent animate-gradient">
                {slide.titleHighlight}
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-emerald-50/90 mb-10 max-w-2xl leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={slide.ctaHref}
                className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-emerald-900 font-bold rounded-xl overflow-hidden btn-shine hover:scale-105 active:scale-95 transition-transform shadow-2xl shadow-emerald-950/30"
              >
                <span className="relative z-10">{slide.cta}</span>
                <svg
                  className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 backdrop-blur-sm hover:border-white/60 transition-all"
              >
                Se connecter
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`transition-all duration-500 rounded-full ${
              i === index ? 'w-10 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 right-8 z-20 hidden md:flex flex-col items-center gap-2 text-white/60"
      >
        <span className="text-[10px] uppercase tracking-widest font-semibold">Scroll</span>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </motion.div>
    </section>
  );
}