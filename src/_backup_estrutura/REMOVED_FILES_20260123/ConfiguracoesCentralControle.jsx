import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * ARQUIVO DE BACKUP - 2026-01-23
 * Motivo: Consolidação da Administração.
 * Este arquivo foi substituído por rotas diretas para /admin/configuracoes.
 */

export default function ConfiguracoesCentralControle() {
  return <Navigate to="/admin/configuracoes" replace />;
}