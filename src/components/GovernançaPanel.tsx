import React from 'react';
import { Scale, CheckCircle2, AlertTriangle, User, Info, AlertCircle } from 'lucide-react';
import { TribunalData, RequisitoPlanoAcao } from '../types';
import { motion } from 'motion/react';

interface GovernançaPanelProps {
  selectedTribunal: TribunalData;
  requirements: RequisitoPlanoAcao[];
  onUpdateRequirement?: (id: string, field: keyof RequisitoPlanoAcao, value: any) => void;
}

export default function GovernançaPanel({ 
  selectedTribunal, 
  requirements, 
  onUpdateRequirement 
}: GovernançaPanelProps) {
  
  const isTJRR = selectedTribunal.tribunal === 'TJRR';

  // Filter requirements for Eixo I
  const axisRequirements = requirements.filter(r => r.eixo === 'Governança');

  // Point metrics
  const totalGovernançaMax = axisRequirements.reduce((acc, req) => acc + req.maxPoints, 0); // 825
  
  const totalGovernançaScore = isTJRR 
    ? axisRequirements.reduce((acc, req) => acc + req.pontuacaoAlcancada, 0)
    : axisRequirements.reduce((acc, req) => {
        // Estimate score for other tribunals proportionally based on their total score
        const ratio = selectedTribunal.total / 957; // TJRR baseline total is 957
        const simulated = Math.round(req.pontuacaoAlcancada * ratio);
        return acc + Math.min(req.maxPoints, Math.max(0, simulated));
      }, 0);

  const complianceRate = Math.round((totalGovernançaScore / totalGovernançaMax) * 100);

  const statusColors = {
    'Não Iniciado': 'bg-slate-100 text-slate-700 border-slate-300',
    'Em Andamento': 'bg-indigo-50 text-indigo-800 border-indigo-300',
    'Atenção': 'bg-amber-50 text-amber-800 border-amber-300',
    'Concluído': 'bg-emerald-50 text-emerald-800 border-emerald-300'
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none mb-6 animate-fade-in" id="governance-axis-panel">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
            <Scale className="h-4.5 w-4.5 text-indigo-900 animate-pulse" />
            Eixo I: Governança do Poder Judiciário ({selectedTribunal.tribunal})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Planejamento estratégico, implementação de políticas públicas de acessibilidade, equidade de gênero/raça e sustentabilidade ambiental.
          </p>
        </div>

        {/* Scoring Badge */}
        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-none">
          <div className="text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pontuação no Eixo</span>
            <div className="font-mono font-bold text-slate-950 text-sm mt-0.5">
              {totalGovernançaScore} / {totalGovernançaMax} <span className="text-indigo-900 font-bold">({complianceRate}%)</span>
            </div>
          </div>
          <div className="w-[1px] h-8 bg-slate-200"></div>
          <span className={`text-[9px] font-bold px-2.5 py-1 rounded-none border uppercase tracking-widest ${
            complianceRate >= 90
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : complianceRate >= 70
              ? 'bg-amber-50 text-amber-800 border-amber-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}>
            {complianceRate >= 90 ? 'Excelente' : complianceRate >= 70 ? 'Bom' : 'Atenção'}
          </span>
        </div>
      </div>

      {isTJRR && (
        <div className="mb-6 p-4 bg-indigo-50/50 border border-indigo-100 text-[11px] text-indigo-950 leading-relaxed flex items-start gap-2.5">
          <Info className="h-4.5 w-4.5 text-indigo-900 shrink-0 mt-0.5" />
          <span>
            <strong>Modo de Edição Ativo (TJRR):</strong> Você pode ajustar os responsáveis, pontuações alcançadas e o status de cada um dos 28 requisitos de Governança diretamente nesta tela. As alterações serão salvas localmente em tempo real.
          </span>
        </div>
      )}

      {/* Grid of Governance Requirements */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4" id="governance-checklist">
        {axisRequirements.map((req, index) => {
          // Get dynamic score/values
          const score = isTJRR 
            ? req.pontuacaoAlcancada 
            : Math.min(req.maxPoints, Math.max(0, Math.round(req.pontuacaoAlcancada * (selectedTribunal.total / 957))));
          
          const isFull = score === req.maxPoints;
          const isZero = score === 0;

          return (
            <motion.div
              key={req.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.12, delay: index * 0.01 }}
              className={`p-5 border border-slate-200 flex flex-col justify-between hover:border-slate-350 transition-all rounded-none ${
                isZero
                  ? 'bg-rose-50/10'
                  : isFull
                  ? 'bg-white hover:bg-slate-50/30'
                  : 'bg-amber-50/10'
              }`}
            >
              <div>
                {/* Header row */}
                <div className="flex justify-between items-start gap-2 mb-3">
                  <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-none uppercase">
                    {req.code}
                  </span>
                  
                  {isTJRR ? (
                    <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 border border-slate-200">
                      {score} / {req.maxPoints} pts
                    </span>
                  ) : (
                    <span className="text-xs font-mono font-bold text-slate-700">
                      {score} / {req.maxPoints} pts
                    </span>
                  )}
                </div>

                {/* Name & Description */}
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide leading-tight mb-1.5">
                  {req.name}
                </h4>
                
                <p className="text-[10px] text-slate-500 leading-normal mb-4">
                  {req.description}
                </p>
              </div>

              {/* Editable Fields for TJRR */}
              {isTJRR && onUpdateRequirement ? (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Responsável */}
                    <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-slate-800 rounded-none">
                      <User className="absolute left-2 h-3 w-3 text-slate-400" />
                      <input
                        type="text"
                        value={req.responsavel}
                        onChange={(e) => onUpdateRequirement(req.id, 'responsavel', e.target.value)}
                        className="w-full bg-transparent pl-7 pr-2 py-1 text-[11px] focus:outline-none font-medium text-slate-800"
                        placeholder="Responsável..."
                      />
                    </div>

                    {/* Status Dropdown */}
                    <select
                      value={req.status}
                      onChange={(e) => onUpdateRequirement(req.id, 'status', e.target.value)}
                      className={`w-full text-left px-2 py-1 text-[10px] font-bold uppercase tracking-wider border rounded-none cursor-pointer focus:outline-none focus:border-slate-800 ${statusColors[req.status]}`}
                    >
                      <option value="Não Iniciado">Não Iniciado</option>
                      <option value="Em Andamento">Em Andamento</option>
                      <option value="Atenção">Atenção</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-3 bg-slate-50 p-2 border border-slate-200">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Pontos Alcançados:</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="range"
                        min={0}
                        max={req.maxPoints}
                        value={req.pontuacaoAlcancada}
                        onChange={(e) => onUpdateRequirement(req.id, 'pontuacaoAlcancada', parseInt(e.target.value) || 0)}
                        className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-900"
                      />
                      <input
                        type="number"
                        min={0}
                        max={req.maxPoints}
                        value={req.pontuacaoAlcancada}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          onUpdateRequirement(req.id, 'pontuacaoAlcancada', Math.min(req.maxPoints, Math.max(0, val)));
                        }}
                        className="w-10 bg-white border border-slate-300 text-center text-[10px] font-mono font-bold focus:outline-none py-0.5"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="pt-3.5 border-t border-slate-150 flex items-center justify-between text-[9px] text-slate-400 uppercase tracking-wider font-semibold">
                  <span>Responsável: <strong className="text-slate-700">{req.responsavel}</strong></span>
                  <span className={`px-2 py-0.5 border font-bold ${statusColors[req.status]}`}>
                    {req.status}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

    </div>
  );
}
