import { pipedriveAPI } from './pipedriveAPI';
import { fieldMappingService } from './fieldMapping.js';
import { syncMonitoring } from './syncMonitoring';
import { adminService } from './adminService';
import { errorHandler } from './errorHandler';

export const autoSyncService = {
  isSyncing: false,

  async startFullSync() {
    if (this.isSyncing) return;
    this.isSyncing = true;
    let errors = 0;
    let success = 0;

    try {
      // 1. Fetch Local Data
      const jornadas = await adminService.getJornadas();
      const mapping = await fieldMappingService.getMapping();

      // 2. Iterate and Sync
      for (const jornada of jornadas) {
        try {
          // Transform Data
          const pipedriveData = await fieldMappingService.transformJornadaToPipedrive(jornada, mapping);
          
          // Check if person exists (mock check for this example)
          // In real implementation, we would store pipedrive_id in jornada
          let personId = jornada.pipedrive_contact_id;

          if (!personId) {
             const newPerson = await pipedriveAPI.createPerson(pipedriveData.person);
             personId = newPerson?.id;
             // Save ID back to DB
             // await adminService.updateJornada(jornada.id, { pipedrive_contact_id: personId })
          } else {
             await pipedriveAPI.updatePerson(personId, pipedriveData.person);
          }

          success++;
        } catch (itemError) {
          errors++;
          console.error(`Failed to sync jornada ${jornada.id}`, itemError);
        }
      }

      await syncMonitoring.logSync({
        type: 'full_sync',
        status: errors === 0 ? 'sucesso' : 'parcial',
        recordsCount: success,
        details: { errors, total: jornadas.length }
      });

    } catch (fatalError) {
      await errorHandler.logError(fatalError, { operation: 'auto_sync' });
      await syncMonitoring.logSync({
        type: 'full_sync',
        status: 'erro',
        details: { message: fatalError.message }
      });
    } finally {
      this.isSyncing = false;
    }
  }
};