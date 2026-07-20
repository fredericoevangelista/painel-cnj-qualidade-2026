import { TribunalData, PorteTribunal } from '../types';
import { fallbackTribunalTotals } from './driveDataFallback';

const baseTribunalsUnsorted: { tribunal: string; porte: PorteTribunal; total: number }[] = [
  { tribunal: "TJRR", porte: "Pequeno", total: fallbackTribunalTotals["TJRR"] || 2172 },
  { tribunal: "TJAC", porte: "Pequeno", total: fallbackTribunalTotals["TJAC"] || 2126 },
  { tribunal: "TJRO", porte: "Pequeno", total: fallbackTribunalTotals["TJRO"] || 2152 },
  { tribunal: "TJBA", porte: "Grande", total: fallbackTribunalTotals["TJBA"] || 1608 },
  { tribunal: "TJAM", porte: "Pequeno", total: fallbackTribunalTotals["TJAM"] || 2006 },
  { tribunal: "TJSE", porte: "Pequeno", total: fallbackTribunalTotals["TJSE"] || 1811 },
  { tribunal: "TJGO", porte: "Médio", total: fallbackTribunalTotals["TJGO"] || 2184 },
  { tribunal: "TJCE", porte: "Médio", total: fallbackTribunalTotals["TJCE"] || 1770 },
  { tribunal: "TJRS", porte: "Grande", total: fallbackTribunalTotals["TJRS"] || 1742 },
  { tribunal: "TJTO", porte: "Pequeno", total: fallbackTribunalTotals["TJTO"] || 1803 },
  { tribunal: "TJMS", porte: "Pequeno", total: fallbackTribunalTotals["TJMS"] || 1771 },
  { tribunal: "TJPR", porte: "Grande", total: fallbackTribunalTotals["TJPR"] || 1699 },
  { tribunal: "TJMT", porte: "Médio", total: fallbackTribunalTotals["TJMT"] || 2102 },
  { tribunal: "TJMA", porte: "Médio", total: fallbackTribunalTotals["TJMA"] || 2085 },
  { tribunal: "TJDFT", porte: "Médio", total: fallbackTribunalTotals["TJDFT"] || 2013 },
  { tribunal: "TJPB", porte: "Pequeno", total: fallbackTribunalTotals["TJPB"] || 1981 },
  { tribunal: "TJPA", porte: "Médio", total: fallbackTribunalTotals["TJPA"] || 1892 },
  { tribunal: "TJRN", porte: "Pequeno", total: fallbackTribunalTotals["TJRN"] || 1765 },
  { tribunal: "TJSP", porte: "Grande", total: fallbackTribunalTotals["TJSP"] || 1337 },
  { tribunal: "TJPE", porte: "Médio", total: fallbackTribunalTotals["TJPE"] || 1849 },
  { tribunal: "TJAL", porte: "Pequeno", total: fallbackTribunalTotals["TJAL"] || 1519 },
  { tribunal: "TJMG", porte: "Grande", total: fallbackTribunalTotals["TJMG"] || 1509 },
  { tribunal: "TJAP", porte: "Pequeno", total: fallbackTribunalTotals["TJAP"] || 2071 },
  { tribunal: "TJES", porte: "Médio", total: fallbackTribunalTotals["TJES"] || 1650 },
  { tribunal: "TJSC", porte: "Médio", total: fallbackTribunalTotals["TJSC"] || 1909 },
  { tribunal: "TJPI", porte: "Pequeno", total: fallbackTribunalTotals["TJPI"] || 1968 },
  { tribunal: "TJRJ", porte: "Grande", total: fallbackTribunalTotals["TJRJ"] || 1276 },
];

const baseTribunals = [...baseTribunalsUnsorted]
  .sort((a, b) => b.total - a.total)
  .map((t, index) => ({
    ordem: index + 1,
    ...t
  }));

