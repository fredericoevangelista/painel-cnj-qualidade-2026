import React from 'react';
import { Target, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { TribunalData } from '../types';
import { motion } from 'motion/react';

interface MetasNacionaisProps {
  selectedTribunal: TribunalData;
}

interface MetaItem {
  id: string;
  name: string;
  description: string;
  value: number | null;
  target: number;
}

export default function MetasNacionais({ selectedTribunal }: MetasNacionaisProps) {
  const metaData = selectedTribunal.metasNacionais;

  const metas: MetaItem[] = [
    {
      id: 'M1',
      name: 'Meta 1 - Julgar mais processos que os distribuídos',
      description: 'Julgar quantidade maior de processos de conhecimento do que os distribuídos no ano corrente.',
      value: metaData.meta1,
      target: 100,
    },
    {
      id: 'M2-1G',
      name: 'Meta 2 - 1º Grau',
      description: 'Celeridade no 1º Grau: julgar processos mais antigos distribuídos até datas limite.',
      value: metaData.meta2_1G,
      target: 100,
    },
    {
      id: 'M2-2G',
      name: 'Meta 2 - 2º Grau',
      description: 'Celeridade no 2º Grau: julgar processos mais antigos distribuídos até datas limite.',
      value: metaData.meta2_2G,
      target: 100,
    },
    {
      id: 'M2-J',
      name: 'Meta 2 - Juizados e Turmas',
      description: 'Celeridade em Juizados Especiais e Turmas Recursais para os processos mais antigos.',
      value: metaData.meta2_Juizados,
      target: 100,
    },
    {
      id: 'M2-A',
      name: 'Meta 2 - Antigos',
      description: 'Julgamento prioritário de ações residuais extremamente antigas.',
      value: metaData.meta2_Antigos,
      target: 100,
    },
    {
      id: 'M3',
      name: 'Meta 3 - Estimular a Conciliação',
      description: 'Aumentar o índice de conciliação e soluções autocompositivas nos conflitos.',
      value: metaData.meta3,
      target: 100,
    },
    {
      id: 'M4-C',
      name: 'Meta 4 - Crimes contra Adm. Pública',
      description: 'Priorizar o julgamento de crimes contra a administração pública e correlatos.',
      value: metaData.meta4_Crimes,
      target: 100,
    },
    {
      id: 'M4-I',
      name: 'Meta 4 - Improbidade Administrativa',
      description: 'Priorizar julgamento de ações de improbidade administrativa distribuídas até o ano base.',
      value: metaData.meta4_Improbidade,
      target: 100,
    },
    {
      id: 'M5',
      name: 'Meta 5 - Impulsionar a Execução',
      description: 'Reduzir a taxa de congestionamento na fase de execução judicial.',
      value: metaData.meta5,
      target: 100,
    },
    {
      id: 'M6',
      name: 'Meta 6 - Julgar Ações Coletivas',
      description: 'Priorizar julgamento das ações coletivas relativas a interesses difusos e coletivos.',
      value: metaData.meta6,
      target: 100,
    },
    {
      id: 'M7-I',
      name: 'Meta 7 - Indígenas',
      description: 'Identificar e julgar ações relativas a populações indígenas.',
      value: metaData.meta7_Indigenas,
      target: 100,
    },
    {
      id: 'M7-Q',
      name: 'Meta 7 - Quilombolas',
      description: 'Identificar e julgar ações relativas a comunidades quilombolas.',
      value: metaData.meta7_Quilombola,
      target: 100,
    },
    {
      id: 'M8-VD',
      name: 'Meta 8 - Violência Doméstica',
      description: 'Priorizar julgamento de processos de violência doméstica e familiar contra a mulher.',
      value: metaData.meta8_VD,
      target: 100,
    },
    {
      id: 'M8-F',
      name: 'Meta 8 - Feminicídio',
      description: 'Priorizar o julgamento de crimes dolosos contra a vida - feminicídios.',
      value: metaData.meta8_Feminicidio,
      target: 100,
    },
    {
      id: 'M9',
      name: 'Meta 9 - Integrar Agenda 2030',
      description: 'Realizar ações de integração dos Objetivos de Desenvolvimento Sustentável (ODS) da ONU.',
      value: metaData.meta9,
      target: 100,
    },
    {
      id: 'M10-1G',
      name: 'Meta 10 - Saúde Magistrados (1º G)',
      description: 'Ações de promoção da saúde e qualidade de vida no primeiro grau.',
      value: metaData.meta10_1G,
      target: 100,
    },
    {
      id: 'M10-2G',
      name: 'Meta 10 - Saúde Magistrados (2º G)',
      description: 'Ações de promoção da saúde e qualidade de vida no segundo grau.',
      value: metaData.meta10_2G,
      target: 100,
    },
  ];

  // Calculate overall meta compliance score
  const validMetas = metas.filter(m => m.value !== null);
  const achievedMetas = validMetas.filter(m => (m.value ?? 0) >= m.target);
  const complianceRate = Math.round((achievedMetas.length / validMetas.length) * 100);

  return (
    <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none mb-6" id="national-targets-panel">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
            <Target className="h-4.5 w-4.5 text-indigo-900" />
            Metas Nacionais do Poder Judiciário
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Acompanhamento de cumprimento das metas e índices de produtividade estabelecidos pelo CNJ.
          </p>
        </div>
        
        {/* Compliance indicator badge */}
        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-none">
          <div className="text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Metas Cumpridas</span>
            <div className="font-mono font-bold text-slate-950 text-sm mt-0.5">
              {achievedMetas.length} / {validMetas.length} <span className="text-indigo-900 text-xs font-bold">({complianceRate}%)</span>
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

      {/* Grid of metas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border border-slate-200 bg-white" id="metas-grid-container">
        {metas.map((meta, index) => {
          const isNa = meta.value === null;
          const val = meta.value ?? 0;
          const isAchieved = val >= meta.target;
          
          return (
            <motion.div
              key={meta.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.01 }}
              className={`p-5 border border-slate-100 flex flex-col justify-between transition-all rounded-none relative overflow-hidden min-h-[175px] ${
                isNa
                  ? 'bg-slate-50/60 text-slate-400'
                  : isAchieved
                  ? 'bg-white hover:bg-slate-50/40'
                  : 'bg-amber-50/20'
              }`}
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide line-clamp-1">
                    {meta.name}
                  </h3>
                  {isNa ? (
                    <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-none shrink-0 uppercase tracking-wider">
                      N/A
                    </span>
                  ) : isAchieved ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-none border border-emerald-200 shrink-0 uppercase tracking-wider">
                      <CheckCircle2 className="h-3 w-3" /> Sim
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-none border border-amber-200 shrink-0 uppercase tracking-wider">
                      <AlertTriangle className="h-3 w-3 animate-pulse" /> {meta.target}%
                    </span>
                  )}
                </div>
                
                <p className="text-[10px] text-slate-500 leading-normal mb-4 line-clamp-3">
                  {meta.description}
                </p>
              </div>

              {!isNa && (
                <div className="space-y-2 mt-auto">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Resultado</span>
                    <strong className={`font-mono text-sm font-bold ${isAchieved ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {val.toFixed(2)}%
                    </strong>
                  </div>
                  
                  {/* Progress bar with secondary target line if needed */}
                  <div className="h-2 w-full bg-slate-100 rounded-none relative overflow-hidden border border-slate-200/50">
                    <div
                      className={`h-full rounded-none transition-all duration-500 ${
                        isAchieved ? 'bg-emerald-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, (val / meta.target) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
