import React, { useState } from 'react';
import { Home, SearchX } from 'lucide-react';

interface NotFoundProps {
  setActivePage: (page: string) => void;
}

export default function NotFound({ setActivePage }: NotFoundProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
      <div className="relative mb-8">
        {/* Decorative background circle */}
        <div className="absolute inset-0 bg-brand-100 rounded-full blur-3xl opacity-50 transform scale-150"></div>
        
        {/* Avatar image requested by user */}
        <div className={`relative z-10 w-32 h-32 md:w-40 md:h-40 mx-auto rounded-full border-4 border-white shadow-xl overflow-hidden flex items-center justify-center ${imgError ? 'bg-brand-50' : 'bg-white'}`}>
          {!imgError ? (
            <img 
              src="/images/avatar1.png" 
              alt="Mäťený avatar" 
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <SearchX className="w-12 h-12 text-brand-300" />
          )}
        </div>
        
        {/* 404 Badge */}
        <div className="absolute -bottom-4 -right-4 bg-red-500 text-white text-xl font-black px-4 py-2 rounded-xl shadow-lg transform rotate-12">
          404
        </div>
      </div>

      <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
        Stránka sa nenašla
      </h1>
      
      <p className="text-lg text-slate-600 max-w-md mx-auto mb-8">
        Ospravedlňujeme sa, ale stránka, ktorú hľadáte, neexistuje, bola presunutá alebo k nej nemáte prístup.
      </p>

      <button
        onClick={() => setActivePage('dashboard')}
        className="flex items-center gap-2 px-8 py-4 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20 hover:-translate-y-1"
      >
        <Home className="w-5 h-5" />
        Späť na domovskú stránku
      </button>
    </div>
  );
}
