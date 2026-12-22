import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight, ShieldCheck, Zap, Award } from 'lucide-react';
import { PublicNavbar } from '@/components/PublicNavbar';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section (index.jpg) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 min-h-[430px] flex items-center">
            <Image
              src="/images/hero-woman.jpg"
              alt="Professionnelle travaillant sur ordinateur portable"
              className="absolute inset-0 w-full h-full object-cover opacity-65"
            fill sizes="100vw"
          />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-transparent" />

            <div className="relative z-10 max-w-xl px-8 sm:px-14 py-14 text-white">
              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
                Déléguez facilement les tâches n&apos;importe quand et n&apos;importe où
              </h1>
              <p className="mt-4 text-base text-slate-200">
                Soyez moins acculés par vos tâches !
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/delegate"
                  className="px-6 py-3 rounded-md bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors"
                >
                  Déléguer une tâche
                </Link>
                <Link
                  href="/tasks"
                  className="px-6 py-3 rounded-md bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/50 text-white text-sm font-semibold transition-colors"
                >
                  Trouver une tâche
                </Link>
              </div>
            </div>
          </div>

          {/* Bandeau Partenaires */}
          <div className="mt-8 py-4 flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-slate-500">
            <span className="text-xs font-medium text-slate-400">Accompagné par</span>
            <span className="font-bold tracking-wider text-slate-700 text-sm">SÈMÈ CITY</span>
            <span className="font-bold text-lg text-[#4285F4]">Google</span>
            <span className="font-bold text-lg text-slate-800">amazon</span>
            <span className="px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
              MTN
            </span>
          </div>
        </section>

        {/* Pourquoi TaskD vous sera t-il bénéfique ? */}
        <section id="pourquoi-taskd" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug mb-8">
                Pourquoi TaskD vous sera t-il bénéfique ?
              </h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Qualité de travail</h3>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      Sélectionnez des profils vérifiés grâce aux évaluations par quiz et aux avis certifiés de la communauté.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-amber-400 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Optimiser vos tâches</h3>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      Découpez vos projets en tâches ciblées avec budget XOF et échéances maîtrisées pour livrer plus vite.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Transaction sécurisée</h3>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      Vos fonds sont protégés jusqu’à la validation conforme de chaque livrable remis par le collaborateur.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-md rounded-2xl bg-slate-50 p-6 flex items-center justify-center">
                <Image
                  src="/images/3d-yellow-chair.png"
                  alt="Illustration 3D collaboration TaskD"
                  className="w-full h-auto object-contain max-h-96"
            width={800} height={384}
          />
              </div>
            </div>
          </div>
        </section>

        {/* Bannière intermédiaire sombre */}
        <section id="benefices" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="relative rounded-2xl overflow-hidden bg-[#030A1C] px-8 sm:px-14 py-14 text-white">
            <Image
              src="/images/banner-laptop.jpg"
              alt="Espace de travail numérique"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            fill sizes="100vw"
          />
            <div className="relative z-10 max-w-lg">
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                Donnez des tâches et gagnez en temps et en productivité
              </h2>
              <Link
                href="/delegate"
                className="mt-6 inline-block px-7 py-3 rounded-md bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors"
              >
                Déléguer une tâche
              </Link>
            </div>
          </div>
        </section>

        {/* Section Collaborateurs sollicités */}
        <section id="fonctionnement" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="rounded-2xl overflow-hidden shadow-md">
              <Image
                src="/images/happy-freelancer.jpg"
                alt="Collaborateur heureux sur TaskD"
                className="w-full h-80 sm:h-96 object-cover"
            width={800} height={384}
          />
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                Faites partie des professionnels les plus sollicités
              </h2>
              <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez.
              </p>

              <ul className="mt-6 space-y-3.5 text-sm text-slate-700">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Trouvez des collaborateurs facilement</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Gagnez en expérience et en réflexe sur les tâches qui vous sont confiées</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Restez productif</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Economisez votre énergie et gagnez en finance comme vous voulez</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Encart CTA bleu pâle */}
          <div className="mt-14 rounded-xl bg-[#E6F4FD] border border-[#0091EA]/30 px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-base sm:text-lg font-bold text-slate-900">
              Relevez les défis et surpasser vous en compétences
            </p>
            <Link
              href="/tasks"
              className="px-7 py-3 rounded-md bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors shrink-0"
            >
              Trouver une tâche
            </Link>
          </div>
        </section>

        {/* Témoignages : Nos utilisateurs disent */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900">Nos utilisateurs disent</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Témoignage précédent"
                className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 hover:border-[#0091EA] hover:text-[#0091EA]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Témoignage suivant"
                className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 hover:border-[#0091EA] hover:text-[#0091EA]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
              <Image
                src="/images/testimonial-marc.jpg"
                alt="Marc Tayson"
                className="w-24 h-24 rounded-xl object-cover shrink-0 bg-slate-100"
            width={96} height={96}
          />
              <div>
                <h3 className="font-bold text-slate-900 text-base">Marc Tayson</h3>
                <p className="text-xs text-slate-500 mb-3">Ingénieur en informatique</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
              <Image
                src="/images/testimonial-ella.jpg"
                alt="Ella TOKO"
                className="w-24 h-24 rounded-xl object-cover shrink-0 bg-sky-100"
            width={96} height={96}
          />
              <div>
                <h3 className="font-bold text-slate-900 text-base">Ella TOKO</h3>
                <p className="text-xs text-slate-500 mb-3">Gestionnaire d&apos;entreprises</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
