// Avatar à initiales (le back ne stocke pas de photos de profil)
import { initials } from '@/lib/format';

export function Avatar({
  first,
  last,
  className = 'w-10 h-10 text-xs',
}: {
  first?: string;
  last?: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-full bg-[#E6F4FD] text-[#0091EA] font-extrabold flex items-center justify-center shrink-0 ${className}`}
    >
      {initials(first, last)}
    </div>
  );
}
