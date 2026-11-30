import Link from 'next/link';

interface LogoProps {
  variant?: 'blue' | 'white';
}

export function Logo({ variant = 'blue' }: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center select-none font-extrabold italic tracking-tight text-2xl ${
        variant === 'blue' ? 'text-[#0091EA]' : 'text-white'
      }`}
      aria-label="TaskD Accueil"
    >
      Task<span className="font-black">D</span>
    </Link>
  );
}