// Specific high-fidelity details for TJRR, the highlight tribunal
const tjrrDetails: Omit<TribunalData, 'ordem' | 'tribunal' | 'porte' | 'total'> = {
  transparencia: 100.00,
  transparenciaPontos: 100,
  ipcJus: 100.00,
  ipcJusPontos: 90,
  iGovTicResultado: 78.38,
  iGovTicMaturidade: "Aprimorado",
  iGovTicPontos: 20,
  adocaoAcolhimento: {
    acolhimentoNeg: 0,
    pontuacaoB1: 10,
    pontuacaoB2: 0,
    pontuacaoC: 10,
    total: 20
  },
  pdpj: {
    itemA: 15,
    itemB: 0,
    total: 15
  },
  codex: {
    itemA: 98.74,
    pontosA: 25,
    itemB: 97.92,
    pontosB: 15,
    itemC: 97.99,
    pontosC: 0, // Highlighted missed threshold!
    itemD: 99.99,
    pontosD: 10,
    itemE: 99.64,
    pontosE: 10,
    itemF: "00:00:19",
    pontosF: 35,
    itemG: 93.71,
    pontosG: 20,
    total: 110
  },
  domicilioEletronico: {
    itemA: 100.00,
    pontos: 20
  },
  djen: {
    itemA: 100.00,
    pontos: 20
  },
  metasNacionais: {
    meta1: 99.79,
    meta2_1G: 118.94,
    meta2_2G: 110.90,
    meta2_Juizados: 104.79,
    meta2_Antigos: 100.00,
    meta3: 100.00,
    meta4_Crimes: 150.00,
    meta4_Improbidade: 92.00,
    meta5: 102.27,
    meta6: 176.27,
    meta7_Indigenas: 200.00,
    meta7_Quilombola: null, // N/A
    meta8_VD: 103.69,
    meta8_Feminicidio: 122.67,
    meta9: 100.00,
    meta10_1G: 109.14,
    meta10_2G: 100.00
  },
  saneamentoDataJud: {
    celeridadeInfracional: 15,
    assuntosValidos: 10,
    movimentoNacional: 10,
    complementosTabelados: 10,
    poloAtivo: 10,
    poloPassivo: 10,
    advogadoTipo: 10,
    oabAdvogados: 10,
    racaCor: 10,
    remessa: 10,
    mudancaClasse: 10,
    repetitivos: 0, // RED!
    medidasProtetivas: 10,
    juriSessao: 10,
    magistradoCpf: 10,
    kmlValido: 10,
    classesVinculadas: 10,
    orgaosJulgadores: 10,
    prioridadeTipo: 5,
    saneamentoDadosBasicos: 10,
    saneamentoAssuntos: 10,
    saneamentoPoloAtivo: 0, // RED!
    saneamentoPoloPassivo: 0, // RED!
    tramitarEletronico: 50,
    total: 557
  },
  indicadoresTempo: {
    tempoPendentesLiquidos: 70,
    tempoPenalAcao: 20,
    julgarMaisAntigos: 70,
    tempoSaudeSuplementar: 0,
    judicializacaoSaude: 20,
    unidadesPrimeiroGrau100: 15,
    unidadesSegundoGrau100: 12,
    iadAmbiental100: 0,
    julgarAmbientais30: 20
  }
};

