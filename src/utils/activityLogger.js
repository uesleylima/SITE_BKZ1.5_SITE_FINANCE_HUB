import { activityService } from '@/services/activityService';

export const activityLogger = {
  async log(type, description, context = {}, user) {
    try {
      if (!user?.id) return; // Anonymous actions not logged linked to user for now

      await activityService.createActivity({
        user_id: user.id,
        type,
        description,
        details: context.details || {},
        jornada_id: context.jornadaId,
        cliente_id: context.clienteId,
        documento_id: context.documentoId,
        status: context.status || 'sucesso'
      });
    } catch (error) {
      console.error('Failed to log activity:', error);
    }
  },

  // Helpers
  logJornadaCreated(jornada, user) {
    return this.log('jornada_criada', `Nova jornada criada: ${jornada.nome || 'Sem nome'}`, { 
      jornadaId: jornada.id,
      details: { step: jornada.fase_atual } 
    }, user);
  },

  logJornadaUpdated(jornada, changes, user) {
    return this.log('jornada_atualizada', `Jornada atualizada`, { 
      jornadaId: jornada.id,
      details: { changes } 
    }, user);
  },

  logSync(type, status, details, user) {
    return this.log('sincronizacao', `Sincronização Pipedrive: ${type}`, {
      status,
      details
    }, user);
  },
  
  logAuth(action, user) {
    return this.log('autenticacao', `Usuário ${action}`, {}, user);
  }
};