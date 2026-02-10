
# Logout Race Condition Fix Audit

**Date:** 2026-02-05

## 1. Logout Button Audit
We identified the following logout interaction points in the application:

1.  **Top Right Menu (`src/components/TopBar.jsx`)**:
    *   **Status**: Primary logout method.
    *   **Action**: `KEEP`.
    *   **Modification**: Added debouncing and state management to prevent double-clicks.

2.  **Bottom Left Sidebar Menu (`src/components/DashboardLayout.jsx`)**:
    *   **Status**: Secondary/Duplicate logout method.
    *   **Action**: `REMOVE`.
    *   **Reason**: Duplicate triggers can cause race conditions if clicked in rapid succession or if they confuse the user flow. Removing it simplifies the interface and reduces risk.

## 2. Race Condition Analysis
The previous implementation had a potential race condition where:
*   `signOut()` triggered a `SIGNED_OUT` event.
*   The `onAuthStateChange` listener received the event and started cleanup.
*   Simultaneously, the UI might try to redirect before cleanup was finished, or `ProtectedRoute` might catch an intermediate state where `user` is null but `session` isn't fully cleared, causing a loop or error.

## 3. Implementation Plan
*   **Consolidate State**: Introduced `logoutConsolidated` and `isCleaningUp` flags in `AuthProvider`.
*   **Guard Redirects**: `ProtectedRoute` and `Login` now wait for `logoutConsolidated` to be true before acting on auth state changes.
*   **Cleanup Guard**: Implemented a ref-backed guard in `AuthProvider` to ensure the cleanup logic runs exactly once per logout event.
