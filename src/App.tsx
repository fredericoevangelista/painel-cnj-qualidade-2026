import React, { useState } from 'react';
import { tribunalsData } from './data/tribunals';
import { TribunalData, PorteTribunal, RequisitoPlanoAcao } from './types';
import Header from './components/Header';
import MetricsOverview from './components/MetricsOverview';
import RankingChart from './components/RankingChart';
import GovernançaPanel from './components/GovernançaPanel';
import ProdutividadePanel from './components/ProdutividadePanel';
import TransparênciaPanel from './components/TransparênciaPanel';
import SaneamentoDataJud from './components/SaneamentoDataJud';
import SimuladorPontuacao from './components/SimuladorPontuacao';
import PlanoDeAcaoTJRR from './components/PlanoDeAcaoTJRR';
import { baselineRequirements } from './data/requirementsData';
import { fallbackDriveRequirements } from './data/driveDataFallback';
import { parseDriveCSV } from './utils/driveParser';
import { motion } from 'motion/react';
import { Award, BarChart3, Target, Database, Settings, Sparkles, Scale, Info, ChevronRight, Eye, ClipboardList } from 'lucide-react';

export default function App() {
  const [selectedTribunalName, setSelectedTribunalName] = useState<string>('TJRR');
  const [selectedPorteFilter, setSelectedPorteFilter] = useState<PorteTribunal | 'Todos'>('Todos');
  const [activeTab, setActiveTab] = useState<'ranking' | 'plano_acao' | 'governanca' | 'produtividade' | 'transparencia' | 'tecnologia' | 'simulador'>('ranking');
  const [simulatedScore, setSimulatedScore] = useState<number>(2172);

  // Initialize and persist requirements in state
  const [requirements, setRequirements] = useState<RequisitoPlanoAcao[]>(() => {
    const saved = localStorage.getItem('tjrr_requirements_2026');
    
    const isUnitName = (name: string) => {
      const normalized = name.toLowerCase();
      return (
        normalized.includes('sgp') ||
        normalized.includes('stic') ||
        normalized.includes('corregedoria') ||
        normalized.includes('cgj') ||
        normalized.includes('gmf') ||
        normalized.includes('cejusc') ||
        normalized.includes('npj') ||
        normalized.includes('secretaria') ||
        normalized.includes('presidência') ||
        normalized.includes('coordenadoria') ||
        normalized.includes('nupemec') ||
        normalized.includes('comissão') ||
        normalized.includes('tribunal') ||
        normalized.includes('assessoria') ||
        normalized.includes('ascom') ||
        normalized.includes('ouvidoria') ||
        normalized.includes('ejurr') ||
        normalized.includes('setor') ||
        normalized.includes('unidade') ||
        normalized.includes('a definir') ||
        normalized === ''
      );
    };

    if (saved) {
      try {
        const parsed: RequisitoPlanoAcao[] = JSON.parse(saved);
        // Migrate unit names to person names from baseline
        return parsed.map((savedReq) => {
          const match = baselineRequirements.find((b) => b.id === savedReq.id);
          if (match) {
            if (isUnitName(savedReq.responsavel) && match.responsavelDefault && match.responsavelDefault !== 'A definir') {
              return {
                ...savedReq,
                responsavel: match.responsavelDefault,
                name: match.name,
                description: match.description,
                maxPoints: match.maxPoints,
                alineas: match.alineas,
                envioDocumento: match.envioDocumento
              };
            }
            return {
              ...savedReq,
              name: match.name,
              description: match.description,
              maxPoints: match.maxPoints,
              alineas: match.alineas,
              envioDocumento: match.envioDocumento
            };
          }
          return savedReq;
        });
      } catch (e) {
        console.error('Error loading saved requirements', e);
      }
    }
    // Fallback mapping from baselineRequirements merged with Google Drive fallback scores for TJRR
    return baselineRequirements.map((r) => {
      const driveReq = fallbackDriveRequirements.find(dr => dr.id === r.id);
      const score = driveReq && driveReq.scores['TJRR'] !== undefined ? driveReq.scores['TJRR'] : (r.defaultPoints || 0);
      return {
        ...r,
        responsavel: r.responsavelDefault || 'A definir',
        pontuacaoAlcancada: score,
        status: score === r.maxPoints ? 'Concluído' : score === 0 ? 'Não Iniciado' : 'Em Andamento',
      };
    });
  });

  // Save requirements state to localStorage on every change
  React.useEffect(() => {
    localStorage.setItem('tjrr_requirements_2026', JSON.stringify(requirements));
  }, [requirements]);

  // State for customized scores of OTHER tribunals
  const [customTribunalScores, setCustomTribunalScores] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('cnj_custom_tribunal_scores_2026');
    return saved ? JSON.parse(saved) : {};
  });

  React.useEffect(() => {
    localStorage.setItem('cnj_custom_tribunal_scores_2026', JSON.stringify(customTribunalScores));
  }, [customTribunalScores]);

  // State for dynamic Google Drive fetched data
  const [liveDriveData, setLiveDriveData] = useState<{
    requirements: typeof fallbackDriveRequirements | null;
    totals: Record<string, number> | null;
    isLive: boolean;
  }>({
    requirements: null,
    totals: null,
    isLive: false
  });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLatestDriveData = React.useCallback((showLoader = false) => {
    if (showLoader) setIsRefreshing(true);
    fetch('/api/drive-data')
      .then(res => {
        if (!res.ok) throw new Error('Falha ao obter dados do servidor proxy');
        return res.text();
      })
      .then(text => {
        try {
          const parsed = parseDriveCSV(text);
          // Map to the required structure
          const requirementsMapped = parsed.requirements.map(req => ({
            id: req.id,
            eixo: req.eixo as any,
            name: req.name,
            maxPoints: req.maxPoints,
            scores: req.scores
          }));
          setLiveDriveData({
            requirements: requirementsMapped,
            totals: parsed.totals,
            isLive: true
          });
          console.log('Dados do Google Drive sincronizados com sucesso!');
        } catch (err: any) {
          console.error('Erro ao processar CSV do Google Drive:', err);
        }
      })
      .catch(err => {
        console.warn('Usando dados estáticos de backup do Google Drive:', err.message);
      })
      .finally(() => {
        if (showLoader) {
          setTimeout(() => setIsRefreshing(false), 500); // Small delay for visual feedback
        }
      });
  }, []);

  // Initial fetch on mount
  React.useEffect(() => {
    fetchLatestDriveData();
  }, [fetchLatestDriveData]);

  // Polling: auto-refresh every 10 seconds to fetch changes dynamically
  React.useEffect(() => {
    const interval = setInterval(() => {
      fetchLatestDriveData(false);
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchLatestDriveData]);

  // Synchronize dynamic fetched Google Drive requirements to TJRR requirements state
  React.useEffect(() => {
    if (liveDriveData.requirements) {
      setRequirements((prev) =>
        prev.map((req) => {
          const driveReq = liveDriveData.requirements!.find((dr) => dr.id === req.id);
          const score = driveReq && driveReq.scores['TJRR'] !== undefined ? driveReq.scores['TJRR'] : req.pontuacaoAlcancada;
          return {
            ...req,
            pontuacaoAlcancada: score,
            status: score === req.maxPoints ? 'Concluído' : score === 0 ? 'Não Iniciado' : 'Em Andamento',
          };
        })
      );
    }
  }, [liveDriveData.requirements]);

  // State for customized requirement scores of OTHER tribunals
  const [customTribunalRequirements, setCustomTribunalRequirements] = useState<Record<string, Record<string, number>>>(() => {
    const saved = localStorage.getItem('cnj_custom_tribunal_requirements_2026');
    return saved ? JSON.parse(saved) : {};
  });

  React.useEffect(() => {
    localStorage.setItem('cnj_custom_tribunal_requirements_2026', JSON.stringify(customTribunalRequirements));
  }, [customTribunalRequirements]);

  // Scaled tribunals data using the 2400 point scale
  const scaledTribunals = React.useMemo(() => {
    return tribunalsData.map((t) => {
      if (t.tribunal === 'TJRR') {
        const totalAlcancado = requirements.reduce((acc, req) => acc + req.pontuacaoAlcancada, 0);
        return { 
          ...t, 
          total: totalAlcancado,
          iGovTicMaturidade: totalAlcancado >= 2100 ? 'Excelência' : t.iGovTicMaturidade
        };
      } else {
        // If there are detailed requirement scores imported/saved, the total score is their sum
        const customReqs = customTribunalRequirements[t.tribunal];
        if (customReqs && Object.keys(customReqs).length > 0) {
          const sum = requirements.reduce((acc, req) => {
            const score = customReqs[req.id] !== undefined ? customReqs[req.id] : 0;
            return acc + score;
          }, 0);
          return {
            ...t,
            total: sum,
            iGovTicMaturidade: sum >= 2100 ? 'Excelência' : t.iGovTicMaturidade
          };
        }

        // Use custom override, live Drive totals, or the static fallback total
        const liveTotal = liveDriveData.totals ? liveDriveData.totals[t.tribunal] : undefined;
        const hasOverride = customTribunalScores[t.tribunal] !== undefined;
        const resolvedTotal = hasOverride 
          ? customTribunalScores[t.tribunal]! 
          : (liveTotal !== undefined ? liveTotal : t.total);

        return {
          ...t,
          total: resolvedTotal,
          iGovTicMaturidade: resolvedTotal >= 2100 ? 'Excelência' : t.iGovTicMaturidade
        };
      }
    });
  }, [requirements, customTribunalScores, customTribunalRequirements, liveDriveData.totals]);

  // Get current active tribunal object from scaledTribunals list
  const selectedTribunal = React.useMemo(() => {
    return scaledTribunals.find((t) => t.tribunal === selectedTribunalName) || scaledTribunals[0];
  }, [scaledTribunals, selectedTribunalName]);

  // Memoized requirements of the currently selected tribunal (for panel displays)
  const currentTribunalRequirements = React.useMemo(() => {
    if (selectedTribunalName === 'TJRR') {
      return requirements;
    }
    const customReqs = customTribunalRequirements[selectedTribunalName] || {};
    return requirements.map((req) => {
      let score: number;
      if (customReqs[req.id] !== undefined) {
        score = customReqs[req.id];
      } else {
        // Look up the exact score of this requirement for this tribunal from Google Drive data
        const driveRequirementsList = liveDriveData.requirements || fallbackDriveRequirements;
        const driveReq = driveRequirementsList.find((dr) => dr.id === req.id);
        const driveScore = driveReq && driveReq.scores[selectedTribunalName] !== undefined 
          ? driveReq.scores[selectedTribunalName] 
          : undefined;

        if (driveScore !== undefined) {
          score = driveScore;
        } else {
          // Proportional fallback based on tribunal's total relative to 2400
          const ratio = selectedTribunal.total / 2400;
          const simulated = Math.round(req.maxPoints * ratio);
          score = Math.min(req.maxPoints, Math.max(0, simulated));
        }
      }
      return {
        ...req,
        pontuacaoAlcancada: score,
        status: score === req.maxPoints ? 'Concluído' : score === 0 ? 'Não Iniciado' : 'Em Andamento',
      };
    });
  }, [selectedTribunalName, requirements, customTribunalRequirements, selectedTribunal.total, liveDriveData.requirements]);

  // Sync simulated score limit reset when switching selected tribunal or when official total updates
  React.useEffect(() => {
    setSimulatedScore(selectedTribunal.total);
  }, [selectedTribunalName, selectedTribunal.total]);

  // Check if simulation is active (simulated score is different from official score)
  const isSimulationActive = simulatedScore !== selectedTribunal.total;

  // Create a copy of the active tribunal with simulated score if applicable
  const currentTribunalContext = isSimulationActive
    ? { ...selectedTribunal, total: simulatedScore }
    : selectedTribunal;

  // State handlers for requirement changes
  const handleUpdateRequirement = (id: string, field: keyof RequisitoPlanoAcao, value: any) => {
    setRequirements((prev) =>
      prev.map((req) => (req.id === id ? { ...req, [field]: value } : req))
    );
  };

  const handleImportRequirements = (imported: Partial<RequisitoPlanoAcao>[]) => {
    setRequirements((prev) =>
      prev.map((req) => {
        const match = imported.find((imp) => imp.id === req.id);
        if (match) {
          return { ...req, ...match };
        }
        return req;
      })
    );
  };

  const handleResetRequirements = () => {
    if (window.confirm('Tem certeza de que deseja restaurar as pontuações e responsáveis originais do TJRR? Suas alterações serão perdidas.')) {
      setRequirements(
        baselineRequirements.map((r) => {
          const driveReq = (liveDriveData.requirements || fallbackDriveRequirements).find(dr => dr.id === r.id);
          const score = driveReq && driveReq.scores['TJRR'] !== undefined ? driveReq.scores['TJRR'] : (r.defaultPoints || 0);
          return {
            ...r,
            responsavel: r.responsavelDefault || 'A definir',
            pontuacaoAlcancada: score,
            status: score === r.maxPoints ? 'Concluído' : score === 0 ? 'Não Iniciado' : 'Em Andamento',
          };
        })
      );
    }
  };

  // Render sub-tabs content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'ranking':
        return (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >

            <RankingChart
              selectedTribunal={currentTribunalContext}
              allTribunals={scaledTribunals}
              selectedPorteFilter={selectedPorteFilter}
              onSelectTribunal={(t) => {
                setSelectedTribunalName(t.tribunal);
              }}
              onImportScores={setCustomTribunalScores}
              onResetScores={() => {
                if (window.confirm('Tem certeza de que deseja restaurar as pontuações padrão e detalhadas de todos os outros Tribunais? Suas alterações serão perdidas.')) {
                  setCustomTribunalScores({});
                  setCustomTribunalRequirements({});
                }
              }}
              requirements={requirements}
              customTribunalRequirements={customTribunalRequirements}
              onUpdateCustomTribunalRequirements={setCustomTribunalRequirements}
            />
          </motion.div>
        );
      case 'plano_acao':
        return (
          <PlanoDeAcaoTJRR
            requirements={requirements}
            onUpdateRequirement={handleUpdateRequirement}
            onImportRequirements={handleImportRequirements}
            onResetRequirements={handleResetRequirements}
          />
        );
      case 'governanca':
        return (
          <GovernançaPanel 
            selectedTribunal={currentTribunalContext} 
            requirements={currentTribunalRequirements}
            onUpdateRequirement={handleUpdateRequirement}
          />
        );
      case 'produtividade':
        return (
          <ProdutividadePanel 
            selectedTribunal={currentTribunalContext} 
            requirements={currentTribunalRequirements}
            onUpdateRequirement={handleUpdateRequirement}
          />
        );
      case 'transparencia':
        return (
          <TransparênciaPanel 
            selectedTribunal={currentTribunalContext} 
            requirements={currentTribunalRequirements}
            onUpdateRequirement={handleUpdateRequirement}
          />
        );
      case 'tecnologia':
        return (
          <SaneamentoDataJud 
            selectedTribunal={currentTribunalContext} 
            requirements={currentTribunalRequirements}
            onUpdateRequirement={handleUpdateRequirement}
          />
        );
      case 'simulador':
        return (
          <SimuladorPontuacao
            selectedTribunal={selectedTribunal}
            allTribunals={scaledTribunals}
            requirements={requirements}
            onSimulatedScoreChange={setSimulatedScore}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans antialiased" id="dashboard-app-root">
      
      {/* Dynamic Header Component */}
      <Header
        tribunals={scaledTribunals}
        selectedTribunal={selectedTribunal}
        onSelectTribunal={(t) => {
          setSelectedTribunalName(t.tribunal);
        }}
        selectedPorteFilter={selectedPorteFilter}
        onSelectPorteFilter={setSelectedPorteFilter}
        isLive={liveDriveData.isLive}
        onRefresh={() => fetchLatestDriveData(true)}
        isRefreshing={isRefreshing}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        
        {/* Simulation Alert banner */}
        {isSimulationActive && (
          <div className="mb-5 bg-amber-500 text-slate-950 px-5 py-4 rounded-none flex flex-col sm:flex-row sm:items-center sm:justify-between justify-start gap-2.5 border-2 border-slate-950 shadow-none" id="alert-simulation-active">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2 w-2 rounded-none bg-slate-950 animate-ping"></span>
              <span className="text-xs font-bold font-display uppercase tracking-widest">
                Simulação Ativa
              </span>
              <span className="text-xs font-semibold">
                Projeções para o <strong>{selectedTribunal.tribunal}</strong> com pontuação simulada de <strong>{simulatedScore} pts</strong> (Oficial: {selectedTribunal.total} pts).
              </span>
            </div>
            <button
              onClick={() => setSimulatedScore(selectedTribunal.total)}
              className="text-[10px] font-bold uppercase bg-slate-950 hover:bg-slate-900 text-white px-4 py-2 rounded-none transition-all cursor-pointer shadow-none"
            >
              Restaurar Oficial
            </button>
          </div>
        )}

        {/* Modular Metrics Card Grid */}
        <MetricsOverview selectedTribunal={currentTribunalContext} allTribunals={scaledTribunals} requirements={currentTribunalRequirements} />

        {/* Sub-navigation Tabs */}
        <div className="flex border border-slate-200 mb-6 overflow-x-auto scrollbar-none bg-white p-0 rounded-none shadow-none divide-x divide-slate-200" id="nav-tabs">
          <button
            onClick={() => setActiveTab('ranking')}
            id="tab-ranking"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'ranking'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Classificação
          </button>
          
          <button
            onClick={() => setActiveTab('plano_acao')}
            id="tab-plano-acao"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'plano_acao'
                ? 'bg-indigo-900 text-white border-y-2 border-amber-400'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Plano de Ação (TJRR)
          </button>

          <button
            onClick={() => setActiveTab('governanca')}
            id="tab-governanca"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'governanca'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            Governança
          </button>
          <button
            onClick={() => setActiveTab('produtividade')}
            id="tab-produtividade"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'produtividade'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Produtividade
          </button>
          <button
            onClick={() => setActiveTab('transparencia')}
            id="tab-transparencia"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'transparencia'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Transparência
          </button>
          <button
            onClick={() => setActiveTab('tecnologia')}
            id="tab-tecnologia"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'tecnologia'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            Dados & Tecnologia
          </button>
          <button
            onClick={() => setActiveTab('simulador')}
            id="tab-simulador"
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'simulador'
                ? 'bg-indigo-900 text-white border-y-2 border-amber-400'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 bg-white'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            Simulador
          </button>
        </div>

        {/* Active Tab Panel Content */}
        <div id="tab-panel-content">
          {renderTabContent()}
        </div>

      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500" id="dashboard-footer">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row sm:justify-between items-center gap-2">
          <span className="flex items-center gap-1.5 font-medium">
            <Scale className="h-4.5 w-4.5 text-indigo-900" />
            © {new Date().getFullYear()} Tribunal de Justiça do Estado de Roraima. Todos os direitos reservados.
          </span>
          <span className="text-[9px] font-mono text-slate-500 bg-slate-50 px-3 py-1.5 rounded-none border border-slate-200 uppercase tracking-widest font-bold">
            Dashboard de Resultados
          </span>
        </div>
      </footer>

    </div>
  );
}
