# Roadmap: IR Inteligente

## Phase 1: Foundation & Data Import (COMPLETE)
**Goal:** Establish the core data structure and basic document management.

*   [x] **Core Database Schema:** Created 9 tables (`ir_profiles`, `ir_dependents`, `ir_incomes`, `ir_deductions`, `ir_assets`, `ir_liabilities`, `ir_documents`, `ir_simulations`, `ir_rulesets`) with RLS and indexes.
*   [x] **Service Layer:** Implemented `irInteligente.js` with CRUD operations for all tables.
*   [x] **Document Management:** Created `IrDocumentManager.jsx` with file upload, categorization, and delete functionality connected to Supabase Storage.
*   [x] **PDF Package Generator:** Implemented `IrPackageGenerator.jsx` using `jsPDF` to consolidate data into a downloadable report.
*   [x] **Basic Wizard UI:** Implemented 5-step wizard structure (`IrWizard.jsx`).

## Phase 2: Intelligence & Simulation (COMPLETE)
**Goal:** Add value through logic, simulations, and cross-module integration.

*   [x] **Rules Engine:** Created `irRuleEngine.js` to handle fiscal logic (caps, eligibility).
*   [x] **Simulator Logic:** Implemented `IrSimulator.jsx` with:
    *   Comparison between Simplificada vs Completa.
    *   Dynamic toggles based on user data presence.
    *   Visual impact calculation.
    *   Safety disclaimers.
*   [x] **Sync with Saúde & Família:** Added automatic synchronization of dependents and health expenses from the Saúde module.
*   [x] **Enhanced UI:**
    *   Dynamic Opportunity Chips in main dashboard.
    *   Progress Ring and Opportunity Map.
    *   Structured Opportunity Cards with educational content ("O que é", "Quando se aplica").

## Phase 3: Advanced Advisor Integration (FUTURE)
**Goal:** Deepen the connection with professional advisors and automate complex scenarios.

### 1. Versioned Rule Engine
*   **Objective:** Support historical tax years with different rulesets.
*   **Implementation:** Expand `ir_rulesets` to include full bracket history and cap changes. Update `irRuleEngine` to strictly enforce year-based logic.

### 2. Advanced Export Formats
*   **Objective:** Provide data in formats directly importable by government software.
*   **Implementation:** Generate `.json` or `.xml` adhering to the official Receita Federal layout specifications.

### 3. Advisor Workflow
*   **Objective:** Allow advisors to review and "approve" client data before generation.
*   **Implementation:** 
    *   Add `review_status` to `ir_profiles`.
    *   Create an Advisor Dashboard view to list client IR statuses.
    *   Implement "Request Clarification" feature on specific line items.

### 4. Annual Timeline
*   **Objective:** Guide user throughout the year, not just in tax season.
*   **Implementation:** Add a "Fiscal Calendar" component with reminders for Carne-Leão, medical receipt organization, and end-of-year PGBL contributions.

### Dependencies for Phase 3
*   Access to official Receita Federal import/export schemas.
*   Expanded Advisor role permissions in Supabase RLS.