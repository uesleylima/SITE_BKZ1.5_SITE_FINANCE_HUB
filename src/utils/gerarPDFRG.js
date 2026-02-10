import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function gerarPDFRG(classificacao, qrData, analise) {
  try {
    // Criar documento PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 20;

    // CABEÇALHO
    pdf.setFontSize(24);
    pdf.setTextColor(11, 40, 89); // #0B2859
    pdf.text('RG Financeiro BKZ', pageWidth / 2, yPosition, { align: 'center' });

    yPosition += 15;
    pdf.setFontSize(14);
    pdf.setTextColor(0, 162, 221); // #00A2DD
    pdf.text(classificacao.nomeNivel, pageWidth / 2, yPosition, { align: 'center' });

    yPosition += 20;

    // SEÇÃO 1: INFORMAÇÕES PRINCIPAIS
    pdf.setFontSize(12);
    pdf.setTextColor(11, 40, 89);
    pdf.text('Informações Principais', 20, yPosition);

    yPosition += 10;
    pdf.setFontSize(10);
    pdf.setTextColor(80, 80, 80);

    const infosPrincipais = [
      { label: 'Nível:', valor: classificacao.nomeNivel },
      { label: 'Score Geral:', valor: `${classificacao.scoreGeral}/100` },
      { label: 'Número do Cartão:', valor: classificacao.numeroCartao },
      { label: 'Limite de Crédito:', valor: `R$ ${classificacao.limiteCreditoSugerido.toLocaleString('pt-BR')}` },
      { label: 'ID do RG:', valor: qrData.rgId },
      { label: 'Emissão:', valor: new Date(qrData.dataEmissao).toLocaleDateString('pt-BR') },
      { label: 'Validade:', valor: new Date(qrData.dataValidade).toLocaleDateString('pt-BR') }
    ];

    infosPrincipais.forEach((info) => {
      pdf.text(`${info.label} ${info.valor}`, 25, yPosition);
      yPosition += 7;
    });

    yPosition += 10;

    // SEÇÃO 2: SCORES DETALHADOS
    pdf.setFontSize(12);
    pdf.setTextColor(11, 40, 89);
    pdf.text('Análise Detalhada de Scores', 20, yPosition);

    yPosition += 10;
    pdf.setFontSize(9);
    pdf.setTextColor(80, 80, 80);

    const scores = [
      { label: 'Renda', valor: classificacao.scoreRenda },
      { label: 'Patrimônio', valor: classificacao.scorePatrimonio },
      { label: 'Reserva', valor: classificacao.scoreReserva },
      { label: 'Comprometimento', valor: classificacao.scoreComprometimento },
      { label: 'Liquidez', valor: classificacao.scoreLiquidez },
      { label: 'Cartões', valor: classificacao.scoreCartoes },
      { label: 'Instituições', valor: classificacao.scoreBancos }
    ];

    scores.forEach((score) => {
      pdf.text(`${score.label}: ${score.valor}/100`, 25, yPosition);
      yPosition += 6;
    });

    yPosition += 10;

    // SEÇÃO 3: PONTOS FORTES
    if (analise && analise.pontosFortes && analise.pontosFortes.length > 0) {
      pdf.setFontSize(12);
      pdf.setTextColor(11, 40, 89);
      pdf.text('Pontos Fortes', 20, yPosition);

      yPosition += 10;
      pdf.setFontSize(9);
      pdf.setTextColor(80, 80, 80);

      analise.pontosFortes.forEach((ponto) => {
        pdf.text(`✓ ${ponto.titulo}`, 25, yPosition);
        yPosition += 5;
        pdf.setFontSize(8);
        pdf.text(ponto.descricao, 30, yPosition, { maxWidth: 150 });
        yPosition += 5;
        pdf.setFontSize(9);
      });

      yPosition += 5;
    }

    // SEÇÃO 4: PONTOS A MELHORAR
    if (analise && analise.pontosFracos && analise.pontosFracos.length > 0) {
      pdf.setFontSize(12);
      pdf.setTextColor(11, 40, 89);
      pdf.text('Pontos a Melhorar', 20, yPosition);

      yPosition += 10;
      pdf.setFontSize(9);
      pdf.setTextColor(80, 80, 80);

      analise.pontosFracos.forEach((ponto) => {
        pdf.text(`⚠ ${ponto.titulo}`, 25, yPosition);
        yPosition += 5;
        pdf.setFontSize(8);
        pdf.text(`Ação: ${ponto.acao}`, 30, yPosition, { maxWidth: 150 });
        yPosition += 5;
        pdf.setFontSize(9);
      });

      yPosition += 5;
    }

    // NOVA PÁGINA PARA PLANO DE AÇÃO
    if (analise && analise.planoAcao) {
        pdf.addPage();
        yPosition = 20;

        pdf.setFontSize(12);
        pdf.setTextColor(11, 40, 89);
        pdf.text('Plano de Ação (90 Dias)', 20, yPosition);

        yPosition += 10;
        pdf.setFontSize(9);
        pdf.setTextColor(80, 80, 80);

        analise.planoAcao.forEach((fase) => {
        pdf.setFontSize(10);
        pdf.setTextColor(11, 40, 89);
        pdf.text(`${fase.titulo} (${fase.periodo})`, 25, yPosition);
        yPosition += 6;

        pdf.setFontSize(8);
        pdf.setTextColor(80, 80, 80);
        fase.tarefas.forEach((tarefa) => {
            pdf.text(`• ${tarefa}`, 30, yPosition, { maxWidth: 150 });
            yPosition += 5;
        });

        pdf.setFontSize(9);
        pdf.setTextColor(0, 162, 221);
        pdf.text(`Impacto esperado: ${fase.impactoEsperado}`, 25, yPosition);
        yPosition += 8;
        });
    }

    // NOVA PÁGINA PARA ASSINATURA DIGITAL
    pdf.addPage();
    yPosition = 20;

    pdf.setFontSize(12);
    pdf.setTextColor(11, 40, 89);
    pdf.text('Verificação e Segurança', 20, yPosition);

    yPosition += 15;
    pdf.setFontSize(9);
    pdf.setTextColor(80, 80, 80);

    pdf.text(`URL de Verificação: ${qrData.urlVerificacao}`, 20, yPosition);
    yPosition += 10;

    pdf.text(`Assinatura Digital: ${qrData.assinatura}`, 20, yPosition);
    yPosition += 10;

    pdf.text('Nível de Segurança:', 20, yPosition);
    yPosition += 6;
    pdf.setFontSize(8);
    pdf.text('✓ Assinatura Digital', 25, yPosition);
    yPosition += 5;
    pdf.text('✓ URL Única e Rastreável', 25, yPosition);
    yPosition += 5;
    pdf.text('✓ Validade de 30 dias', 25, yPosition);
    yPosition += 5;
    pdf.text('✓ Verificável por terceiros', 25, yPosition);

    yPosition += 15;
    pdf.setFontSize(9);
    pdf.setTextColor(11, 40, 89);
    pdf.text('Instruções de Verificação:', 20, yPosition);
    yPosition += 6;
    pdf.setFontSize(8);
    pdf.setTextColor(80, 80, 80);
    pdf.text('1. Escaneie o QR Code com qualquer leitor', 25, yPosition);
    yPosition += 5;
    pdf.text('2. Acesse a URL de verificação', 25, yPosition);
    yPosition += 5;
    pdf.text('3. Confirme a autenticidade do RG', 25, yPosition);
    yPosition += 5;
    pdf.text('4. Verifique a assinatura digital', 25, yPosition);

    // RODAPÉ
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 20, pageHeight - 10);

    // Salvar PDF
    pdf.save(`RG-Financeiro-${classificacao.numeroCartao}.pdf`);

    return true;
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    return false;
  }
}