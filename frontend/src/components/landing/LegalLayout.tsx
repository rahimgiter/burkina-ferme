'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';

export default function LegalLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20 bg-stone-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-8 group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Retour à l&apos;accueil
          </Link>

          <div className="bg-white rounded-3xl shadow-xl shadow-emerald-950/5 p-8 sm:p-12 border border-stone-200">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mb-3">
              {title}
            </h1>
            <p className="text-stone-500 mb-8 pb-8 border-b border-stone-200">{subtitle}</p>
            <div className="prose prose-stone max-w-none prose-headings:font-bold prose-headings:text-stone-900 prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3 prose-p:text-stone-700 prose-li:text-stone-700">
              {children}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}