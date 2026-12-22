
import Image from 'next/image';
import Link from 'next/link';
import { PublicNavbar } from '@/components/PublicNavbar';
import { Footer } from '@/components/Footer';

export default function DelegateLandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Déléguez vos tâches, restez productif
        </h1>

        <p className="text-sm text-slate-500 mt-3 max-w-md mx-auto leading-relaxed">
          Publiez votre offre en quelques minutes, découpez-la en tâches précises et sélectionnez les meilleurs talents évalués.
        </p>

        <div className="mt-7">
          <Link
            href="/offers/create"
            className="inline-block w-full max-w-xs py-3.5 px-6 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors shadow-xs"
          >
            Créer une offre
          </Link>
        </div>

        <div className="mt-10 flex justify-center">
          <Image
            src="/images/3d-delegate-hero.png"
            alt="Illustration délégation de tâches TaskD"
            width={600}
            height={400}
            className="w-full max-w-lg h-auto object-contain"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