// Specific high-fidelity details for TJAC (Rank 2)
const tjacDetails: Omit<TribunalData, 'ordem' | 'tribunal' | 'porte' | 'total'> = {
  transparencia: 99.01,
  transparenciaPontos: 80,
  ipcJus: 93.00,
  ipcJusPontos: 70,
  iGovTicResultado: 92.06,
  iGovTicMaturidade: "Excelência",
  iGovTicPontos: 30,
  adocaoAcolhimento: {
    acolhimentoNeg: 0,
    pontuacaoB1: 0,
    pontuacaoB2: 0,
    pontuacaoC: 10,
    total: 10
  },
  pdpj: {
    itemA: 15,
    itemB: 0,
    total: 15
  },
  codex: {
    itemA: 92.28,
    pontosA: 15,
    itemB: 89.83,
    pontosB: 5,
    itemC: 99.69,
    pontosC: 10,
    itemD: 99.96,
    pontosD: 10,
    itemE: 97.98,
    pontosE: 0,
    itemF: "00:00:20",
    pontosF: 35,
    itemG: 95.52,
    pontosG: 20,
    total: 95
  },
  domicilioEletronico: {
    itemA: 81.99,
    pontos: 20
  },
  djen: {
    itemA: 89.33,
    pontos: 20
  },
  metasNacionais: {
    meta1: 108.77,
    meta2_1G: 120.11,
    meta2_2G: 111.17,
    meta2_Juizados: 104.84,
    meta2_Antigos: 87.14,
    meta3: 100.00,
    meta4_Crimes: 151.00,
    meta4_Improbidade: 98.00,
    meta5: 100.00,
    meta6: 165.85,
    meta7_Indigenas: 160.00,
    meta7_Quilombola: null,
    meta8_VD: 110.18,
    meta8_Feminicidio: 117.65,
    meta9: 100.00,
    meta10_1G: 107.92,
    meta10_2G: 100.00
  },
  saneamentoDataJud: {
    celeridadeInfracional: 0,
    assuntosValidos: 10,
    movimentoNacional: 10,
    complementosTabelados: 10,
    poloAtivo: 10,
    poloPassivo: 10,
    advogadoTipo: 10,
    oabAdvogados: 10,
    racaCor: 0,
    remessa: 10,
    mudancaClasse: 10,
    repetitivos: 10,
    medidasProtetivas: 10,
    juriSessao: 10,
    magistradoCpf: 10,
    kmlValido: 0,
    classesVinculadas: 10,
    orgaosJulgadores: 10,
    prioridadeTipo: 5,
    saneamentoDadosBasicos: 10,
    saneamentoAssuntos: 10,
    saneamentoPoloAtivo: 5,
    saneamentoPoloPassivo: 0,
    tramitarEletronico: 50,
    total: 578
  },
  indicadoresTempo: {
    tempoPendentesLiquidos: 70,
    tempoPenalAcao: 20,
    julgarMaisAntigos: 70,
    tempoSaudeSuplementar: 10,
    judicializacaoSaude: 20,
    unidadesPrimeiroGrau100: 20,
    unidadesSegundoGrau100: 8,
    iadAmbiental100: 0,
    julgarAmbientais30: 20
  }
};

// Specific high-fidelity details for TJRO (Rank 3)
const tjroDetails: Omit<TribunalData, 'ordem' | 'tribunal' | 'porte' | 'total'> = {
  transparencia: 98.51,
  transparenciaPontos: 80,
  ipcJus: 90.00,
  ipcJusPontos: 70,
  iGovTicResultado: 97.68,
  iGovTicMaturidade: "Excelência",
  iGovTicPontos: 30,
  adocaoAcolhimento: {
    acolhimentoNeg: 0,
    pontuacaoB1: 10,
    pontuacaoB2: 0,
    pontuacaoC: 10,
    total: 20
  },
  pdpj: {
    itemA: 15,
    itemB: 0,
    total: 15
  },
  codex: {
    itemA: 98.67,
    pontosA: 25,
    itemB: 95.82,
    pontosB: 15,
    itemC: 99.95,
    pontosC: 10,
    itemD: 99.99,
    pontosD: 10,
    itemE: 98.89,
    pontosE: 10,
    itemF: "00:01:18",
    pontosF: 35,
    itemG: 99.07,
    pontosG: 20,
    total: 125
  },
  domicilioEletronico: {
    itemA: 99.72,
    pontos: 20
  },
  djen: {
    itemA: 100.00,
    pontos: 20
  },
  metasNacionais: {
    meta1: 100.95,
    meta2_1G: 121.89,
    meta2_2G: 111.16,
    meta2_Juizados: 104.78,
    meta2_Antigos: 92.74,
    meta3: 100.00,
    meta4_Crimes: 149.00,
    meta4_Improbidade: 95.00,
    meta5: 100.00,
    meta6: 126.82,
    meta7_Indigenas: 200.00,
    meta7_Quilombola: null,
    meta8_VD: 105.35,
    meta8_Feminicidio: 129.82,
    meta9: 100.00,
    meta10_1G: 109.88,
    meta10_2G: 100.00
  },
  saneamentoDataJud: {
    celeridadeInfracional: 15,
    assuntosValidos: 10,
    movimentoNacional: 10,
    complementosTabelados: 10,
    poloAtivo: 10,
    poloPassivo: 10,
    advogadoTipo: 10,
    oabAdvogados: 10,
    racaCor: 10,
    remessa: 10,
    mudancaClasse: 10,
    repetitivos: 10,
    medidasProtetivas: 10,
    juriSessao: 10,
    magistradoCpf: 10,
    kmlValido: 5,
    classesVinculadas: 10,
    orgaosJulgadores: 10,
    prioridadeTipo: 5,
    saneamentoDadosBasicos: 10,
    saneamentoAssuntos: 10,
    saneamentoPoloAtivo: 10,
    saneamentoPoloPassivo: 5,
    tramitarEletronico: 50,
    total: 565
  },
  indicadoresTempo: {
    tempoPendentesLiquidos: 70,
    tempoPenalAcao: 20,
    julgarMaisAntigos: 70,
    tempoSaudeSuplementar: 20,
    judicializacaoSaude: 10,
    unidadesPrimeiroGrau100: 20,
    unidadesSegundoGrau100: 20,
    iadAmbiental100: 0,
    julgarAmbientais30: 20
  }
};

