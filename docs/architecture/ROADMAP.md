# MAPA DE OPORTUNIDADES - PROJECT ROADMAP

## PHASE 6: EXTERNAL INTEGRATIONS (OPEN APIs)

**6.1) WHAT CAN BE IMPLEMENTED IMMEDIATELY**
*   **Banco do Brasil, Caixa, Bradesco, Itaú**: Open Banking API (Public endpoints for products/rates).
*   **XP, BTG, Safra, Nubank, C6, Wizard**: Public research and market data via scraping/public APIs.

**6.2) IMPLEMENTATION STRATEGY**
*   Real-time price updates.
*   Interest rate comparisons.
*   Loan conditions monitoring.
*   Product catalog aggregation.
*   Market data aggregation.

## PHASE 7: MACHINE LEARNING & AI (BASIC)

**7.1) SCOPE**
*   Rule-based recommendations.
*   Pattern detection.
*   Anomaly detection.
*   Basic sentiment analysis.
*   Scoring improvements.

## PHASE 8: COMMUNITY & COLLABORATION

**8.1) SCOPE**
*   Watchlist sharing.
*   Opportunity discussions.
*   User profiles.
*   Leaderboards.
*   Social notifications.

## PHASE 9: MOBILE APP

**9.1) SCOPE**
*   React Native (iOS/Android).
*   Offline mode.
*   Push notifications.

---

## **NEXT PRIORITY: COPILOT (AI-POWERED DISCOVERY)**

**OBJECTIVE**
An AI-powered system that automatically discovers opportunities from major financial institutions, normalizes them to BKZ format, and presents them for review.

**WORKFLOW**
1.  **Discovery**: Crawl sites (BTG, Safra, XP, etc.).
2.  **Extraction**: Parse PDF/HTML/Text.
3.  **Normalization**: Convert to BKZ format (Score, Return, Risk).
4.  **Deduplication**: Merge sources.
5.  **Review**: Admin manual approval.
6.  **Publishing**: Push to Mapa de Oportunidades.

**ARCHITECTURE**
*   `src/services/copilot/`: Discovery, Extraction, Normalization services.
*   `src/components/copilot/`: Dashboard, Review Panel, Analytics.
*   Supabase Tables: `copilot_discoveries`, `copilot_sources`.