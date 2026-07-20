import React, { useState } from 'react';
import { 
  ClipboardList, Search, Filter, RefreshCw, Download, Upload, 
  CheckCircle2, AlertTriangle, AlertCircle, FileText, User, 
  HelpCircle, ChevronDown, Check, Play, Info, ArrowUpRight
} from 'lucide-react';
import { RequisitoPlanoAcao } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PlanoDeAcaoTJRRProps {
  requirements: RequisitoPlanoAcao[];
  onUpdateRequirement: (id: string, field: keyof RequisitoPlanoAcao, value: any) => void;
  onImportRequirements: (imported: Partial<RequisitoPlanoAcao>[]) => void;
  onResetRequirements: () => void;
}

export default function PlanoDeAcaoTJRR({
  requirements,
  onUpdateRequirement,
  onImportRequirements,
  onResetRequirements,
}: PlanoDeAcaoTJRRProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEixo, setSelectedEixo] = useState<string>('Todos');
  const [selectedStatus, setSelectedStatus] = useState<string>('Todos');
  const [pasteData, setPasteData] = useState('');
  const [showImportArea, setShowImportArea] = useState(false);
  const [importStatusMessage, setImportStatusMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Grouped counts
  const totalMax = requirements.reduce((acc, req) => acc + req.maxPoints, 0);
  const totalAlcancado = requirements.reduce((acc, req) => acc + req.pontuacaoAlcancada, 0);

  const axisScores = React.useMemo(() => {
    const axes = ['Governança', 'Produtividade', 'Transparência', 'Dados e Tecnologia'] as const;
    return axes.map(axis => {
      const axisReqs = requirements.filter(r => r.eixo === axis);
      const max = axisReqs.reduce((sum, r) => sum + r.maxPoints, 0);
      const alcancado = axisReqs.reduce((sum, r) => sum + r.pontuacaoAlcancada, 0);
      return { name: axis, max, alcancado };
    });
  }, [requirements]);

  const filteredRequirements = requirements.filter((req) => {
    const matchesSearch = 
      req.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.responsavel.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEixo = selectedEixo === 'Todos' || req.eixo === selectedEixo;
    const matchesStatus = selectedStatus === 'Todos' || req.status === selectedStatus;
    
    return matchesSearch && matchesEixo && matchesStatus;
  });

  // Handle excel / clipboard data parse
  const handleImportPaste = () => {
    if (!pasteData.trim()) {
      setImportError('Por favor, cole os dados da planilha antes de prosseguir.');
      return;
    }

    try {
      const rows = pasteData.trim().split('\n');
      const importedList: Partial<RequisitoPlanoAcao>[] = [];
      let successCount = 0;

      rows.forEach((row) => {
        // Excel copy-paste is Tab-separated (\t). Standard CSV is semicolon (;) or comma (,).
        const columns = row.split(/\t|;|,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        
        if (columns.length === 0) return;

        // Try to match requirement code or ID in first columns
        const firstCol = columns[0]?.trim();
        if (!firstCol) return;

        // Look for matching requirement
        const matchedReq = requirements.find(
          (req) => 
            req.id.toLowerCase() === firstCol.toLowerCase() ||
            req.code.toLowerCase() === firstCol.toLowerCase() ||
            req.code.toLowerCase().replace(/º/g, '').includes(firstCol.toLowerCase().replace(/º/g, ''))
        );

        if (matchedReq) {
          const update: Partial<RequisitoPlanoAcao> = { id: matchedReq.id };
          let updatedAny = false;

          // If we have multiple columns, map them
          // Expecting format: Requisito | Responsável | Pontuação Alcançada | Status
          if (columns.length >= 2) {
            // Check if second column is score (number) or name (text)
            const secondCol = columns[1].trim();
            const pointsVal = parseFloat(secondCol);

            if (!isNaN(pointsVal)) {
              update.pontuacaoAlcancada = Math.min(matchedReq.maxPoints, Math.max(0, pointsVal));
              updatedAny = true;
            } else if (secondCol) {
              update.responsavel = secondCol;
              updatedAny = true;
            }
          }

          if (columns.length >= 3) {
            const thirdCol = columns[2].trim();
            const pointsVal = parseFloat(thirdCol);
            
            if (!isNaN(pointsVal)) {
              update.pontuacaoAlcancada = Math.min(matchedReq.maxPoints, Math.max(0, pointsVal));
              updatedAny = true;
            } else if (thirdCol) {
              // Check if third column is Status
              const lowerThird = thirdCol.toLowerCase();
              if (lowerThird.includes('concl') || lowerThird.includes('ok') || lowerThird === 'finalizado') {
                update.status = 'Concluído';
              } else if (lowerThird.includes('andamento') || lowerThird.includes('progresso')) {
                update.status = 'Em Andamento';
              } else if (lowerThird.includes('aten') || lowerThird.includes('alert')) {
                update.status = 'Atenção';
              } else if (lowerThird.includes('não') || lowerThird.includes('inici')) {
                update.status = 'Não Iniciado';
              } else {
                update.responsavel = thirdCol;
              }
              updatedAny = true;
            }
          }

          if (columns.length >= 4) {
            const fourthCol = columns[3].trim().toLowerCase();
            if (fourthCol.includes('concl') || fourthCol.includes('ok') || fourthCol === 'finalizado') {
              update.status = 'Concluído';
              updatedAny = true;
            } else if (fourthCol.includes('andamento') || fourthCol.includes('progresso')) {
              update.status = 'Em Andamento';
              updatedAny = true;
            } else if (fourthCol.includes('aten') || fourthCol.includes('alert')) {
              update.status = 'Atenção';
              updatedAny = true;
            } else if (fourthCol.includes('não') || fourthCol.includes('inici')) {
              update.status = 'Não Iniciado';
              updatedAny = true;
            }
          }

          if (updatedAny) {
            importedList.push(update);
            successCount++;
          }
        }
      });

      if (importedList.length > 0) {
        onImportRequirements(importedList);
        setImportStatusMessage(`Importação concluída com sucesso! ${successCount} requisitos do TJRR atualizados a partir do texto de planilha.`);
        setImportError(null);
        setPasteData('');
        setTimeout(() => setImportStatusMessage(null), 8000);
      } else {
        setImportError('Nenhum requisito compatível pôde ser identificado. Certifique-se de que a primeira coluna contém o código do CNJ (ex: "Art. 9º, I" ou "Art. 10, II").');
      }
    } catch (err) {
      setImportError('Erro ao processar dados. Verifique o formato e tente novamente.');
    }
  };

  // Export current requirements as CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Eixo', 'Código CNJ', 'Nome do Requisito', 'Pontuação Máxima', 'Responsável TJRR', 'Pontuação Alcançada', 'Status', 'Envio Documento', 'Alínea/Detalhamento'];
    const rows = requirements.map((req) => [
      req.id,
      req.eixo,
      req.code,
      req.name,
      req.maxPoints,
      req.responsavel,
      req.pontuacaoAlcancada,
      req.status,
      req.envioDocumento,
      req.alineas
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(';'), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(';'))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Plano_de_Acao_TJRR_Premio_CNJ_Qualidade_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const statusColors = {
    'Não Iniciado': 'bg-slate-100 text-slate-700 border-slate-300',
    'Em Andamento': 'bg-indigo-50 text-indigo-800 border-indigo-300',
    'Atenção': 'bg-amber-50 text-amber-800 border-amber-300',
    'Concluído': 'bg-emerald-50 text-emerald-800 border-emerald-300'
  };

  const getSelo = (score: number) => {
    if (score >= 2160) return { name: 'Diamante', color: 'bg-amber-100 text-amber-800 border-amber-300' };
    if (score >= 1800) return { name: 'Ouro', color: 'bg-slate-100 text-slate-800 border-slate-300' };
    if (score >= 1440) return { name: 'Prata', color: 'bg-indigo-50 text-indigo-950 border-indigo-200' };
    return { name: 'Sem Selo', color: 'bg-rose-50 text-rose-800 border-rose-200' };
  };

  const activeSelo = getSelo(totalAlcancado);

  return (
    <div className="bg-white border-2 border-slate-200 rounded-none p-6 shadow-none mb-6 animate-fade-in" id="action-plan-tjrr-panel">
      
      {/* 1. Header and Overall Status */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 pb-5 mb-6 gap-6">
        <div>
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-display flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-indigo-950 animate-pulse" />
            Plano de Ação & Acompanhamento dos Requisitos (TJRR 2026)
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Painel de gestão interna e simulação de resultados para o Prêmio CNJ de Qualidade 2026. Distribua responsabilidades, defina as pontuações alcançadas e acompanhe em tempo real o impacto na classificação nacional do tribunal.
          </p>
        </div>

        {/* Dynamic Scoring Card */}
        <div className="flex items-center gap-4 bg-slate-950 text-white p-4 border border-slate-950 rounded-none shrink-0 shadow-none">
          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Resultado Esperado (TJRR)</span>
            <div className="font-mono font-bold text-amber-400 text-xl mt-0.5">
              {totalAlcancado} / <span className="text-slate-400 text-xs">2.400 pts</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-1 font-semibold">
              Aproveitamento: <strong className="text-amber-300">{Math.round((totalAlcancado / totalMax) * 100)}%</strong>
            </span>
          </div>
          <div className="w-[1px] h-10 bg-slate-800"></div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Selo Estimado</span>
            <span className={`inline-block text-[9px] font-bold px-2.5 py-1 mt-1.5 rounded-none border uppercase tracking-widest ${activeSelo.color}`}>
              {activeSelo.name}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Axis Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" id="axis-summary-grid">
        {axisScores.map((axis) => {
          const rate = Math.round((axis.alcancado / axis.max) * 100);
          return (
            <div key={axis.name} className="border border-slate-200 bg-slate-50/50 p-4 rounded-none flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{axis.name}</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-mono font-bold text-slate-950">{axis.alcancado}</span>
                  <span className="text-[10px] text-slate-400 font-mono font-bold">/ {axis.max}</span>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500 mb-1">
                  <span>Aproveitamento:</span>
                  <span className="font-mono">{rate}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-none overflow-hidden">
                  <div className="h-full bg-indigo-900 rounded-none" style={{ width: `${rate}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Action Buttons & Import/Export Panel */}
      <div className="mb-6 flex flex-wrap gap-2.5">
        <button
          onClick={() => setShowImportArea(!showImportArea)}
          id="btn-toggle-import"
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-900 hover:bg-indigo-950 text-white rounded-none text-[10px] font-bold uppercase tracking-wider cursor-pointer shadow-none transition-all border border-indigo-900"
        >
          <Upload className="h-3.5 w-3.5" />
          Importar da Planilha (Excel / CSV)
        </button>

        <button
          onClick={handleExportCSV}
          id="btn-export-csv"
          className="flex items-center gap-1.5 px-4 py-2 bg-white text-slate-700 hover:text-slate-950 border border-slate-300 hover:border-slate-800 rounded-none text-[10px] font-bold uppercase tracking-wider cursor-pointer shadow-none transition-all"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar Planilha (CSV)
        </button>

        <button
          onClick={onResetRequirements}
          id="btn-reset-requirements"
          className="flex items-center gap-1.5 px-4 py-2 bg-white text-rose-700 hover:text-rose-900 border border-rose-200 hover:border-rose-400 rounded-none text-[10px] font-bold uppercase tracking-wider cursor-pointer shadow-none transition-all ml-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Restaurar Valores Padrão
        </button>
      </div>

      {/* 4. Clipboard / Excel Importer Text Area */}
      <AnimatePresence>
        {showImportArea && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mb-6 bg-slate-50 border border-slate-200 p-5 rounded-none"
            id="excel-importer-container"
          >
            <div className="flex items-start gap-3 mb-4">
              <Info className="h-5 w-5 text-indigo-900 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Como importar do Microsoft Excel ou Planilhas Google:</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  Copie as colunas de sua planilha de acompanhamento e cole na área de texto abaixo. O sistema lerá as colunas de forma automática.
                  Para um mapeamento correto, garanta que a <strong>primeira coluna contenha o Código do CNJ</strong> (ex: <code className="bg-slate-200 px-1 font-bold">Art. 9º, I</code> ou <code className="bg-slate-200 px-1 font-bold">Art. 12, VII</code>) e as demais colunas contenham o <strong>Responsável</strong>, a <strong>Pontuação Alcançada</strong> ou o <strong>Status</strong>.
                </p>
              </div>
            </div>

            <textarea
              value={pasteData}
              onChange={(e) => setPasteData(e.target.value)}
              placeholder="Cole as colunas do Excel aqui... (Exemplo:&#10;Art. 9º, I&#9;Dr. João Silva&#9;80&#9;Concluído&#10;Art. 12, VII&#9;Secretaria de Tecnologia&#9;120&#9;Em Andamento)"
              rows={5}
              className="w-full bg-white border border-slate-300 p-3 text-xs font-mono rounded-none focus:outline-hidden focus:border-slate-800"
            />

            <div className="mt-3 flex justify-end gap-2">
              <button
                onClick={() => {
                  setPasteData('');
                  setShowImportArea(false);
                  setImportError(null);
                }}
                className="px-4 py-2 text-[10px] font-bold text-slate-600 bg-white border border-slate-200 rounded-none hover:bg-slate-100 uppercase tracking-wider"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportPaste}
                id="btn-confirm-import"
                className="px-5 py-2 text-[10px] font-bold text-white bg-indigo-900 rounded-none hover:bg-indigo-950 uppercase tracking-wider border border-indigo-900"
              >
                Confirmar e Atualizar Painel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Import Status Alert Messages */}
      {importStatusMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          <span>{importStatusMessage}</span>
        </div>
      )}
      {importError && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-300 text-rose-950 text-xs flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 text-rose-700 shrink-0 mt-0.5" />
          <span>{importError}</span>
        </div>
      )}

      {/* 5. Filter Controls */}
      <div className="bg-slate-50 border border-slate-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filtrar por código, requisito ou pessoa responsável do TJRR..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-none text-xs focus:outline-hidden focus:border-slate-800"
          />
        </div>

        {/* Filter Eixo */}
        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Eixo:</span>
          <select
            value={selectedEixo}
            onChange={(e) => setSelectedEixo(e.target.value)}
            className="bg-white border border-slate-300 px-3 py-2 text-xs rounded-none focus:outline-hidden focus:border-slate-800 font-medium"
          >
            <option value="Todos">Todos os Eixos</option>
            <option value="Governança">I: Governança</option>
            <option value="Produtividade">II: Produtividade</option>
            <option value="Transparência">III: Transparência</option>
            <option value="Dados e Tecnologia">IV: Dados & TI</option>
          </select>
        </div>

        {/* Filter Status */}
        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-white border border-slate-300 px-3 py-2 text-xs rounded-none focus:outline-hidden focus:border-slate-800 font-medium"
          >
            <option value="Todos">Todos os Status</option>
            <option value="Não Iniciado">Não Iniciado</option>
            <option value="Em Andamento">Em Andamento</option>
            <option value="Atenção">Atenção</option>
            <option value="Concluído">Concluído</option>
          </select>
        </div>
      </div>

      {/* 6. Requirements Interactive Grid/Table */}
      <div className="border border-slate-200 bg-white overflow-hidden" id="requirements-table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-4 py-3 w-28">Código / Eixo</th>
                <th className="px-4 py-3 min-w-[250px]">Requisito do Prêmio CNJ</th>
                <th className="px-4 py-3 w-64">Responsável TJRR</th>
                <th className="px-4 py-3 w-40">Pontos Alcançados</th>
                <th className="px-4 py-3 w-40">Status do Plano</th>
                <th className="px-4 py-3 w-24 text-center">Doc. Comprov.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRequirements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                    Nenhum requisito localizado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredRequirements.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 transition-all">
                    {/* Code & Eixo */}
                    <td className="px-4 py-4.5 align-top">
                      <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-none uppercase block w-max">
                        {req.code}
                      </span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block mt-1.5">
                        {req.eixo}
                      </span>
                    </td>

                    {/* Name & Description */}
                    <td className="px-4 py-4.5 align-top space-y-1">
                      <h4 className="font-bold text-slate-900 uppercase tracking-wide leading-tight">
                        {req.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-normal max-w-xl">
                        {req.description}
                      </p>
                      <div className="text-[9px] font-mono font-bold text-slate-400 flex items-center gap-1 mt-1">
                        <Info className="h-3 w-3 text-slate-400" />
                        Alíneas: {req.alineas}
                      </div>
                    </td>

                    {/* Responsible (EDITABLE) */}
                    <td className="px-4 py-4.5 align-top">
                      <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-slate-800">
                        <User className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={req.responsavel}
                          onChange={(e) => onUpdateRequirement(req.id, 'responsavel', e.target.value)}
                          className="w-full bg-transparent pl-8 pr-2.5 py-1.5 text-xs focus:outline-hidden font-medium"
                          placeholder="Atribuir responsável..."
                        />
                      </div>
                    </td>

                    {/* Points (EDITABLE) */}
                    <td className="px-4 py-4.5 align-top">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 focus-within:border-slate-800 px-2 py-1">
                          <input
                            type="number"
                            min={0}
                            max={req.maxPoints}
                            value={req.pontuacaoAlcancada}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              onUpdateRequirement(req.id, 'pontuacaoAlcancada', Math.min(req.maxPoints, Math.max(0, val)));
                            }}
                            className="w-14 bg-transparent text-right text-xs font-mono font-bold focus:outline-hidden"
                          />
                          <span className="text-slate-300">/</span>
                          <span className="text-[10px] font-mono font-bold text-slate-400">{req.maxPoints} pts</span>
                        </div>
                        {/* Progress bar under */}
                        <div className="h-1 w-full bg-slate-100 rounded-none overflow-hidden">
                          <div 
                            className={`h-full ${req.pontuacaoAlcancada === req.maxPoints ? 'bg-emerald-500' : 'bg-indigo-900'}`} 
                            style={{ width: `${(req.pontuacaoAlcancada / req.maxPoints) * 100}%` }} 
                          />
                        </div>
                      </div>
                    </td>

                    {/* Status Dropdown (EDITABLE) */}
                    <td className="px-4 py-4.5 align-top">
                      <select
                        value={req.status}
                        onChange={(e) => onUpdateRequirement(req.id, 'status', e.target.value)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-none text-[11px] font-bold uppercase tracking-wider border cursor-pointer focus:outline-hidden focus:border-slate-800 ${statusColors[req.status]}`}
                      >
                        <option value="Não Iniciado">Não Iniciado</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Atenção">Atenção</option>
                        <option value="Concluído">Concluído</option>
                      </select>
                    </td>

                    {/* File Upload needed column */}
                    <td className="px-4 py-4.5 align-top text-center">
                      <span className={`inline-block text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-none border ${
                        req.envioDocumento === 'Sim'
                          ? 'bg-indigo-50/60 text-indigo-900 border-indigo-200'
                          : req.envioDocumento === 'Não'
                          ? 'bg-slate-50 text-slate-500 border-slate-200'
                          : 'bg-slate-100 text-slate-400'
                      }`}>
                        {req.envioDocumento}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
