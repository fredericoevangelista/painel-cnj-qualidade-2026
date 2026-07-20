import React, { useState } from 'react';
import { Database, CheckCircle2, AlertTriangle, User, Info, Cpu, ListChecks } from 'lucide-react';
import { TribunalData, RequisitoPlanoAcao } from '../types';
import { motion } from 'motion/react';

interface SaneamentoDataJudProps {
  selectedTribunal: TribunalData;
  requirements: RequisitoPlanoAcao[];
  onUpdateRequirement?: (id: string, field: keyof RequisitoPlanoAcao, value: any) => void;
}

interface SaneamentoIndicator {
  id: string;
  name: string;
  code: string;
  points: number;
  maxPoints: number;
  description: string;
}

export default function SaneamentoDataJud({ 
  selectedTribunal, 
  requirements, 
  onUpdateRequirement 
}: SaneamentoDataJudProps) {
  const [subTab, setSubTab] = useState<'requisitos' | 'detalhado'>('requisitos');
  const isTJRR = selectedTribunal.tribunal === 'TJRR';

  // Filter requirements for Eixo IV
  const axisRequirements = requirements.filter(r => r.eixo === 'Dados e Tecnologia');

  // Point metrics
  const totalDadosMax = axisRequirements.reduce((acc, req) => acc + req.maxPoints, 0); // 660
  
  const totalDadosScore = isTJRR 
    ? axisRequirements.reduce((acc, req) => acc + req.pontuacaoAlcancada, 0)
    : axisRequirements.reduce((acc, req) => {
        // Estimate score for other tribunals proportionally based on their total score
        const ratio = selectedTribunal.total / 957; // TJRR baseline total is 957
        const simulated = Math.round(req.pontuacaoAlcancada * ratio);
        return acc + Math.min(req.maxPoints, Math.max(0, simulated));
      }, 0);

  const complianceRate = Math.round((totalDadosScore / totalDadosMax) * 100);

  const data = selectedTribunal.saneamentoDataJud;

  // Saneamento checkpoints list for informational detail tab
  const indicators: SaneamentoIndicator[] = [
    {
      id: 'I-a1',
      code: 'Art. 12, I - a.1',
      name: 'Assuntos Válidos TPU (Nível 3+)',
      points: data?.assuntosValidos ?? 10,
      maxPoints: 10,
      description: 'Associação correta de classes e assuntos na Tabela Processual Unificada em nível detalhado.'
    },
    {
      id: 'I-a2',
      code: 'Art. 12, I - a.2',
      name: 'Movimento Nacional em Último Nível',
      points: data?.movimentoNacional ?? 10,
      maxPoints: 10,
      description: 'Códigos de movimentos aplicados representam o último grau hierárquico das tabelas do CNJ.'
    },
    {
      id: 'I-b1',
      code: 'Art. 12, I - b.1',
      name: 'Polo Ativo CPF/CNPJ Válido',
      points: data?.poloAtivo ?? 10,
      maxPoints: 10,
      description: 'Consistência de nomes e CPFs/CNPJs válidos do polo ativo na distribuição.'
    },
    {
      id: 'I-b2',
      code: 'Art. 12, I - b.2',
      name: 'Polo Passivo CPF/CNPJ Válido',
      points: data?.poloPassivo ?? 10,
      maxPoints: 10,
      description: 'Filtro e saneamento de documentos cadastrados do polo demandado.'
    },
    {
      id: 'I-c6',
      code: 'Art. 12, I - c.6',
      name: 'Magistrado com CPF em Julgamento',
      points: data?.magistradoCpf ?? 10,
      maxPoints: 10,
      description: 'Associação de CPFs homologados a juízes prolatores de sentenças e acórdãos.'
    },
    {
      id: 'IV',
      code: 'Art. 12, IV',
      name: 'Tramitação 100% Eletrônica',
      points: data?.tramitarEletronico ?? 50,
      maxPoints: 50,
      description: 'Virtualização e digitalização total de processos físicos ativos do tribunal.'
    }
  ];

  const statusColors = {
    'Não Iniciado': 'bg-slate-100 text-slate-700 border-slate-300',
    'Em Andamento': 'bg-indigo-50 text-indigo-800 border-indigo-300',
    'Atenção': 'bg-amber-50 text-amber-800 border-amber-300',
    'Concluído': 'bg-emerald-50 text-emerald-800 border-emerald-300'
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none mb-6 animate-fade-in" id="tecnologia-axis-panel">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-indigo-900" />
            Eixo IV: Dados, Tecnologia e Fidedignidade ({selectedTribunal.tribunal})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Governança de tecnologia da informação, virtualização processual completa, higienização de dados do DataJud e interoperabilidade com plataformas nacionais.
          </p>
        </div>

        {/* Scoring Badge */}
        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-none">
          <div className="text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pontuação no Eixo</span>
            <div className="font-mono font-bold text-slate-950 text-sm mt-0.5">
              {totalDadosScore} / {totalDadosMax} <span className="text-indigo-900 font-bold">({complianceRate}%)</span>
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

      {/* Axis Sub-navigation */}
      <div className="flex gap-2 mb-6 border-b border-slate-200">
        <button
          onClick={() => setSubTab('requisitos')}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 rounded-none transition-all cursor-pointer ${
            subTab === 'requisitos'
              ? 'border-indigo-900 text-indigo-950'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Acompanhamento dos Requisitos (660 pts)
        </button>
        <button
          onClick={() => setSubTab('detalhado')}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 rounded-none transition-all cursor-pointer ${
            subTab === 'detalhado'
              ? 'border-indigo-900 text-indigo-950'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Checklist de Saneamento DataJud
        </button>
      </div>

      {isTJRR && subTab === 'requisitos' && (
        <div className="mb-6 p-4 bg-indigo-50/50 border border-indigo-100 text-[11px] text-indigo-950 leading-relaxed flex items-start gap-2.5">
          <Info className="h-4.5 w-4.5 text-indigo-900 shrink-0 mt-0.5" />
          <span>
            <strong>Modo de Edição Ativo (TJRR):</strong> Você pode ajustar os responsáveis, pontuações alcançadas e o status de cada um dos 11 requisitos de Dados & Tecnologia diretamente nesta tela. As alterações serão salvas localmente em tempo real.
          </span>
        </div>
      )}

      {/* Render subTab contents */}
      {subTab === 'requisitos' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4" id="tecnologia-checklist-requisitos">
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
                    
                    <span className="text-xs font-mono font-bold text-slate-700">
                      {score} / {req.maxPoints} pts
                    </span>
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
      ) : (
        <div className="space-y-6" id="sistemas-checklist-informational">
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-none text-xs text-slate-600 flex items-start gap-2.5">
            <Database className="h-5 w-5 text-indigo-900 shrink-0" />
            <div>
              <h4 className="font-bold text-slate-900 uppercase">Validação Cadastral Integrada ao DataJud</h4>
              <p className="mt-1">Detalhamento dos principais indicadores de consistência de tabelas, processos e partes validados mensalmente pela Corregedoria Geral da Justiça do TJRR.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {indicators.map((ind) => {
              const score = isTJRR ? ind.points : Math.round(ind.points * (selectedTribunal.total / 957));
              const isFull = score === ind.maxPoints;
              return (
                <div key={ind.id} className="border border-slate-200 p-4 rounded-none bg-white flex items-start gap-3.5">
                  <div className={`p-1 rounded-none border text-white ${isFull ? 'bg-emerald-600 border-emerald-700' : 'bg-amber-500 border-amber-600'}`}>
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-none">{ind.code}</span>
                      <span className="text-xs font-mono font-bold text-slate-700">{score} / {ind.maxPoints} pts</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase">{ind.name}</h4>
                    <p className="text-[10px] text-slate-500 leading-normal">{ind.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
