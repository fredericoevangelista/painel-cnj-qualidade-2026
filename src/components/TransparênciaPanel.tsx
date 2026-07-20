import React from 'react';
import { Eye, User, Info, CheckCircle2 } from 'lucide-react';
import { TribunalData, RequisitoPlanoAcao } from '../types';
import { motion } from 'motion/react';

interface TransparênciaPanelProps {
  selectedTribunal: TribunalData;
  requirements: RequisitoPlanoAcao[];
  onUpdateRequirement?: (id: string, field: keyof RequisitoPlanoAcao, value: any) => void;
}

export default function TransparênciaPanel({ 
  selectedTribunal, 
  requirements, 
  onUpdateRequirement 
}: TransparênciaPanelProps) {
  
  const isTJRR = selectedTribunal.tribunal === 'TJRR';

  // Filter requirements for Eixo III
  const axisRequirements = requirements.filter(r => r.eixo === 'Transparência');
  const t1 = axisRequirements.find(r => r.id === 'T1');
  const t2 = axisRequirements.find(r => r.id === 'T2');

  const transparencyPoints = isTJRR 
    ? (t1?.pontuacaoAlcancada ?? 100)
    : Math.round((t1?.pontuacaoAlcancada ?? 100) * (selectedTribunal.transparencia / 100));

  const ouvidoriaPoints = isTJRR
    ? (t2?.pontuacaoAlcancada ?? 40)
    : selectedTribunal.transparencia >= 100 ? 40 : 20;

  const totalTranspMax = 140; // 100 (Ranking) + 40 (Ouvidoria)
  const totalTranspScore = transparencyPoints + ouvidoriaPoints;
  const complianceRate = Math.round((totalTranspScore / totalTranspMax) * 100);

  const statusColors = {
    'Não Iniciado': 'bg-slate-100 text-slate-700 border-slate-300',
    'Em Andamento': 'bg-indigo-50 text-indigo-800 border-indigo-300',
    'Atenção': 'bg-amber-50 text-amber-800 border-amber-300',
    'Concluído': 'bg-emerald-50 text-emerald-800 border-emerald-300'
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none mb-6 animate-fade-in" id="transparency-axis-panel">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
            <Eye className="h-4.5 w-4.5 text-indigo-900" />
            Eixo III: Transparência Ativa e Ouvidoria ({selectedTribunal.tribunal})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Transparência ativa de dados de gestão administrativa, financeira e tempo de resposta e resolutividade de ouvidorias judiciais.
          </p>
        </div>

        {/* Scoring Badge */}
        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-none">
          <div className="text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pontuação no Eixo</span>
            <div className="font-mono font-bold text-slate-950 text-sm mt-0.5">
              {totalTranspScore} / {totalTranspMax} <span className="text-indigo-900 font-bold">({complianceRate}%)</span>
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
            <strong>Modo de Edição Ativo (TJRR):</strong> Você pode ajustar os responsáveis, pontuações alcançadas e o status de cada um dos 2 requisitos de Transparência diretamente nesta tela. As alterações serão salvas localmente em tempo real.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Metric 1: Ranking de Transparência */}
        {t1 && (
          <div className="bg-white border border-slate-200 rounded-none p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-6 gap-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-none uppercase">{t1.code}</span>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display mt-2.5">
                    {t1.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1">{t1.description}</p>
                </div>
                <div className="p-2 bg-indigo-900 text-white border border-slate-950 rounded-none shrink-0 font-bold font-mono text-xs">
                  {transparencyPoints}p / {t1.maxPoints}p
                </div>
              </div>

              <div className="space-y-4">
                {/* Progress bar and Score */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-600 font-semibold">Aproveitamento Alvo:</span>
                    <span className="font-mono font-bold text-slate-950">
                      {isTJRR ? `${Math.round((transparencyPoints / t1.maxPoints) * 100)}%` : `${selectedTribunal.transparencia}%`}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-none overflow-hidden border border-slate-200/50">
                    <div 
                      className="h-full bg-indigo-900 rounded-none" 
                      style={{ width: `${isTJRR ? (transparencyPoints / t1.maxPoints) * 100 : selectedTribunal.transparencia}%` }} 
                    />
                  </div>
                </div>

                {isTJRR && onUpdateRequirement ? (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-slate-800 rounded-none">
                        <User className="absolute left-2 h-3 w-3 text-slate-400" />
                        <input
                          type="text"
                          value={t1.responsavel}
                          onChange={(e) => onUpdateRequirement(t1.id, 'responsavel', e.target.value)}
                          className="w-full bg-transparent pl-7 pr-2 py-1 text-[11px] focus:outline-none font-medium text-slate-800"
                          placeholder="Responsável..."
                        />
                      </div>

                      <select
                        value={t1.status}
                        onChange={(e) => onUpdateRequirement(t1.id, 'status', e.target.value)}
                        className={`w-full text-left px-2 py-1 text-[10px] font-bold uppercase tracking-wider border rounded-none cursor-pointer focus:outline-none focus:border-slate-800 ${statusColors[t1.status]}`}
                      >
                        <option value="Não Iniciado">Não Iniciado</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Atenção">Atenção</option>
                        <option value="Concluído">Concluído</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-3 bg-slate-50 p-2 border border-slate-200">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Ajustar Pontuação:</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="range"
                          min={0}
                          max={t1.maxPoints}
                          value={t1.pontuacaoAlcancada}
                          onChange={(e) => onUpdateRequirement(t1.id, 'pontuacaoAlcancada', parseInt(e.target.value) || 0)}
                          className="w-24 h-1 bg-slate-200 appearance-none cursor-pointer accent-indigo-900"
                        />
                        <input
                          type="number"
                          min={0}
                          max={t1.maxPoints}
                          value={t1.pontuacaoAlcancada}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            onUpdateRequirement(t1.id, 'pontuacaoAlcancada', Math.min(t1.maxPoints, Math.max(0, val)));
                          }}
                          className="w-10 bg-white border border-slate-300 text-center text-[10px] font-mono font-bold focus:outline-none py-0.5"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3.5 border-t border-slate-150 flex items-center justify-between text-[9px] text-slate-400 uppercase tracking-wider font-semibold">
                    <span>Responsável: <strong className="text-slate-700">{t1.responsavel}</strong></span>
                    <span className={`px-2 py-0.5 border font-bold ${statusColors[t1.status]}`}>
                      {t1.status}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Metric 2: Ouvidoria do Tribunal */}
        {t2 && (
          <div className="bg-white border border-slate-200 rounded-none p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-6 gap-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-none uppercase">{t2.code}</span>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display mt-2.5">
                    {t2.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1">{t2.description}</p>
                </div>
                <div className="p-2 bg-indigo-900 text-white border border-slate-950 rounded-none shrink-0 font-bold font-mono text-xs">
                  {ouvidoriaPoints}p / {t2.maxPoints}p
                </div>
              </div>

              <div className="space-y-4">
                {/* Progress bar and Score */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-600 font-semibold">Aproveitamento Alvo:</span>
                    <span className="font-mono font-bold text-slate-950">
                      {isTJRR ? `${Math.round((ouvidoriaPoints / t2.maxPoints) * 100)}%` : `${selectedTribunal.transparencia >= 100 ? 100 : 90}%`}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-none overflow-hidden border border-slate-200/50">
                    <div 
                      className="h-full bg-indigo-900 rounded-none" 
                      style={{ width: `${isTJRR ? (ouvidoriaPoints / t2.maxPoints) * 100 : (selectedTribunal.transparencia >= 100 ? 100 : 90)}%` }} 
                    />
                  </div>
                </div>

                {isTJRR && onUpdateRequirement ? (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-slate-800 rounded-none">
                        <User className="absolute left-2 h-3 w-3 text-slate-400" />
                        <input
                          type="text"
                          value={t2.responsavel}
                          onChange={(e) => onUpdateRequirement(t2.id, 'responsavel', e.target.value)}
                          className="w-full bg-transparent pl-7 pr-2 py-1 text-[11px] focus:outline-none font-medium text-slate-800"
                          placeholder="Responsável..."
                        />
                      </div>

                      <select
                        value={t2.status}
                        onChange={(e) => onUpdateRequirement(t2.id, 'status', e.target.value)}
                        className={`w-full text-left px-2 py-1 text-[10px] font-bold uppercase tracking-wider border rounded-none cursor-pointer focus:outline-none focus:border-slate-800 ${statusColors[t2.status]}`}
                      >
                        <option value="Não Iniciado">Não Iniciado</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Atenção">Atenção</option>
                        <option value="Concluído">Concluído</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-3 bg-slate-50 p-2 border border-slate-200">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Ajustar Pontuação:</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="range"
                          min={0}
                          max={t2.maxPoints}
                          value={t2.pontuacaoAlcancada}
                          onChange={(e) => onUpdateRequirement(t2.id, 'pontuacaoAlcancada', parseInt(e.target.value) || 0)}
                          className="w-24 h-1 bg-slate-200 appearance-none cursor-pointer accent-indigo-900"
                        />
                        <input
                          type="number"
                          min={0}
                          max={t2.maxPoints}
                          value={t2.pontuacaoAlcancada}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            onUpdateRequirement(t2.id, 'pontuacaoAlcancada', Math.min(t2.maxPoints, Math.max(0, val)));
                          }}
                          className="w-10 bg-white border border-slate-300 text-center text-[10px] font-mono font-bold focus:outline-none py-0.5"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3.5 border-t border-slate-150 flex items-center justify-between text-[9px] text-slate-400 uppercase tracking-wider font-semibold">
                    <span>Responsável: <strong className="text-slate-700">{t2.responsavel}</strong></span>
                    <span className={`px-2 py-0.5 border font-bold ${statusColors[t2.status]}`}>
                      {t2.status}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
