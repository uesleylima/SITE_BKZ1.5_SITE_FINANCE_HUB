import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * @deprecated
 * Este componente foi descontinuado em 2026-01-23 durante a Fase 5 de consolidação.
 * A rota foi movida para App.jsx usando <Navigate> direto.
 * O código original está em src/_backup_estrutura/REMOVED_FILES_20260123/
 */
export default function ConfiguracoesCentralControle() {
  return <Navigate to="/admin/configuracoes" replace />;
}