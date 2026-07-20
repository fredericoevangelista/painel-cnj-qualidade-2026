import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { TribunalData, PorteTribunal, RequisitoPlanoAcao } from '../types';
import { getAveragesByPorte } from '../data/tribunals';
import { Sparkles, Trophy, Info, Database, Upload, Download, RotateCcw, Search, Check, AlertCircle, Edit2 } from 'lucide-react';

interface RankingChartProps {
  selectedTribunal: TribunalData;
  allTribunals: TribunalData[];
  selectedPorteFilter: PorteTribunal | 'Todos';
  onSelectTribunal: (t: TribunalData) => void;
  onImportScores?: (scores: Record<string, number>) => void;
  onResetScores?: () => void;
  // Detailed requirements comparison props
  requirements: RequisitoPlanoAcao[];
  customTribunalRequirements: Record<string, Record<string, number>>;
  onUpdateCustomTribunalRequirements: (updated: Record<string, Record<string, number>>) => void;
}

export default function RankingChart({
  selectedTribunal,
  allTribunals,
  selectedPorteFilter,
  onSelectTribunal,
  onImportScores,
  onResetScores,
  requirements,
  customTribunalRequirements,
  onUpdateCustomTribunalRequirements,
}: RankingChartProps) {
  
  // Filter and sort tribunals based on active filters
  const filteredData = React.useMemo(() => {
    let data = [...allTribunals];
    if (selectedPorteFilter !== 'Todos') {
      data = data.filter((t) => t.porte === selectedPorteFilter);
    }
    // Sort descending by score
    return data.sort((a, b) => b.total - a.total);
  }, [allTribunals, selectedPorteFilter]);

  // Calculate average of the active category
  const activePorte = selectedPorteFilter === 'Todos' ? selectedTribunal.porte : selectedPorteFilter;
  const averageData = getAveragesByPorte(activePorte);
  // Average calculation needs to scale up proportionately to match the 2400 scale (average * 2.25)
  const averageScore = averageData ? Math.round(averageData.total * 2.25) : 0;

  // Custom Tooltip component for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: TribunalData = payload[0].payload;
      const isSelected = data.tribunal === selectedTribunal.tribunal;
      return (
        <div className="bg-slate-950 text-white p-4 rounded-none border-2 border-white text-xs space-y-1.5 shadow-none">
          <div className="flex justify-between items-center gap-4">
            <span className="font-display font-bold text-sm text-amber-400 uppercase tracking-wider">{data.tribunal}</span>
            <span className="font-mono text-[9px] bg-slate-800 px-2 py-0.5 rounded-none font-bold uppercase">{data.porte}</span>
          </div>
          <div className="h-[1px] bg-slate-850 my-1"></div>
          <p className="flex justify-between">
            <span className="text-slate-400 uppercase tracking-wider text-[9px]">Pontuação Total:</span>
            <strong className="font-mono text-amber-400 font-bold">{data.total} pts</strong>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-400 uppercase tracking-wider text-[9px]">IPC-Jus:</span>
            <strong className="font-mono">{data.ipcJus}%</strong>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-400 uppercase tracking-wider text-[9px]">Transparência:</span>
            <strong className="font-mono">{data.transparencia}%</strong>
          </p>
          {isSelected && (
            <p className="text-[9px] text-amber-400 font-bold uppercase tracking-widest mt-1">
              ✨ Tribunal Selecionado
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // State for the comparison table
  const [comparisonTribunalName, setComparisonTribunalName] = React.useState<string>(() => {
    if (selectedTribunal.tribunal !== 'TJRR') return selectedTribunal.tribunal;
    const nonTjrr = allTribunals.find((t) => t.tribunal !== 'TJRR');
    return nonTjrr ? nonTjrr.tribunal : 'TJAC';
  });

  const [activeAxisFilter, setActiveAxisFilter] = React.useState<'Todos' | 'Governança' | 'Produtividade' | 'Transparência' | 'Dados e Tecnologia'>('Todos');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showOnlyDiffs, setShowOnlyDiffs] = React.useState(false);

  // Keep comparison target in sync when user clicks other bars on the chart
  React.useEffect(() => {
    if (selectedTribunal.tribunal !== 'TJRR') {
      setComparisonTribunalName(selectedTribunal.tribunal);
    }
  }, [selectedTribunal]);

  // Sorter for CSV columns to guarantee consistent export ordering
  const orderedTribunals = React.useMemo(() => {
    return [...allTribunals].sort((a, b) => {
      if (a.tribunal === 'TJRR') return -1;
      if (b.tribunal === 'TJRR') return 1;
      return a.tribunal.localeCompare(b.tribunal);
    });
  }, [allTribunals]);

  // Helper to resolve detailed requirement score for any tribunal
  const getRequirementScore = React.useCallback((req: RequisitoPlanoAcao, tribunalName: string) => {
    if (tribunalName === 'TJRR') {
      // Pulls live score from action plan and eixos state
      return req.pontuacaoAlcancada;
    }
    const customVal = customTribunalRequirements[tribunalName]?.[req.id];
    if (customVal !== undefined) {
      return customVal;
    }
    // Fallback proportional estimate based on that tribunal's current total score relative to TJRR baseline (957)
    const compTrib = allTribunals.find((t) => t.tribunal === tribunalName);
    const total = compTrib ? compTrib.total : 957;
    const ratio = total / 957;
    const simulated = Math.round(req.pontuacaoAlcancada * ratio);
    return Math.min(req.maxPoints, Math.max(0, simulated));
  }, [customTribunalRequirements, allTribunals]);

  // Export current list of detailed requirements for ALL tribunals to CSV (compatible with Excel)
  const handleExportDetailedCSV = () => {
    const headers = ['Código', 'Eixo', 'Requisito', 'Pontos Máximos', ...orderedTribunals.map(t => t.tribunal)];
    const rows = requirements.map(req => {
      const rowData = [
        req.id,
        req.eixo,
        req.name,
        req.maxPoints.toString(),
        getRequirementScore(req, 'TJRR').toString()
      ];
      orderedTribunals.forEach(t => {
        if (t.tribunal !== 'TJRR') {
          rowData.push(getRequirementScore(req, t.tribunal).toString());
        }
      });
      // Semicolon separator with surrounding quotes to protect titles
      return rowData.map(val => `"${val.replace(/"/g, '""')}"`).join(';');
    });

    // Add UTF-8 BOM to prevent Excel character corruption on Portuguese letters
    const csvContent = '\uFEFF' + [headers.map(h => `"${h}"`).join(';'), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cnj_detalhado_requisitos_tribunais_2026.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle file import of detailed CSV requirements
  const handleImportDetailedCSVFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
        if (lines.length < 2) {
          alert('O arquivo enviado está vazio ou possui formato inválido.');
          return;
         }

        // Detect separator (semicolon or comma)
        const firstLine = lines[0];
        const sep = firstLine.includes(';') ? ';' : ',';
        const headers = firstLine.split(sep).map(h => h.replace(/^"|"$/g, '').trim());

        // Locate columns
        const codeIdx = headers.indexOf('Código');
        if (codeIdx === -1) {
          alert('Formato incompatível: Coluna "Código" não encontrada no cabeçalho.');
          return;
        }

        const importedReqs: Record<string, Record<string, number>> = { ...customTribunalRequirements };
        let pointsLoaded = 0;
        let tribunalsLoaded = new Set<string>();

        for (let i = 1; i < lines.length; i++) {
          // Parse CSV line respecting quotes
          const line = lines[i];
          const cells: string[] = [];
          let currentCell = '';
          let insideQuotes = false;

          for (let charIdx = 0; charIdx < line.length; charIdx++) {
            const char = line[charIdx];
            if (char === '"') {
              insideQuotes = !insideQuotes;
            } else if (char === sep && !insideQuotes) {
              cells.push(currentCell.trim());
              currentCell = '';
            } else {
              currentCell += char;
            }
          }
          cells.push(currentCell.trim());

          if (cells.length < headers.length) continue;

          const reqId = cells[codeIdx];
          const reqExists = requirements.some(r => r.id === reqId);
          if (!reqExists) continue;

          headers.forEach((header, colIdx) => {
            // Populate scores for other tribunals (skip TJRR as it pulls live from state)
            if (
              colIdx > 3 &&
              header !== 'TJRR' &&
              allTribunals.some(t => t.tribunal === header)
            ) {
              const scoreVal = parseInt(cells[colIdx], 10);
              if (!isNaN(scoreVal)) {
                if (!importedReqs[header]) {
                  importedReqs[header] = {};
                }
                importedReqs[header][reqId] = scoreVal;
                tribunalsLoaded.add(header);
                pointsLoaded++;
              }
            }
          });
        }

        if (pointsLoaded > 0) {
          onUpdateCustomTribunalRequirements(importedReqs);
          alert(`Sucesso! Foram importados dados de ${pointsLoaded} requisitos para ${tribunalsLoaded.size} tribunais (${Array.from(tribunalsLoaded).join(', ')}).`);
        } else {
          alert('Nenhum dado de requisito compatível pôde ser processado. Certifique-se de que os nomes das colunas coincidem com as siglas dos tribunais.');
        }
      } catch (err) {
        alert('Erro ao processar a planilha CSV. Verifique o formato.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = ''; // Reset input
  };

  // Inline updater for compared tribunal scores
  const handleUpdateCompScore = (reqId: string, newScore: number) => {
    const maxVal = requirements.find(r => r.id === reqId)?.maxPoints || 0;
    const validated = Math.max(0, Math.min(maxVal, newScore));
    
    const updated = {
      ...customTribunalRequirements,
      [comparisonTribunalName]: {
        ...(customTribunalRequirements[comparisonTribunalName] || {}),
        [reqId]: validated
      }
    };
    onUpdateCustomTribunalRequirements(updated);
  };

  // Filter comparison list
  const filteredRequirements = React.useMemo(() => {
    return requirements.filter((req) => {
      // 1. Filter by Axis/Eixo
      if (activeAxisFilter !== 'Todos' && req.eixo !== activeAxisFilter) {
        return false;
      }
      // 2. Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          req.id.toLowerCase().includes(query) ||
          req.code.toLowerCase().includes(query) ||
          req.name.toLowerCase().includes(query) ||
          req.description.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }
      // 3. Filter by differences
      if (showOnlyDiffs) {
        const tjrr = getRequirementScore(req, 'TJRR');
        const comp = getRequirementScore(req, comparisonTribunalName);
        if (tjrr === comp) return false;
      }
      return true;
    });
  }, [requirements, activeAxisFilter, searchQuery, showOnlyDiffs, comparisonTribunalName, getRequirementScore]);

  return (
    <div className="space-y-6" id="ranking-container">
      
      {/* 1. Main Chart Box */}
      <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none" id="ranking-chart-container">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between justify-start gap-4 mb-5">
          <div>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
              <Trophy className="h-4.5 w-4.5 text-indigo-900" />
              Classificação Geral e Comparativo de Desempenho
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Comparação da pontuação do {selectedTribunal.tribunal} com os demais tribunais do porte {activePorte}.
            </p>
          </div>
          
          <div className="flex items-center gap-3 self-start">
            <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-none border border-slate-200 uppercase tracking-widest">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-none inline-block border border-amber-600"></span>
              Selecionado ({selectedTribunal.tribunal})
            </div>
            <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-none border border-slate-200 uppercase tracking-widest">
              <span className="w-2.5 h-2.5 bg-slate-300 rounded-none inline-block border border-slate-400"></span>
              Demais Tribunais
            </div>
          </div>
        </div>

        {/* Recharts BarChart container */}
        <div className="h-72 w-full font-sans">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredData}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              onClick={(data: any) => {
                if (data && data.activePayload && data.activePayload[0]) {
                  onSelectTribunal(data.activePayload[0].payload);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="tribunal"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500, fontFamily: 'monospace' }}
                domain={[0, 2400]}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
              
              {/* Average line of active Porte */}
              {averageScore > 0 && (
                <ReferenceLine
                  y={averageScore}
                  stroke="#64748b"
                  strokeDasharray="4 4"
                  label={{
                    value: `Média ${activePorte}: ${averageScore} pts`,
                    position: 'top',
                    fill: '#312e81',
                    fontSize: 9,
                    fontWeight: 800,
                    style: { letterSpacing: '0.1em', textTransform: 'uppercase' },
                  }}
                />
              )}

              <Bar
                dataKey="total"
                radius={[0, 0, 0, 0]}
                maxBarSize={36}
                className="cursor-pointer"
              >
                {filteredData.map((entry, index) => {
                  const isSelected = entry.tribunal === selectedTribunal.tribunal;
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={isSelected ? '#f59e0b' : '#cbd5e1'}
                      className="transition-all duration-300 hover:opacity-80"
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex items-start gap-2.5 p-4 bg-slate-50 border border-slate-200 rounded-none text-xs text-slate-600">
          <Info className="h-4.5 w-4.5 text-indigo-900 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-900 uppercase tracking-wider text-[10px] block mb-0.5">Dica de Navegação:</span>
            Clique diretamente sobre qualquer barra no gráfico para mudar instantaneamente o foco do painel para o tribunal correspondente!
          </div>
        </div>
      </div>

      {/* 2. Detailed Comparison & Planilla Import/Export Area */}
      <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none" id="detailed-comparison-box">
        
        {/* Header and Import/Export buttons */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between justify-start gap-4 pb-5 border-b border-slate-200">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
              <Database className="h-4.5 w-4.5 text-indigo-900" />
              Tabela Comparativa Detalhada e Importação de Requisitos
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Gerencie e compare todos os 55 requisitos detalhadamente entre o <strong>TJRR</strong> e os demais tribunais.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              id="import-detailed-requirements-file"
              accept=".csv"
              className="hidden"
              onChange={handleImportDetailedCSVFile}
            />
            <button
              onClick={() => document.getElementById('import-detailed-requirements-file')?.click()}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer border border-indigo-900 rounded-none"
              title="Importar planilha detalhada de requisitos (CSV)"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar Planilha (CSV)
            </button>
            <button
              onClick={handleExportDetailedCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer border border-slate-800 rounded-none"
              title="Exportar dados de todos os requisitos de todos os tribunais para o Microsoft Excel"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar Planilha (CSV)
            </button>
            {onResetScores && (
              <button
                onClick={onResetScores}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer border border-slate-200 rounded-none"
                title="Limpar todas as pontuações customizadas"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar Personalizados
              </button>
            )}
          </div>
        </div>

        {/* Comparison controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5 items-end">
          {/* Tribunal Selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Comparar TJRR com:</label>
            <select
              value={comparisonTribunalName}
              onChange={(e) => setComparisonTribunalName(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 rounded-none focus:outline-none focus:border-indigo-900"
            >
              {allTribunals
                .filter((t) => t.tribunal !== 'TJRR')
                .map((t) => (
                  <option key={t.tribunal} value={t.tribunal}>
                    {t.tribunal} ({t.porte}) — {t.total} pts
                  </option>
                ))}
            </select>
          </div>

          {/* Search bar */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Buscar Requisito:</label>
            <input
              type="text"
              placeholder="Código, nome ou palavra-chave..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 rounded-none focus:outline-none focus:border-indigo-900 placeholder:text-slate-400"
            />
          </div>

          {/* Difference checkbox toggle */}
          <div className="flex items-center h-10">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showOnlyDiffs}
                onChange={(e) => setShowOnlyDiffs(e.target.checked)}
                className="h-4 w-4 text-indigo-900 rounded-none bg-slate-50 border border-slate-200 focus:ring-0 cursor-pointer"
              />
              Mostrar apenas requisitos com divergência de pontuação
            </label>
          </div>
        </div>

        {/* Axis Filters Row */}
        <div className="flex border-b border-slate-200 mb-4 overflow-x-auto scrollbar-none gap-2">
          {(['Todos', 'Governança', 'Produtividade', 'Transparência', 'Dados e Tecnologia'] as const).map((axis) => (
            <button
              key={axis}
              onClick={() => setActiveAxisFilter(axis)}
              className={`pb-2.5 px-3.5 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer relative ${
                activeAxisFilter === axis
                  ? 'text-indigo-900 border-b-2 border-indigo-900'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              {axis === 'Dados e Tecnologia' ? 'Dados & Tecnologia' : axis}
            </button>
          ))}
        </div>

        {/* Requirements Comparison Grid Table */}
        <div className="overflow-x-auto border border-slate-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 w-24">Código</th>
                <th className="py-3 px-4">Eixo</th>
                <th className="py-3 px-4">Requisito</th>
                <th className="py-3 px-4 text-center w-20">Máximo</th>
                <th className="py-3 px-4 text-center bg-amber-50 text-amber-900 w-32 border-x border-slate-200">TJRR (Plano)</th>
                <th className="py-3 px-4 text-center bg-indigo-50 text-indigo-950 w-32 border-r border-slate-200">{comparisonTribunalName}</th>
                <th className="py-3 px-4 text-center w-24">Diferença</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRequirements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400 font-medium italic">
                    Nenhum requisito encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredRequirements.map((req) => {
                  const tjScore = getRequirementScore(req, 'TJRR');
                  const compScore = getRequirementScore(req, comparisonTribunalName);
                  const diff = tjScore - compScore;

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-bold font-mono text-slate-900">
                        {req.id}
                        <span className="block text-[8px] text-slate-400 font-normal mt-0.5">{req.code}</span>
                      </td>
                      <td className="py-3 px-4 text-[10px] font-bold uppercase text-slate-500">
                        {req.eixo === 'Dados e Tecnologia' ? 'Dados & Tec.' : req.eixo}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{req.name}</div>
                        <div className="text-[10px] text-slate-400 leading-normal mt-0.5 line-clamp-1 hover:line-clamp-none transition-all">
                          {req.description}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-bold font-mono text-slate-500">
                        {req.maxPoints}
                      </td>
                      {/* TJRR - pulls from active plan and axes state, so read-only here */}
                      <td className="py-3 px-4 text-center bg-amber-50/40 border-x border-slate-200 font-bold font-mono text-amber-700">
                        {tjScore}
                      </td>
                      {/* Compared Tribunal - fully editable! */}
                      <td className="py-2.5 px-3 bg-indigo-50/20 border-r border-slate-200 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <input
                            type="number"
                            min={0}
                            max={req.maxPoints}
                            value={compScore}
                            onChange={(e) => handleUpdateCompScore(req.id, parseInt(e.target.value, 10) || 0)}
                            className="w-14 text-center font-bold font-mono text-indigo-900 bg-white border border-slate-200 px-1 py-1 rounded-none focus:outline-none focus:border-indigo-950 text-xs"
                          />
                          <span className="text-[10px] text-slate-400 font-mono">/ {req.maxPoints}</span>
                        </div>
                      </td>
                      {/* Difference metric */}
                      <td className="py-3 px-4 text-center font-bold font-mono">
                        {diff > 0 ? (
                          <span className="text-emerald-600">+{diff}</span>
                        ) : diff < 0 ? (
                          <span className="text-rose-600">{diff}</span>
                        ) : (
                          <span className="text-slate-400">=</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Tip section */}
        <div className="mt-4 flex items-start gap-2 p-3 bg-slate-50 border border-slate-200 rounded-none text-[11px] text-slate-600 leading-relaxed">
          <Info className="h-4.5 w-4.5 text-indigo-900 shrink-0 mt-0.5 animate-pulse" />
          <div>
            <strong>Instruções do Excel:</strong> Para comparar ou modificar dados de múltiplos tribunais ao mesmo tempo, use o botão <strong>Exportar Planilha (CSV)</strong>, abra o arquivo no Excel ou Planilhas Google, faça seus ajustes nos requisitos e use o botão <strong>Importar Planilha (CSV)</strong> para carregá-los de volta. O TJRR se mantém protegido, puxando os dados sempre ao vivo do plano de ação.
          </div>
        </div>

      </div>

    </div>
  );
}
