
/* global describe, test, expect */
import { pipedriveAPI } from '../services/pipedriveAPI';
import { fieldMappingService } from '../services/fieldMapping';

/**
 * Integration Tests for Pipedrive Logic
 * Note: These tests require a mocked environment or real API keys to run successfully.
 */
describe('Pipedrive Integration Suite', () => {
    
    test('Field Mapping Transformation', async () => {
        const mockJornada = {
            cliente_nome: 'João Teste',
            cliente_email: 'joao@teste.com',
            status: 'novo',
            progresso: 1000
        };

        const mockMapping = {
            'cliente_nome': 'person.name',
            'cliente_email': 'person.email',
            'progresso': 'deal.value'
        };

        const result = await fieldMappingService.transformJornadaToPipedrive(mockJornada, mockMapping);
        
        expect(result.person.name).toBe('João Teste');
        expect(result.person.email).toBe('joao@teste.com');
        expect(result.deal.value).toBe(1000);
        expect(result.organization.name).toBeUndefined();
    });

    // Mock test for API structure
    test('API Service Methods Exist', () => {
        expect(typeof pipedriveAPI.listDeals).toBe('function');
        expect(typeof pipedriveAPI.createPerson).toBe('function');
        expect(typeof pipedriveAPI.testConnection).toBe('function');
    });

});
