export type PorteTribunal = 'Pequeno' | 'Médio' | 'Grande';

export interface AdocaoAcolhimento {
  acolhimentoNeg: number; // Acolhimento -10, X, a
  pontuacaoB1: number;
  pontuacaoB2: number;
  pontuacaoC: number;
  total: number;
}

export interface PdpjBr {
  itemA: number;
  itemB: number;
  total: number;
}

export interface Codex {
  itemA: number; // %
  pontosA: number;
  itemB: number; // %
  pontosB: number;
  itemC: number; // %
  pontosC: number;
  itemD: number; // %
  pontosD: number;
  itemE: number; // %
  pontosE: number;
  itemF: string; // tempo e.g. "00:00:19" or "Dados insuf"
  pontosF: number;
  itemG: number; // %
  pontosG: number;
  total: number;
}

export interface DomicilioEletronico {
  itemA: number; // %
  pontos: number;
}

export interface Djen {
  itemA: number; // %
  pontos: number;
}

export interface MetasNacionais {
  meta1: number; // %
  meta2_1G: number; // %
  meta2_2G: number; // %
  meta2_Juizados: number; // %
  meta2_Antigos: number; // %
  meta3: number; // %
  meta4_Crimes: number; // %
  meta4_Improbidade: number; // %
  meta5: number; // %
  meta6: number; // %
  meta7_Indigenas: number | null; // % or null if N/A
  meta7_Quilombola: number | null; // % or null if N/A
  meta8_VD: number; // %
  meta8_Feminicidio: number; // %
  meta9: number; // %
  meta10_1G: number; // %
  meta10_2G: number; // %
}

export interface SaneamentoDataJud {
  celeridadeInfracional: number; // 10) XV
  assuntosValidos: number; // 12) I - a.1
  movimentoNacional: number; // 12) I - a.2
  complementosTabelados: number; // 12) I - a.3
  poloAtivo: number; // 12) I - b.1
  poloPassivo: number; // 12) I - b.2
  advogadoTipo: number; // 12) I - b.3
  oabAdvogados: number; // 12) I - b.4
  racaCor: number; // 12) I - b.5
  remessa: number; // 12) I - c.1
  mudancaClasse: number; // 12) I - c.2
  repetitivos: number; // 12) I - c.3
  medidasProtetivas: number; // 12) I - c.4
  juriSessao: number; // 12) I - c.5
  magistradoCpf: number; // 12) I - c.6
  kmlValido: number; // 12) I - c.7
  classesVinculadas: number; // 12) I - d.1
  orgaosJulgadores: number; // 12) I - d.2
  prioridadeTipo: number; // 12) I - d.3
  saneamentoDadosBasicos: number; // 12) III - a1
  saneamentoAssuntos: number; // 12) III - b1
  saneamentoPoloAtivo: number; // 12) III - c1
  saneamentoPoloPassivo: number; // 12) III - c2
  tramitarEletronico: number; // 12) IV
  total: number;
}

export interface IndicadoresTempo {
  tempoPendentesLiquidos: number; // 10) II
  tempoPenalAcao: number; // 10) IX-b
  julgarMaisAntigos: number; // 10) V
  tempoSaudeSuplementar: number; // 10) VII - b.1
  judicializacaoSaude: number; // 10) VII - b.2
  unidadesPrimeiroGrau100: number; // 10) XI - a
  unidadesSegundoGrau100: number; // 10) XI - b
  iadAmbiental100: number; // 10) XII - a
  julgarAmbientais30: number; // 10) XII - b
}

export interface TribunalData {
  ordem: number; // Ranking Geral
  tribunal: string; // e.g. "TJRR"
  porte: PorteTribunal;
  total: number; // Total points
  transparencia: number; // %
  transparenciaPontos: number;
  ipcJus: number; // %
  ipcJusPontos: number;
  iGovTicResultado: number; // %
  iGovTicMaturidade: string;
  iGovTicPontos: number;
  adocaoAcolhimento: AdocaoAcolhimento;
  pdpj: PdpjBr;
  codex: Codex;
  domicilioEletronico: DomicilioEletronico;
  djen: Djen;
  metasNacionais: MetasNacionais;
  saneamentoDataJud: SaneamentoDataJud;
  indicadoresTempo: IndicadoresTempo;
}

export interface RequisitoPlanoAcao {
  id: string;
  eixo: 'Governança' | 'Produtividade' | 'Transparência' | 'Dados e Tecnologia';
  code: string;
  name: string;
  description: string;
  maxPoints: number;
  responsavel: string;
  pontuacaoAlcancada: number;
  status: 'Não Iniciado' | 'Em Andamento' | 'Atenção' | 'Concluído';
  envioDocumento: 'Sim' | 'Não' | 'N/A';
  alineas: string;
  defaultPoints?: number;
  responsavelDefault?: string;
}

