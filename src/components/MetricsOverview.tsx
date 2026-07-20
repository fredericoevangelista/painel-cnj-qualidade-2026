import React from 'react';
import { Award, Eye, FileText, Cpu, Landmark, Sparkles, TrendingUp } from 'lucide-react';
import { TribunalData, RequisitoPlanoAcao } from '../types';
import { motion } from 'motion/react';

interface MetricsOverviewProps {
  selectedTribunal: TribunalData;
  allTribunals: TribunalData[];
  requirements: RequisitoPlanoAcao[];
}

export default function MetricsOverview({ selectedTribunal, allTribunals, requirements }: MetricsOverviewProps) {
  // Calculate dynamic ranking based on overall score
  const overallSorted = [...allTribunals].sort((a, b) => b.total - a.total);
  const generalRank = overallSorted.findIndex((t) => t.tribunal === selectedTribunal.tribunal) + 1;

  // Calculate dynamic ranking based on porte
  const porteSorted = [...allTribunals]
    .filter((t) => t.porte === selectedTribunal.porte)
    .sort((a, b) => b.total - a.total);
  const porteRank = porteSorted.findIndex((t) => t.tribunal === selectedTribunal.tribunal) + 1;
  const totalInPorte = porteSorted.length;

  const getMaturityColor = (maturidade: string) => {
    switch (maturidade) {
      case 'Excelência':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Aprimorado':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-300';
    }
  };

  const isTJRR = selectedTribunal.tribunal === 'TJRR';

  const axisStats = React.useMemo(() => {
    const axes = [
      { id: 'gov', label: 'Governança', name: 'Governança' },
      { id: 'prod', label: 'Produtividade', name: 'Produtividade' },
      { id: 'transp', label: 'Transparência', name: 'Transparência' },
      { id: 'tec', label: 'Dados/Tecnologia', name: 'Dados e Tecnologia' },
    ];
    
    return axes.map((axis) => {
      const axisRequirements = requirements.filter(r => r.eixo === axis.name);
      const max = axisRequirements.reduce((acc, r) => acc + r.maxPoints, 0);
      const current = axisRequirements.reduce((acc, r) => acc + r.pontuacaoAlcancada, 0);
      return {
        ...axis,
        max,
        current,
        percent: max > 0 ? Math.round((current / max) * 100) : 0,
      };
    });
  }, [requirements]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-2 border-slate-200 bg-white mb-6 shadow-none" id="metrics-grid">
      
      {/* 1. Score & Honor */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        id="card-score-total"
        className={`relative overflow-hidden p-6 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between rounded-none transition-all ${
          isTJRR ? 'bg-amber-50/40' : 'bg-white'
        }`}
      >
        <div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">Pontuação Total</span>
            <div className={`p-2 rounded-none border ${isTJRR ? 'bg-amber-500 text-white border-amber-600' : 'bg-indigo-900 text-white border-slate-950'}`}>
              <Award className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-light text-slate-900 font-mono tracking-tight">
              {selectedTribunal.total}
            </span>
            <span className="text-xs text-slate-400 font-mono uppercase font-bold">/ 2400 pts</span>
          </div>
        </div>
        <div className="mt-4 flex items-center">
          {isTJRR ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none text-[9px] font-bold bg-amber-500 text-white border border-amber-600 tracking-wider uppercase">
              <Sparkles className="h-3 w-3" /> Líder Nacional
            </span>
          ) : (
            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
              Meta Estimada: <strong className="font-bold text-slate-800">2.400 pts</strong>
            </span>
          )}
        </div>
      </motion.div>

      {/* 2. Ranking Indicators */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        id="card-rankings"
        className="bg-white p-6 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between rounded-none"
      >
        <div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">Classificação</span>
            <div className="p-2 bg-indigo-900 text-white rounded-none border border-slate-950">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          
          <div className="space-y-2.5">
            <div className="flex justify-between items-baseline">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">No Porte:</span>
              <span className="text-lg font-mono font-bold text-slate-950">
                {porteRank}º <span className="text-xs text-slate-400 font-normal font-sans">de {totalInPorte}</span>
              </span>
            </div>
            <div className="h-[1px] bg-slate-200 w-full"></div>
            <div className="flex justify-between items-baseline">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Geral (TJs):</span>
              <span className="text-sm font-mono font-bold text-slate-800">
                {generalRank}º <span className="text-xs text-slate-400 font-normal font-sans">de 27</span>
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3. Resumo por Eixo (Plano de Ação) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        id="card-govtic"
        className="bg-white p-6 flex flex-col justify-between rounded-none"
      >
        <div>
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">Resumo por Eixo</span>
            <div className="p-1.5 bg-indigo-900 text-white rounded-none border border-slate-950">
              <Cpu className="h-4 w-4" />
            </div>
          </div>
          
          <div className="space-y-2.5">
            {axisStats.map((axis) => (
              <div key={axis.id} className="space-y-1">
                <div className="flex justify-between text-[10px] font-semibold">
                  <span className="text-slate-600">{axis.label}</span>
                  <span className="font-mono text-slate-900 font-bold">
                    {axis.current}/{axis.max} <span className="text-slate-400 text-[9px]">({axis.percent}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-none overflow-hidden border border-slate-200/50">
                  <div 
                    className="h-full bg-indigo-900 rounded-none transition-all duration-300" 
                    style={{ width: `${axis.percent}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

    </div>
  );
}
