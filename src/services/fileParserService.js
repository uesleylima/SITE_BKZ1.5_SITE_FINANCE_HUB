import * as pdfjsLib from 'pdfjs-dist';
import * as XLSX from 'xlsx';
import Tesseract from 'tesseract.js';

// Setup PDF Worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

/**
 * Extracts text from PDF file
 */
export const extractTextFromPDF = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  } catch (error) {
    console.error("Error reading PDF:", error);
    throw new Error("Falha ao ler arquivo PDF");
  }
};

/**
 * Extracts data from Excel
 */
export const extractDataFromExcel = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer);
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    return jsonData.flat().join(' '); // Flatten to simple text string for simple regex parsing
  } catch (error) {
    console.error("Error reading Excel:", error);
    throw new Error("Falha ao ler arquivo Excel");
  }
};

/**
 * Extracts text from Image (OCR)
 */
export const extractTextFromImage = async (file) => {
  try {
    const result = await Tesseract.recognize(file, 'por');
    return result.data.text;
  } catch (error) {
    console.error("Error reading Image:", error);
    throw new Error("Falha ao processar imagem (OCR)");
  }
};

/**
 * "Smart" Analyzer: Looks for patterns in the extracted text to identify investments.
 * This uses heuristics and is not 100% perfect, serving as a suggestion engine.
 */
export const analyzeInvestmentData = (text) => {
  const investments = [];
  const normalizedText = text.toLowerCase();

  // Helper to find money near a keyword
  // Looks for patterns like "R$ 10.000,00" or "10.000,00" near the index
  const findValueNear = (index, range = 50) => {
      const substring = text.substring(Math.max(0, index - range), Math.min(text.length, index + range));
      const moneyRegex = /(?:R\$\s?)?(\d{1,3}(?:\.\d{3})*(?:,\d{2}))/g;
      const matches = [...substring.matchAll(moneyRegex)];
      if (matches.length > 0) {
          // Return the one closest to the center of substring? Simplified: return first found
          // Cleaning the value to float
          const raw = matches[0][1];
          return parseFloat(raw.replace(/\./g, '').replace(',', '.'));
      }
      return null;
  };

  // 1. Renda Fixa (CDB, LCI, LCA, Tesouro)
  const rfKeywords = ['cdb', 'lci', 'lca', 'tesouro', 'debenture'];
  rfKeywords.forEach(keyword => {
      const regex = new RegExp(keyword, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
          const value = findValueNear(match.index);
          if (value && value > 100) { // Filter out small formatting numbers
              investments.push({
                  category: 'investimentos_renda_fixa',
                  data: {
                      tipo: keyword.toUpperCase(),
                      nome_produto: `${keyword.toUpperCase()} - Auto Identificado`,
                      valor_atual: value,
                      valor_investido: value // Assumption
                  }
              });
          }
      }
  });

  // 2. Fundos
  const fundosKeywords = ['fundo', 'fic fim', 'fia'];
  fundosKeywords.forEach(keyword => {
      const regex = new RegExp(keyword, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
           const value = findValueNear(match.index);
           if (value && value > 100) {
                investments.push({
                    category: 'investimentos_fundos',
                    data: {
                        tipo: 'Multimercado', // Default guess
                        nome_fundo: `Fundo (${keyword}) - Auto Identificado`,
                        valor_atual: value
                    }
                });
           }
      }
  });

  // 3. Ações/FIIs (Ticker-like patterns like XXXX3, XXXX4, XXXX11)
  const tickerRegex = /\b[A-Z]{4}(3|4|11)\b/g;
  let tickerMatch;
  while ((tickerMatch = tickerRegex.exec(text)) !== null) {
       const ticker = tickerMatch[0];
       const value = findValueNear(tickerMatch.index);
       if (value) {
            investments.push({
                category: 'investimentos_renda_variavel',
                data: {
                    tipo: ticker.endsWith('11') ? 'FII' : 'Ações',
                    ativo: ticker,
                    quantidade: 1, // Unknown quantity
                    valor_atual: value,
                    preco_medio: value // Assumption
                }
            });
       }
  }

  // Deduplicate loosely based on value similarity to avoid double counting same line
  const uniqueInvestments = [];
  investments.forEach(item => {
      const duplicate = uniqueInvestments.find(u => 
          u.category === item.category && 
          Math.abs(u.data.valor_atual - item.data.valor_atual) < 0.01
      );
      if (!duplicate) {
          uniqueInvestments.push(item);
      }
  });

  return uniqueInvestments;
};