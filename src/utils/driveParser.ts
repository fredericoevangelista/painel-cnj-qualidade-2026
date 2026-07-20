// Parser for Google Drive CSV files containing detailed requirements scores for multiple tribunals

export interface ParsedRequirement {
  id: string;
  eixo: string;
  name: string;
  maxPoints: number;
  scores: Record<string, number>;
}

export function parseDriveCSV(csvText: string): {
  requirements: ParsedRequirement[];
  totals: Record<string, number>;
} {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) {
    throw new Error("Arquivo CSV vazio ou com poucas linhas");
  }

  // Remove BOM if present
  let firstLine = lines[0];
  if (firstLine.charCodeAt(0) === 0xFEFF) {
    firstLine = firstLine.substring(1);
  }

  const separator = firstLine.includes(";") ? ";" : ",";
  const headers = firstLine.split(separator).map(h => h.replace(/^"|"$/g, "").trim());

  const codeIdx = headers.indexOf("Código");
  const eixoIdx = headers.indexOf("Eixo");
  const reqIdx = headers.indexOf("Requisito");
  const maxIdx = headers.indexOf("Pontos Máximos");

  if (codeIdx === -1 || eixoIdx === -1 || reqIdx === -1 || maxIdx === -1) {
    throw new Error("Colunas obrigatórias não encontradas no cabeçalho");
  }

  const requirements: ParsedRequirement[] = [];
  const totals: Record<string, number> = {};

  // Initialize totals for all tribunals in headers
  headers.forEach((header, idx) => {
    if (idx > 3) {
      totals[header] = 0;
    }
  });

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const cells: string[] = [];
    let currentCell = "";
    let insideQuotes = false;

    for (let charIdx = 0; charIdx < line.length; charIdx++) {
      const char = line[charIdx];
      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === separator && !insideQuotes) {
        cells.push(currentCell.trim());
        currentCell = "";
      } else {
        currentCell += char;
      }
    }
    cells.push(currentCell.trim());

    if (cells.length < headers.length) continue;

    const reqId = cells[codeIdx].replace(/^"|"$/g, "").trim();
    const eixo = cells[eixoIdx].replace(/^"|"$/g, "").trim();
    const name = cells[reqIdx].replace(/^"|"$/g, "").trim();
    const maxPoints = parseInt(cells[maxIdx].replace(/^"|"$/g, "").trim(), 10) || 0;

    const scores: Record<string, number> = {};

    headers.forEach((header, idx) => {
      if (idx > 3) {
        const val = parseInt(cells[idx].replace(/^"|"$/g, "").trim(), 10);
        const score = isNaN(val) ? 0 : val;
        scores[header] = score;
        totals[header] = (totals[header] || 0) + score;
      }
    });

    requirements.push({
      id: reqId,
      eixo,
      name,
      maxPoints,
      scores,
    });
  }

  return { requirements, totals };
}
