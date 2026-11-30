import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { MOCK_PAYMENTS } from '@/lib/mock-data';

export default function HistoryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Historiques & Paiements
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Consultez l&apos;historique de vos transactions en XOF et le statut des paiements séquestrés.
        </p>

        <div className="mt-8 bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-4 px-6">Référence</th>
                  <th className="py-4 px-6">Prestation</th>
                  <th className="py-4 px-6">Collaborateur</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Montant</th>
                  <th className="py-4 px-6">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {MOCK_PAYMENTS.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-bold text-slate-800">{pay.reference}</td>
                    <td className="py-4 px-6 text-slate-700">{pay.label}</td>
                    <td className="py-4 px-6 text-slate-600">{pay.counterpart}</td>
                    <td className="py-4 px-6 text-slate-500">{pay.date}</td>
                    <td className="py-4 px-6 font-extrabold text-slate-900">XOF {pay.amount}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                          pay.status === 'Payé'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {pay.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
