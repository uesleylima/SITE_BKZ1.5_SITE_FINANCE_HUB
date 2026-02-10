import { notificationService } from './notificationService';
import { alertService } from './alertService';

/**
 * Logic to handle Pipedrive Webhook events and trigger CRM notifications
 */
export const pipedriveNotificationService = {
  
  async handleWebhookEvent(event) {
    // event matches Pipedrive webhook payload structure
    const { meta, current, previous, event: eventType } = event;
    const userId = meta.user_id; // Map Pipedrive User ID to Supabase User ID logic needed here

    console.log('[Pipedrive Webhook]', eventType);

    switch (eventType) {
      case 'added.deal':
        await this.handleDealCreated(current, userId);
        break;
      case 'updated.deal.stage_id':
        await this.handleDealStageChange(current, previous, userId);
        break;
      case 'added.activity':
        await this.handleActivityCreated(current, userId);
        break;
      default:
        break;
    }
  },

  async handleDealCreated(deal, userId) {
    // TODO: Resolve real userId from Pipedrive ID
    // Mocking generic alert for now or skipping if no user match
    
    /* 
    await notificationService.createNotification({
      userId: resolvedUserId,
      title: 'Novo Negócio Criado',
      message: `O negócio "${deal.title}" foi criado no Pipedrive.`,
      category: 'crm',
      type: 'in_app'
    });
    */
  },

  async handleDealStageChange(deal, previous, userId) {
    /*
    await notificationService.createNotification({
      userId: resolvedUserId,
      title: 'Movimentação de Negócio',
      message: `"${deal.title}" moveu para nova fase.`,
      category: 'crm',
      type: 'in_app'
    });
    */
  },
  
  async handleSyncError(error, userId) {
     await alertService.createAlert({
        userId,
        type: 'sync_error',
        severity: 'high',
        title: 'Falha na Sincronização Pipedrive',
        message: error.message || 'Erro desconhecido ao sincronizar dados.',
        data: { error }
     });
  }
};