# Pipedrive Integration Documentation

## Overview
This integration connects the BKZ Capital Hub with Pipedrive CRM to synchronize leads (Jornadas), contacts (Clients), and deal stages automatically.

## Architecture

1. **Frontend Services**: Located in `src/services/`, these handle logic, mapping, and monitoring.
2. **Supabase Edge Functions**: 
   - `pipedrive-proxy`: Securely calls Pipedrive API avoiding CORS.
   - `pipedrive-webhook`: Receives real-time updates from Pipedrive.
3. **Database**: Tables `integracao_pipedrive` and `historico_sincronizacoes` store config and logs.

## Setup

1. **Get API Key**: Go to Pipedrive > Settings > Personal Preferences > API.
2. **Configure Dashboard**: Enter the API Key in the Admin Panel > Pipedrive Integration.
3. **Setup Webhook**: 
   - Copy the Webhook URL from the dashboard.
   - Go to Pipedrive > Tools and apps > Webhooks.
   - Create a new webhook for `deal.*` and `person.*` events pointing to the copied URL.

## Features

### Field Mapping
Customize how local fields map to Pipedrive fields.
- Default: `cliente_nome` -> `person.name`
- UI allows dragging/selecting fields.

### Auto Sync
- **Full Sync**: Iterates all local Jornadas and updates/creates Pipedrive entities.
- **Real-time**: Webhook listens for changes in Pipedrive and updates local DB (via Edge Function).

### Monitoring
- View success rates, error logs, and activity history in the "Monitoramento" tab.
- Automatic retry logic with exponential backoff is enabled for all API calls.

## Troubleshooting

- **Error 401**: Invalid API Key. Re-enter credentials.
- **Error 429**: Rate limit exceeded. The system will auto-retry, but try to reduce sync frequency.
- **CORS Error**: Ensure you are using the `pipedriveAPI` service which routes through the proxy, not direct fetch calls.