// Generates realistic details for other tribunals based on their final score and size
function generateDetails(name: string, porte: PorteTribunal, totalScore: number): Omit<TribunalData, 'ordem' | 'tribunal' | 'porte' | 'total'> {
  // Normalize ratio based on score (max score is 2400)
  const ratio = Math.min(1, Math.max(0.2, totalScore / 2400));

  const transp = Number((85 + ratio * 15).toFixed(2));
  const transpPoints = transp >= 99 ? 100 : transp >= 95 ? 80 : 50;

  const ipc = Number((60 + ratio * 40).toFixed(2));
  const ipcPoints = ipc >= 95 ? 90 : ipc >= 80 ? 70 : ipc >= 60 ? 50 : 15;

  const igovResult = Number((60 + ratio * 38).toFixed(2));
  const igovMat = igovResult >= 90 ? "Excelência" : igovResult >= 75 ? "Aprimorado" : "Satisfatório";
  const igovPoints = igovResult >= 90 ? 30 : igovResult >= 75 ? 20 : 10;

  const codexTotal = Math.round(50 + ratio * 75);

  const meta1 = Number((95 + ratio * 20).toFixed(2));
  const meta2 = Number((90 + ratio * 30).toFixed(2));

  return {
    transparencia: transp,
    transparenciaPontos: transpPoints,
    ipcJus: ipc,
    ipcJusPontos: ipcPoints,
    iGovTicResultado: igovResult,
    iGovTicMaturidade: igovMat,
    iGovTicPontos: igovPoints,
    adocaoAcolhimento: {
      acolhimentoNeg: ratio > 0.8 ? 0 : -10,
      pontuacaoB1: ratio > 0.7 ? 10 : 0,
      pontuacaoB2: ratio > 0.9 ? 10 : 0,
      pontuacaoC: ratio > 0.6 ? 10 : 0,
      total: ratio > 0.8 ? 20 : 10
    },
    pdpj: {
      itemA: ratio > 0.5 ? 15 : 5,
      itemB: ratio > 0.9 ? 15 : 0,
      total: ratio > 0.8 ? 15 : 5
    },
    codex: {
      itemA: Number((80 + ratio * 20).toFixed(2)),
      pontosA: ratio > 0.8 ? 25 : 15,
      itemB: Number((75 + ratio * 25).toFixed(2)),
      pontosB: ratio > 0.8 ? 15 : 5,
      itemC: Number((90 + ratio * 10).toFixed(2)),
      pontosC: ratio > 0.7 ? 10 : 0,
      itemD: Number((95 + ratio * 5).toFixed(2)),
      pontosD: 10,
      itemE: Number((80 + ratio * 20).toFixed(2)),
      pontosE: ratio > 0.8 ? 10 : 0,
      itemF: "00:00:25",
      pontosF: 35,
      itemG: Number((85 + ratio * 15).toFixed(2)),
      pontosG: 20,
      total: codexTotal
    },
    domicilioEletronico: {
      itemA: Number((80 + ratio * 20).toFixed(2)),
      pontos: ratio > 0.7 ? 20 : 15
    },
    djen: {
      itemA: Number((85 + ratio * 15).toFixed(2)),
      pontos: 20
    },
    metasNacionais: {
      meta1: meta1,
      meta2_1G: meta2,
      meta2_2G: Number((meta2 - 5).toFixed(2)),
      meta2_Juizados: Number((meta2 - 10).toFixed(2)),
      meta2_Antigos: Number((70 + ratio * 30).toFixed(2)),
      meta3: ratio > 0.6 ? 100.00 : 90.00,
      meta4_Crimes: Number((100 + ratio * 50).toFixed(2)),
      meta4_Improbidade: Number((70 + ratio * 25).toFixed(2)),
      meta5: 100.00,
      meta6: Number((100 + ratio * 70).toFixed(2)),
      meta7_Indigenas: ratio > 0.7 ? 200.00 : null,
      meta7_Quilombola: ratio > 0.9 ? 133.33 : null,
      meta8_VD: Number((90 + ratio * 20).toFixed(2)),
      meta8_Feminicidio: Number((90 + ratio * 30).toFixed(2)),
      meta9: 100.00,
      meta10_1G: Number((90 + ratio * 20).toFixed(2)),
      meta10_2G: 100.00
    },
    saneamentoDataJud: {
      celeridadeInfracional: ratio > 0.95 ? 15 : 0,
      assuntosValidos: 10,
      movimentoNacional: 10,
      complementosTabelados: ratio > 0.5 ? 10 : 0,
      poloAtivo: 10,
      poloPassivo: 10,
      advogadoTipo: 10,
      oabAdvogados: 10,
      racaCor: ratio > 0.7 ? 10 : 0,
      remessa: 10,
      mudancaClasse: 10,
      repetitivos: ratio > 0.6 ? 10 : 0,
      medidasProtetivas: 10,
      juriSessao: 10,
      magistradoCpf: 10,
      kmlValido: ratio > 0.8 ? 5 : 0,
      classesVinculadas: 10,
      orgaosJulgadores: 10,
      prioridadeTipo: 5,
      saneamentoDadosBasicos: 10,
      saneamentoAssuntos: 10,
      saneamentoPoloAtivo: ratio > 0.8 ? 10 : 0,
      saneamentoPoloPassivo: ratio > 0.9 ? 10 : 0,
      tramitarEletronico: 50,
      total: Math.round(300 + ratio * 270)
    },
    indicadoresTempo: {
      tempoPendentesLiquidos: ratio > 0.7 ? 70 : 50,
      tempoPenalAcao: 20,
      julgarMaisAntigos: ratio > 0.6 ? 70 : 35,
      tempoSaudeSuplementar: ratio > 0.8 ? 20 : 10,
      judicializacaoSaude: 20,
      unidadesPrimeiroGrau100: ratio > 0.8 ? 20 : 10,
      unidadesSegundoGrau100: ratio > 0.7 ? 12 : 5,
      iadAmbiental100: 0,
      julgarAmbientais30: ratio > 0.5 ? 20 : 0
    }
  };
}

