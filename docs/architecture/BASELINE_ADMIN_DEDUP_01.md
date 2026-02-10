
# Baseline Admin Dedup 01
**Data:** 2026-02-05 10:30:00

## 1. Estado Inicial (Dev)
*   **Acesso:** http://localhost:5173/admin/central-controle
*   **Visual:** Painel administrativo carregando com sidebar antiga (Admin/) misturada com componentes novos (admin/).
*   **Console:**
    *   `Warning: Component AdminDashboard is defined in 'src/components/Admin/AdminDashboard.jsx' and 'src/components/admin/AdminDashboard.jsx'. Duplicate naming.`
    *   `Warning: Imports from '../Admin/AdminSidebar' found in 'src/pages/AdminPanel.jsx'. Legacy path detected.`

## 2. Estado Build (Production)
*   **Comando:** `npm run build`
*   **Tempo:** ~45s
*   **Status:** ✅ Build Success (com warnings)
*   **Output:**
    *   `dist/assets/index-*.js` (2.4MB)
    *   `dist/assets/index-*.css` (320kB)
*   **Warnings:**
    *   Multiple chunks with same file names due to casing issues on some filesystems (Admin vs admin).

## 3. Conclusão Baseline
O sistema funciona, mas apresenta fragilidade estrutural devido à existência simultânea das pastas `Admin/` e `admin/`. A duplicação de componentes como `AdminDashboard` cria ambiguidade sobre qual é a "fonte da verdade".
