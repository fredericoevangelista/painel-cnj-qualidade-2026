import React from 'react';
import { Award, Search, Calendar, Landmark, RefreshCw } from 'lucide-react';
import { TribunalData, PorteTribunal } from '../types';

interface HeaderProps {
  tribunals: TribunalData[];
  selectedTribunal: TribunalData;
  onSelectTribunal: (tribunal: TribunalData) => void;
  selectedPorteFilter: PorteTribunal | 'Todos';
  onSelectPorteFilter: (porte: PorteTribunal | 'Todos') => void;
  isLive?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function Header({
  tribunals,
  selectedTribunal,
  onSelectTribunal,
  selectedPorteFilter,
  onSelectPorteFilter,
  isLive = false,
  onRefresh,
  isRefreshing = false,
}: HeaderProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);

  const filteredTribunals = tribunals.filter((t) => {
    const matchesSearch = t.tribunal.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPorte = selectedPorteFilter === 'Todos' || t.porte === selectedPorteFilter;
    return matchesSearch && matchesPorte;
  });

  return (
    <header className="bg-white border-b-2 border-slate-200 sticky top-0 z-40 shadow-none px-4 sm:px-6 lg:px-8 py-5" id="dashboard-header">
      <div className="max-w-7xl mx-auto space-y-4">
        
        {/* Top Row: Logo, Title, and Score Block */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
          
          {/* Logo and Branding */}
          <div className="flex items-center gap-4">
            <svg className="w-24 h-12 shrink-0" viewBox="0 0 120 60" fill="none" xmlns="http://www.w3.org/2000/svg" id="tjrr-header-logo">
              {/* TJRR Architectural Portals (Sketch Style) */}
              <g stroke="#004b82" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95">
                {/* Underline Base */}
                <path d="M 6 50 L 114 50" strokeWidth="2" />
                <path d="M 12 53 L 108 53" strokeWidth="1.2" opacity="0.8" />
                <path d="M 8 51.5 L 112 51.5" strokeWidth="1" opacity="0.6" />

                {/* Middle Portal (Outer) */}
                <path d="M 43 14 L 41 50" />
                <path d="M 77 14 L 79 50" />
                <path d="M 41.5 14.5 L 78.5 14.5" />
                {/* Middle Portal (Sketch overlap/extra strokes) */}
                <path d="M 44.5 13 L 42.5 50" strokeWidth="1" opacity="0.7" />
                <path d="M 75.5 13 L 77.5 50" strokeWidth="1" opacity="0.7" />
                <path d="M 40 16 L 80 16" strokeWidth="1" opacity="0.6" />

                {/* Middle Portal (Inner Frame) */}
                <path d="M 49 22 L 48 50" strokeWidth="1.2" />
                <path d="M 71 22 L 72 50" strokeWidth="1.2" />
                <path d="M 48.5 22.5 L 71.5 22.5" strokeWidth="1.2" />

                {/* Left Portal (Outer) */}
                <path d="M 16 22 L 11 50" />
                <path d="M 37.5 22 L 35.5 50" />
                <path d="M 15.5 22.5 L 38 22.5" />
                {/* Left Portal (Sketch overlap) */}
                <path d="M 18 21 L 13 50" strokeWidth="1" opacity="0.7" />
                <path d="M 35.5 21 L 33.5 50" strokeWidth="1" opacity="0.7" />
                <path d="M 14 24 L 39 24" strokeWidth="1" opacity="0.6" />

                {/* Left Portal (Inner Frame) */}
                <path d="M 21.5 28.5 L 18 50" strokeWidth="1.2" />
                <path d="M 33 28.5 L 31.5 50" strokeWidth="1.2" />
                <path d="M 21 29 L 33.5 29" strokeWidth="1.2" />

                {/* Right Portal (Outer) */}
                <path d="M 82.5 22 L 84.5 50" />
                <path d="M 104 22 L 109 50" />
                <path d="M 82 22.5 L 104.5 22.5" />
                {/* Right Portal (Sketch overlap) */}
                <path d="M 84.5 21 L 86.5 50" strokeWidth="1" opacity="0.7" />
                <path d="M 102 21 L 107 50" strokeWidth="1" opacity="0.7" />
                <path d="M 81 24 L 106 24" strokeWidth="1" opacity="0.6" />

                {/* Right Portal (Inner Frame) */}
                <path d="M 87 28.5 L 88.5 50" strokeWidth="1.2" />
                <path d="M 98.5 28.5 L 102 50" strokeWidth="1.2" />
                <path d="M 86.5 29 L 99 29" strokeWidth="1.2" />
              </g>
            </svg>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                  Tribunal de Justiça de Roraima
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight uppercase font-display">
                  Prêmio CNJ de Qualidade 2026
                </h1>
                {isLive ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Drive Sincronizado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                    Drive Local Sincronizado
                  </span>
                )}
                {onRefresh && (
                  <button
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    className="inline-flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                    title="Forçar atualização dos dados da planilha do Google Drive"
                  >
                    <RefreshCw className={`w-2.5 h-2.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    {isRefreshing ? 'Sincronizando...' : 'Sincronizar Planilha'}
                  </button>
                )}
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
                Painel TJRR com Resultados Esperados, Plano de Ação e Acompanhamento
              </p>
            </div>
          </div>

          {/* Dynamic Score and Category Badge */}
          <div className="flex flex-col items-start md:items-end shrink-0">
            <span className="text-3xl font-black text-indigo-900 font-mono tracking-tight">
              {selectedTribunal.total} <span className="text-xs font-bold text-slate-400 uppercase">/ 2400</span>
            </span>
            <span className={`px-2.5 py-0.5 text-[9px] font-bold rounded-none uppercase tracking-widest mt-1 border ${
              selectedTribunal.total >= 2160
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : selectedTribunal.total >= 1800
                ? 'bg-slate-100 text-slate-800 border-slate-300'
                : 'bg-indigo-50 text-indigo-950 border-indigo-200'
            }`}>
              Selo: {selectedTribunal.total >= 2160 ? 'Diamante' : selectedTribunal.total >= 1800 ? 'Ouro' : 'Prata'}
            </span>
          </div>

        </div>

        {/* Bottom Row: Filter Controls & Dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          
          {/* Filter by Porte */}
          <div className="flex items-center bg-white p-0 rounded-none border border-slate-200 divide-x divide-slate-200 self-start">
            {(['Todos', 'Pequeno', 'Médio', 'Grande'] as const).map((porte) => (
              <button
                key={porte}
                id={`btn-porte-${porte.toLowerCase()}`}
                onClick={() => onSelectPorteFilter(porte)}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedPorteFilter === porte
                    ? 'bg-indigo-900 text-white'
                    : 'text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-50'
                }`}
              >
                {porte}
              </button>
            ))}
          </div>