export const tribunalsData: TribunalData[] = baseTribunals.map((base) => {
  if (base.tribunal === "TJRR") {
    return { ...base, ...tjrrDetails };
  }
  if (base.tribunal === "TJAC") {
    return { ...base, ...tjacDetails };
  }
  if (base.tribunal === "TJRO") {
    return { ...base, ...tjroDetails };
  }
  return { ...base, ...generateDetails(base.tribunal, base.porte, base.total) };
});

export const getAveragesByPorte = (porte: PorteTribunal) => {
  const filtered = tribunalsData.filter(t => t.porte === porte);
  const count = filtered.length;

  if (count === 0) return null;

  const sumTotal = filtered.reduce((acc, curr) => acc + curr.total, 0);
  const sumTransp = filtered.reduce((acc, curr) => acc + curr.transparencia, 0);
  const sumIpc = filtered.reduce((acc, curr) => acc + curr.ipcJus, 0);
  const sumIgov = filtered.reduce((acc, curr) => acc + curr.iGovTicResultado, 0);
  const sumDatajud = filtered.reduce((acc, curr) => acc + curr.saneamentoDataJud.total, 0);

  return {
    total: Math.round(sumTotal / count),
    transparencia: Number((sumTransp / count).toFixed(2)),
    ipcJus: Number((sumIpc / count).toFixed(2)),
    iGovTic: Number((sumIgov / count).toFixed(2)),
    dataJud: Math.round(sumDatajud / count),
  };
};
