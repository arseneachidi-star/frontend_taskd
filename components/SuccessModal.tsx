'use client';

interface ModalAction {
  label: string;
  onClick: () => void;
  variant: 'primary' | 'secondary' | 'outline';
}

interface SuccessModalProps {
  open: boolean;
  icon: 'medal' | 'check' | 'quiz';
  title: string;
  description: React.ReactNode;
  actions: ModalAction[];
}

export function SuccessModal({
  open,
  icon,
  title,
  description,
  actions,
}: SuccessModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center animate-in fade-in zoom-in-95 duration-150">
        <div className="mx-auto mb-6 w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center">
          {icon === 'medal' && (
            <div className="relative flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-amber-400 border-4 border-amber-300 flex items-center justify-center text-amber-800 font-black text-2xl shadow-sm">
                1
              </div>
              <div className="flex gap-2 -mt-2">
                <span className="w-3 h-6 bg-red-600 -rotate-12 rounded-b-xs" />
                <span className="w-3 h-6 bg-red-700 rotate-12 rounded-b-xs" />
              </div>
            </div>
          )}
          {icon === 'check' && (
            <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center text-3xl font-bold shadow-sm">
              ✓
            </div>
          )}
          {icon === 'quiz' && (
            <div className="w-16 h-16 rounded-2xl bg-[#0091EA] text-white flex flex-col items-center justify-center font-extrabold text-sm tracking-wider shadow-sm">
              <span>QUIZ</span>
              <span className="text-[10px] font-normal opacity-90">TEST</span>
            </div>
          )}
        </div>

        <h2 className="text-2xl font-extrabold text-slate-900 mb-3">{title}</h2>
        <div className="text-sm text-slate-500 leading-relaxed mb-7">
          {description}
        </div>

        <div className="space-y-3">
          {actions.map((action, idx) => {
            const styles =
              action.variant === 'primary'
                ? 'bg-[#0091EA] text-white hover:bg-[#0077C2]'
                : action.variant === 'secondary'
                ? 'bg-[#1D547A] text-white hover:bg-[#164261]'
                : 'bg-white text-[#0091EA] border border-[#0091EA]/60 hover:bg-[#E6F4FD]';

            return (
              <button
                key={idx}
                type="button"
                onClick={action.onClick}
                className={`w-full py-3 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${styles}`}
              >
                {action.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