          {/* Custom Searchable Dropdown */}
          <div className="relative self-stretch sm:self-auto">
            <button
              id="btn-select-tribunal"
              onClick={() => setIsOpen(!isOpen)}
              className="w-full sm:w-64 flex items-center justify-between px-4 py-2 bg-slate-950 text-white rounded-none text-xs font-bold uppercase tracking-wider hover:bg-slate-900 transition-all cursor-pointer border border-slate-950 shadow-none"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-none bg-emerald-400 animate-ping"></span>
                Tribunal: <strong className="font-bold text-amber-300">{selectedTribunal.tribunal}</strong>
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-none font-mono">
                {selectedTribunal.porte}
              </span>
            </button>

            {isOpen && (
              <div className="absolute right-0 mt-1 w-72 bg-white rounded-none shadow-none border-2 border-slate-950 z-50 p-2 max-h-96 overflow-y-auto">
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    id="search-tribunal-input"
                    placeholder="Buscar tribunal... (ex: TJRR)"
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-none text-xs focus:outline-hidden focus:border-slate-950 focus:bg-white font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="space-y-0.5">
                  {filteredTribunals.length === 0 ? (
                    <div className="text-[10px] uppercase font-bold text-slate-400 text-center py-4">Nenhum tribunal encontrado</div>
                  ) : (
                    filteredTribunals.map((t) => (
                      <button
                        key={t.tribunal}
                        id={`dropdown-item-${t.tribunal.toLowerCase()}`}
                        onClick={() => {
                          onSelectTribunal(t);
                          setIsOpen(false);
                          setSearchTerm('');
                        }}
                        className={`w-full text-left px-3 py-2 rounded-none text-[11px] font-medium flex items-center justify-between transition-all border border-transparent ${
                          t.tribunal === selectedTribunal.tribunal
                            ? 'bg-amber-50 text-amber-950 font-bold border-amber-300'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-none ${t.tribunal === 'TJRR' ? 'bg-amber-500' : 'bg-slate-300'}`}></span>
                          <span>{t.tribunal}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-[9px] uppercase">{t.porte}</span>
                          <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-none">
                            {t.total} pts
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
