
/* global describe, test, expect */
import { activityService } from '../services/activityService';
import { activityLogger } from '../utils/activityLogger';

describe('Activity System', () => {
  
  test('Service methods exist', () => {
    expect(typeof activityService.getActivities).toBe('function');
    expect(typeof activityService.createActivity).toBe('function');
    expect(typeof activityService.subscribeToActivities).toBe('function');
  });

  test('Logger methods exist', () => {
     expect(typeof activityLogger.log).toBe('function');
     expect(typeof activityLogger.logJornadaCreated).toBe('function');
     expect(typeof activityLogger.logSync).toBe('function');
  });

  // Since we don't have a real Supabase instance in this unit test environment,
  // we check the interface contract.
});
