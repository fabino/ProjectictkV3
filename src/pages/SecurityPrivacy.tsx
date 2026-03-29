import React from 'react';
import { Shield, Lock, Server, CheckCircle, FileText, Mail, UserX, Edit3, Eye, Download } from 'lucide-react';

export default function SecurityPrivacy() {
  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Hero Section */}
      <div className="bg-slate-900 text-white pt-20 pb-24 px-6 text-center rounded-b-3xl">
        <div className="max-w-4xl mx-auto">
          <Shield className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Vaša bezpečnosť je našou prioritou</h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">
            Vaše dáta sú u nás chránené podľa najnovších bezpečnostných noriem a prísnych štandardov GDPR.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-12">
        {/* Advantage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg shadow-slate-200/50 border border-slate-100 transition-transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6">
              <Lock className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Šifrovanie</h3>
            <p className="text-slate-600">
              Využívame moderné TLS/SSL šifrovanie pre prenos dát a silné hashovanie hesiel priamo v databáze.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-emerald-600 font-medium">
              <CheckCircle className="w-4 h-4" /> TLS 1.3 podpora
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg shadow-slate-200/50 border border-slate-100 transition-transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Aktívna ochrana</h3>
            <p className="text-slate-600">
              Aplikácia je chránená pomocou Cloudflare WAF a pravidelne auditovaná pre dosiahnutie Security A-ratingu.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-emerald-600 font-medium">
              <CheckCircle className="w-4 h-4" /> WAF ochrana aktívna
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg shadow-slate-200/50 border border-slate-100 transition-transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-6">
              <Server className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">GDPR Súlad</h3>
            <p className="text-slate-600">
              Všetky dáta sú spracovávané výhradne v rámci EÚ s maximálnym dôrazom na transparentnosť.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-emerald-600 font-medium">
              <CheckCircle className="w-4 h-4" /> EÚ Servery
            </div>
          </div>
        </div>

        {/* Information Overview */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
            <FileText className="w-6 h-6 text-emerald-500" />
            Aké údaje zbierame a prečo?
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-100">
                  <th className="pb-4 font-semibold text-slate-900">Typ údaju</th>
                  <th className="pb-4 font-semibold text-slate-900">Účel spracovania</th>
                </tr>
              </thead>
              <tbody className="text-slate-600">
                <tr className="border-b border-slate-50">
                  <td className="py-4 font-medium text-slate-900">Meno a e-mail</td>
                  <td className="py-4">Základná identifikácia, prihlasovanie a dôležité systémové upozornenia.</td>
                </tr>
                <tr>
                  <td className="py-4 font-medium text-slate-900">Profesijné údaje</td>
                  <td className="py-4">Správa projektov, klientov a fakturačné účely.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Rights Section */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Vaše práva pod kontrolou</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4 shadow-sm">
              <div className="p-3 bg-red-50 text-red-600 rounded-lg shrink-0">
                <UserX className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Právo na výmaz</h4>
                <p className="text-sm text-slate-600">Kedykoľvek môžete požiadať o trvalé zmazanie účtu a všetkých dát.</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4 shadow-sm">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                <Edit3 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Právo na opravu</h4>
                <p className="text-sm text-slate-600">Svoje údaje môžete kedykoľvek upraviť priamo v nastaveniach profilu.</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4 shadow-sm">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Prístup k údajom</h4>
                <p className="text-sm text-slate-600">Máte plný prístup k prehľadu o tom, aké údaje o vás uchovávame.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-4 flex-1">
            <h3 className="text-2xl font-bold">Transparentnosť a podmienky</h3>
            <div className="space-y-2 text-slate-300 text-sm">
              <p><strong className="text-white">Prevádzkovateľ:</strong> renders s.r.o., Lúky 1136/70, 952 01 Vráble, IČO: 54011302</p>
              <p><strong className="text-white">Zabezpečenie:</strong> Implementované TLS šifrovanie pripojenia a šifrovanie hesiel v databáze.</p>
              <p><strong className="text-white">Doba uchovávania:</strong> Po dobu existencie účtu, max. 10 rokov od poslednej aktivity (účtovné doklady 20 rokov).</p>
              <p><strong className="text-white">Lokalita:</strong> Údaje neposkytujeme do tretích krajín mimo EÚ.</p>
              <p><strong className="text-white">Účinnosť:</strong> Tieto pravidlá sú účinné od 1.4.2026.</p>
            </div>
            <div className="pt-4 flex items-center gap-2 text-emerald-400">
              <Mail className="w-5 h-5" />
              <a href="mailto:info.renders@proton.me" className="hover:text-emerald-300 transition-colors">info.renders@proton.me</a>
            </div>
          </div>
          
          <div className="flex-shrink-0">
            <button className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-emerald-500/20">
              <Download className="w-5 h-5" />
              Podmienky spracovania
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
