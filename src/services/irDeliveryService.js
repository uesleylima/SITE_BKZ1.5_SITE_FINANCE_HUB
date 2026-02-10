import { supabase } from '@/lib/customSupabaseClient';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export const irDeliveryService = {
  async generatePDF(declarationData) {
    try {
      // 1. Create a container element for the PDF content
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '210mm'; // A4 width
      container.style.minHeight = '297mm'; // A4 height
      container.style.backgroundColor = '#ffffff';
      container.style.padding = '20mm';
      container.style.boxSizing = 'border-box';
      container.style.fontFamily = 'Arial, sans-serif';
      
      // 2. Format currency helper
      const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
      
      // 3. Construct HTML content
      container.innerHTML = `
        <div style="color: #333; line-height: 1.5;">
          <!-- Header -->
          <div style="border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h1 style="color: #1e40af; font-size: 24px; margin: 0;">Relatório de Declaração</h1>
              <p style="color: #64748b; font-size: 14px; margin: 5px 0 0;">IR Inteligente BKZ • Ano-base ${declarationData.period || new Date().getFullYear()}</p>
            </div>
            <div style="text-align: right;">
              <p style="font-weight: bold; margin: 0;">${declarationData.name || 'Usuário'}</p>
              <p style="color: #64748b; font-size: 12px; margin: 0;">CPF: ${declarationData.cpf || 'Não informado'}</p>
            </div>
          </div>

          <!-- Summary Section -->
          <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
            <h2 style="color: #0f172a; font-size: 18px; margin-top: 0; margin-bottom: 15px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">Resumo Financeiro</h2>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #475569;">Total de Rendimentos</td>
                <td style="padding: 8px 0; text-align: right; font-weight: bold;">${formatCurrency(declarationData.totalIncome)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #475569;">Total de Deduções</td>
                <td style="padding: 8px 0; text-align: right; color: #dc2626;">-${formatCurrency(declarationData.totalDeductions)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #475569; border-top: 1px solid #e2e8f0; margin-top: 5px; padding-top: 15px;">Base de Cálculo</td>
                <td style="padding: 8px 0; text-align: right; border-top: 1px solid #e2e8f0; margin-top: 5px; padding-top: 15px;">${formatCurrency(declarationData.totalIncome - declarationData.totalDeductions)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #475569;">Imposto Devido</td>
                <td style="padding: 8px 0; text-align: right; color: #dc2626;">${formatCurrency(declarationData.irDue)}</td>
              </tr>
               <tr>
                <td style="padding: 8px 0; color: #475569;">Imposto Retido</td>
                <td style="padding: 8px 0; text-align: right; color: #16a34a;">${formatCurrency(declarationData.taxRetained)}</td>
              </tr>
              <tr style="font-size: 18px;">
                <td style="padding: 15px 0 0; font-weight: bold; color: #1e293b;">Saldo Final</td>
                <td style="padding: 15px 0 0; text-align: right; font-weight: bold; color: ${declarationData.balance < 0 ? '#16a34a' : '#dc2626'};">
                  ${declarationData.balance < 0 ? 'A RESTITUIR: ' : 'A PAGAR: '}
                  ${formatCurrency(Math.abs(declarationData.balance))}
                </td>
              </tr>
            </table>
          </div>

          <!-- Checklist -->
          <div style="margin-bottom: 30px;">
            <h2 style="color: #0f172a; font-size: 18px; margin-bottom: 15px;">Checklist de Conformidade</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              ${(declarationData.checklist || []).map(item => `
                <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #334155;">
                  <span style="color: #16a34a; font-weight: bold;">✓</span> ${item}
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Footer -->
          <div style="position: absolute; bottom: 20mm; left: 20mm; right: 20mm; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 10px;">
            <p style="font-size: 10px; color: #94a3b8; margin: 0;">
              Documento gerado automaticamente pela plataforma IR Inteligente BKZ.<br/>
              Gerado em: ${new Date().toLocaleString('pt-BR')}
            </p>
          </div>
        </div>
      `;

      document.body.appendChild(container);

      // 4. Convert to Canvas
      const canvas = await html2canvas(container, {
        scale: 2, // Higher resolution
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      // 5. Generate PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      // 6. Save File
      const fileName = `IR_Declaracao_${declarationData.period || '2024'}_${Date.now()}.pdf`;
      pdf.save(fileName);

      // 7. Cleanup
      document.body.removeChild(container);

      return { success: true };
    } catch (error) {
      console.error('PDF Generation Error:', error);
      return { success: false, error: error.message };
    }
  },

  async sendEmail(declarationData, email) {
      try {
        console.log(`Sending email to ${email}`, declarationData);
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // This would invoke a supabase edge function in production
        // const { error } = await supabase.functions.invoke('send-ir-email', {
        //   body: { email, data: declarationData }
        // });
        // if (error) throw error;

        return { success: true };
      } catch (error) {
        console.error('Email Error:', error);
        return { success: false, error: error.message };
      }
  },

  async saveDeclaration(userId, declarationData) {
      try {
          const { data, error } = await supabase
            .from('ir_declarations')
            .upsert({
                user_id: userId,
                period: declarationData.period || 2024,
                status: 'completed',
                completeness: 100,
                summary: {
                  total_income: declarationData.totalIncome,
                  total_deductions: declarationData.totalDeductions,
                  tax_due: declarationData.irDue,
                  tax_retained: declarationData.taxRetained,
                  balance: declarationData.balance
                },
                checklist: { completed: true, items: declarationData.checklist },
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id, period' })
            .select()
            .single();

          if (error) throw error;
          return { success: true, data };
      } catch (error) {
          console.error('Error saving declaration:', error);
          return { success: false, error: error.message };
      }
  },

  async generateShareLink(declarationId) {
      try {
        // Simulate generating a unique secure link
        await new Promise(resolve => setTimeout(resolve, 1000));
        const token = Math.random().toString(36).substring(2, 15);
        const link = `https://app.bkz.com/ir/share/${declarationId || 'temp'}?t=${token}`;
        return { success: true, link };
      } catch (error) {
        console.error('Share Link Error:', error);
        return { success: false, error: error.message };
      }
  }
};