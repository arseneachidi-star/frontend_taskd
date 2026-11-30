import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-[#030A1C] text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <div>
            <Logo variant="white" />
            <p className="text-xs text-slate-400 mt-5 mb-3">Suivez nous sur:</p>
            <div className="flex items-center gap-3">
              <a
                href="#facebook"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white text-[#030A1C] flex items-center justify-center font-bold text-sm hover:bg-[#0091EA] hover:text-white transition-colors"
              >
                f
              </a>
              <a
                href="#linkedin"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-full bg-white text-[#030A1C] flex items-center justify-center font-bold text-sm hover:bg-[#0091EA] hover:text-white transition-colors"
              >
                in
              </a>
              <a
                href="#twitter"
                aria-label="Twitter"
                className="w-8 h-8 rounded-full bg-white text-[#030A1C] flex items-center justify-center font-bold text-sm hover:bg-[#0091EA] hover:text-white transition-colors"
              >
                t
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">A propos</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li><Link href="/#pourquoi-taskd" className="hover:text-white">Qui sommes nous</Link></li>
              <li><Link href="/#benefices" className="hover:text-white">Ce que nous proposons</Link></li>
              <li><Link href="/#fonctionnement" className="hover:text-white">Fonctionnement</Link></li>
              <li><Link href="/tasks" className="hover:text-white">Nouveauté</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Termes</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li><Link href="#" className="hover:text-white">Confidentialité et sécurité</Link></li>
              <li><Link href="#" className="hover:text-white">Conditions d&apos;utilisations</Link></li>
              <li><Link href="#" className="hover:text-white">Informations supplémentaires</Link></li>
              <li><Link href="#" className="hover:text-white">Devis d&apos;echange</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Partenaires</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>MTN</li>
              <li>Google</li>
              <li>Alibaba</li>
              <li>Amazone</li>
            </ul>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 pt-8">
          Student, Copyright 2022 - Tout droits réservés
        </p>
      </div>
    </footer>
  );
}
