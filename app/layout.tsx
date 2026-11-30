import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TaskD — Déléguez facilement vos tâches et trouvez les meilleurs talents',
  description:
    'Plateforme web de micro-délégation de tâches professionnelles : publiez vos offres, évaluez les candidats par quiz et collaborez en toute sécurité.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B] antialiased">
        {children}
      </body>
    </html>
  );
}
