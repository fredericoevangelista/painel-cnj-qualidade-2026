import React from 'react';
import { Sparkles, Trophy, Settings, RefreshCw, Check, AlertCircle, ArrowUpRight, User, ShieldAlert, SlidersHorizontal, Search } from 'lucide-react';
import { TribunalData, RequisitoPlanoAcao } from '../types';
import { motion } from 'motion/react';

interface SimuladorPontuacaoProps {
  selectedTribunal: TribunalData;
  allTribunals: TribunalData[];
  requirements: RequisitoPlanoAcao[];
  onSimulatedScoreChange: (simulatedScore: number) => void;
}

export default function SimuladorPontuacao({
  selectedTribunal,
  allTribunals,
  requirements,
  onSimulatedScoreChange,
}: SimuladorPontuacaoProps) {
  // State for search and filter of incomplete requirements
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedEixo, setSelectedEixo] = React.useState<string>('Todos');

  // State for simulated requirements (stores requirement id and boolean)
  const [simulatedReqs, setSimulatedReqs] = React.useState<Record<string, boolean>>({});

  // Reset simulator values when selected tribunal changes
  React.useEffect(() => {
    setSimulatedReqs({});
  }, [selectedTribunal]);

  // Filter requirements that are not yet fully achieved (pontuacaoAlcancada < maxPoints)
  const incompleteRequirements = React.useMemo(() => {
    return requirements.filter((req) => req.pontuacaoAlcancada < req.maxPoints);
  }, [requirements]);

  // Filtered list based on search and axis
  const filteredIncompleteReqs = React.useMemo(() => {
    return incompleteRequirements.filter((req) => {
      const matchesSearch =
        req.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.responsavel.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesEixo = selectedEixo === 'Todos' || req.eixo === selectedEixo;
      return matchesSearch && matchesEixo;
    });
  }, [incompleteRequirements, searchTerm, selectedEixo]);

  // Calculate score addition from simulated requirements
  const simulatedAddition = React.useMemo(() => {
    let sum = 0;
    // Sum points for checked requirements
    Object.entries(simulatedReqs).forEach(([id, checked]) => {
      if (checked) {
        const req = requirements.find((r) => r.id === id);
        if (req) {
          sum += (req.maxPoints - req.pontuacaoAlcancada);
        }
      }
    });
    return sum;
  }, [simulatedReqs, requirements]);

  const baseScore = selectedTribunal.total;
  const simulatedScore = baseScore + simulatedAddition;

  // Trigger callback when score changes
  React.useEffect(() => {
    onSimulatedScoreChange(simulatedScore);
  }, [simulatedScore, onSimulatedScoreChange]);

  // Recalculate Rank on the fly
  const simulatedRankings = React.useMemo(() => {
    const overallList = allTribunals.map((t) => {
      if (t.tribunal === selectedTribunal.tribunal) {
        return { ...t, total: simulatedScore };
      }
      return t;
    });
    overallList.sort((a, b) => b.total - a.total);
    const newGeneralRank = overallList.findIndex((t) => t.tribunal === selectedTribunal.tribunal) + 1;

    const porteList = overallList.filter((t) => t.porte === selectedTribunal.porte);
    const newPorteRank = porteList.findIndex((t) => t.tribunal === selectedTribunal.tribunal) + 1;

    return { general: newGeneralRank, porte: newPorteRank };
  }, [allTribunals, selectedTribunal, simulatedScore]);

  const handleToggleReq = (id: string) => {
    setSimulatedReqs((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSimulateAll = () => {
    const allSimulated: Record<string, boolean> = {};
    incompleteRequirements.forEach((req) => {
      allSimulated[req.id] = true;
    });
    setSimulatedReqs(allSimulated);
  };

  const handleReset = () => {
    setSimulatedReqs({});
    setSearchTerm('');
    setSelectedEixo('Todos');
  };

  const isTJRR = selectedTribunal.tribunal === 'TJRR';
  const totalIncompletePoints = incompleteRequirements.reduce(
    (acc, req) => acc + (req.maxPoints - req.pontuacaoAlcancada),
    0
  );

  return (
    <div className="bg-slate-900 text-white rounded-none p-6 shadow-none border-2 border-slate-950 mb-6" id="score-simulator-panel">
      
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between justify-start gap-4 border-b border-slate-800 pb-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-900 text-white rounded-none border border-slate-950">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-100 flex items-center gap-2 uppercase tracking-widest font-display">
              Simulador de Metas e Impacto de Ranking (Plano de Ação)
            </h2>
            <p className="text-[11px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
              Simule a conclusão das metas pendentes do {selectedTribunal.tribunal} para ver a nova pontuação e classificação estimada.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={handleSimulateAll}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border-2 border-slate-950 font-display"
          >
            SIMULAR TUDO
          </button>
          <button
            onClick={handleReset}
            id="btn-reset-simulator"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-850 text-slate-200 rounded-none text-[10px] font-bold uppercase tracking-wider hover:bg-slate-800 hover:text-white transition-all cursor-pointer border-2 border-slate-950 font-display"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            LIMPAR
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns - Incomplete Requirements List */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Header & Filters of the List */}
          <div className="bg-slate-950 p-4 border-2 border-slate-950 space-y-3 rounded-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest font-display flex items-center gap-1.5">
                <SlidersHorizontal className="h-4 w-4 text-amber-500" />
                REQUISITOS NÃO ALCANÇADOS ({incompleteRequirements.length} PENDENTES)
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Pontos potenciais não convertidos: <strong className="text-amber-400 font-mono font-bold">+{totalIncompletePoints} PTS</strong>
              </span>
            </div>

            {/* Filter and Search Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="BUSCAR POR NOME, CÓDIGO OU RESPONSÁVEL..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-900 border-2 border-slate-950 pl-9 pr-4 py-2 text-xs rounded-none text-white placeholder-slate-500 focus:outline-none focus:border-slate-700 uppercase tracking-wider font-mono"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {['Todos', 'Governança', 'Produtividade', 'Transparência', 'Dados e Tecnologia'].map((eixo) => (
                  <button
                    key={eixo}
                    onClick={() => setSelectedEixo(eixo)}
                    className={`px-2 py-1 text-[8px] font-black uppercase tracking-wider border-2 rounded-none transition-all ${
                      selectedEixo === eixo
                        ? 'bg-indigo-900 text-white border-indigo-700'
                        : 'bg-slate-900 text-slate-400 border-slate-950 hover:text-slate-200'
                    }`}
                  >
                    {eixo === 'Dados e Tecnologia' ? 'TECNOLOGIA' : eixo.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* List of Requirements */}
          <div className="space-y-2 max-h-[460px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent pr-1">
            {filteredIncompleteReqs.length === 0 ? (
              <div className="text-center py-12 bg-slate-950 border-2 border-slate-950 rounded-none">
                <Check className="h-8 w-8 text-emerald-500 mx-auto mb-2 animate-bounce" />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">TODOS OS REQUISITOS SELECIONADOS FORAM ATINGIDOS!</p>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">Experimente limpar os filtros ou simular novas metas.</p>
              </div>
            ) : (
              filteredIncompleteReqs.map((req) => {
                const isSimulated = !!simulatedReqs[req.id];
                const pointsDifference = req.maxPoints - req.pontuacaoAlcancada;

                return (
                  <div
                    key={req.id}
                    onClick={() => handleToggleReq(req.id)}
                    className={`p-3.5 border-2 transition-all cursor-pointer flex items-center justify-between rounded-none ${
                      isSimulated
                        ? 'bg-indigo-950/40 border-indigo-500/80'
                        : 'bg-slate-950 border-slate-950 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <input
                          type="checkbox"
                          checked={isSimulated}
                          onChange={() => {}} // handled by card onClick
                          className="h-4.5 w-4.5 text-amber-500 rounded-none bg-slate-900 border-2 border-slate-700 focus:ring-0 checked:bg-amber-500 checked:border-slate-950 cursor-pointer pointer-events-none"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9px] font-bold text-slate-300 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded-none">
                            {req.code}
                          </span>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                            {req.eixo.toUpperCase()}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-100 mt-1.5 leading-snug">
                          {req.name}
                        </h4>
                        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400">
                          <span className="flex items-center gap-1 font-semibold uppercase tracking-wider text-[9px]">
                            <User className="h-3 w-3 text-slate-500" />
                            RESP: <strong className="text-slate-300 font-bold">{req.responsavel.toUpperCase()}</strong>
                          </span>
                          <span className="text-slate-700">•</span>
                          <span className="uppercase tracking-wider text-[9px]">
                            ATUAL: <strong className="text-slate-300 font-mono font-bold">{req.pontuacaoAlcancada} / {req.maxPoints}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 ml-4">
                      <span className={`text-sm font-mono font-bold block ${isSimulated ? 'text-amber-400' : 'text-slate-400'}`}>
                        +{pointsDifference} PTS
                      </span>
                      <span className="text-[8px] uppercase font-black text-slate-500 block mt-0.5 tracking-widest">
                        {isSimulated ? 'SIMULADO' : 'PENDENTE'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Right Column - Results Card */}
        <div className="bg-slate-950 border-2 border-slate-950 rounded-none p-6 flex flex-col justify-between shadow-none relative overflow-hidden">
          {/* Subtle background decoration to look like a geometric retro/display dashboard terminal */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rotate-45 transform translate-x-12 translate-y-[-12px] border-l border-b border-indigo-500/20 pointer-events-none" />
          
          <div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-5 font-display flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-none inline-block"></span>
              RESULTADOS DA SIMULAÇÃO
            </h3>

            {/* Display-sized Monospaced Score Frame */}
            <div className="space-y-6 mb-6">
              <div className="bg-slate-900 border-2 border-slate-800 p-5 rounded-none relative">
                <span className="text-[8px] text-slate-400 font-mono font-bold uppercase tracking-widest block mb-1">NOVA PONTUAÇÃO ESTIMADA</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-6xl font-mono font-light text-amber-400 tracking-tighter" id="simulated-score-display">
                    {simulatedScore}
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-black tracking-wider">/ 2400 PTS</span>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-800/60 flex justify-between items-center text-[10px]">
                  <span className="text-slate-400 uppercase tracking-wider font-bold">GANHO REALIZADO:</span>
                  <span className="text-amber-400 font-mono font-bold">+{simulatedAddition} PONTOS</span>
                </div>
              </div>

              {/* Simulated Rankings Card */}
              <div className="bg-slate-900 border-2 border-slate-950 rounded-none p-4 space-y-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 uppercase tracking-wider text-[9px] font-black">CLASSIFICAÇÃO NO PORTE:</span>
                  <span className="font-mono font-black text-amber-300 text-lg">
                    {simulatedRankings.porte}º <span className="text-slate-400 font-bold text-[10px] font-sans uppercase">LUGAR</span>
                  </span>
                </div>
                <div className="h-[2px] bg-slate-950 w-full"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 uppercase tracking-wider text-[9px] font-black">CLASSIFICAÇÃO GERAL:</span>
                  <span className="font-mono font-black text-slate-200 text-sm">
                    {simulatedRankings.general}º <span className="text-slate-400 font-bold text-[9px] font-sans uppercase">LUGAR</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action-taking feedback message */}
          <div className="pt-4 border-t border-slate-850 text-[11px] mt-4">
            {simulatedAddition === 0 ? (
              <p className="text-slate-400 flex items-start gap-2 leading-normal uppercase tracking-wider text-[9px] font-semibold">
                <AlertCircle className="h-4 w-4 text-slate-500 shrink-0" />
                <span>CLIQUE NOS REQUISITOS NÃO CONCLUÍDOS À ESQUERDA PARA SIMULAR NOVOS PATAMARES DE EXCELÊNCIA.</span>
              </p>
            ) : isTJRR && simulatedScore >= 2350 ? (
              <p className="text-amber-300 flex flex-col gap-1 leading-normal bg-amber-500/10 border-2 border-amber-500/30 p-3.5 rounded-none">
                <span className="flex items-center gap-1.5 text-amber-400 font-black uppercase tracking-wider text-[10px]">
                  <Sparkles className="h-4 w-4 animate-bounce" />
                  SIMULAÇÃO ESPETACULAR!
                </span>
                <span className="text-[10px] font-medium leading-relaxed uppercase tracking-wider">Com {simulatedScore} pontos, o TJRR consolida sua liderança absoluta com pontuação máxima no CNJ!</span>
              </p>
            ) : (
              <p className="text-emerald-400 flex flex-col gap-1 leading-normal bg-emerald-500/10 border-2 border-emerald-500/30 p-3.5 rounded-none">
                <span className="flex items-center gap-1.5 text-emerald-400 font-black uppercase tracking-wider text-[10px]">
                  <Check className="h-4 w-4" />
                  PROJEÇÃO ATIVA
                </span>
                <span className="text-[10px] font-medium leading-relaxed uppercase tracking-wider">As melhorias simuladas elevam o {selectedTribunal.tribunal} em <strong className="font-bold">+{simulatedAddition} pontos</strong> no painel de acompanhamento!</span>
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}

