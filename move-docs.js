#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// ANSI Color Codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.blue}[INFO]${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}[WARN]${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}[ERROR]${colors.reset} ${msg}`),
  header: (msg) => console.log(`\n${colors.cyan}=== ${msg} ===${colors.reset}`)
};

const projectRoot = process.cwd();
const docsRoot = path.join(projectRoot, 'docs');

// File Lists
const filesToMove = {
  guides: [
    'ADMIN_PANEL_GUIDE.md',
    'AJUSTES_VISUAIS_PREMIUM_GRID.md',
    'AJUSTE_VISUAL_PRIME_BKZ.md',
    'IMPLEMENTACAO_VISUAL_PRIME.md',
    'OPENAI_INTEGRATION_REPORT.md',
    'PIPEDRIVE_CONFIG_GUIDE.md',
    'PRIME_TECH_FULLSCREEN_SHELL.md',
    'PRODUCTION_GUIDE.md',
    'FABI_SETUP.md',
    'INTEGRATION_CHECKLIST.md',
    'MEDIA_LICENSES.md',
    'PATRIMONY_SETUP.md',
    'PIPEDRIVE_INTEGRATION.md',
    'PIPEDRIVE_SECURITY.md'
  ],
  features: [
    'CONECTAR_RECEITAS_BALANCA.md',
    'CORRECAO_CRITICA_RECEITAS.md',
    'INTEGRACAO_R1_FINANCAS.md',
    'RECEITAS_COMPLEMENTARES_IMPL.md',
    'ROADMAP_IR_INTELIGENTE.md'
  ],
  architecture: [
    'AUDIT_PHASE1_REPORT.md',
    'BASELINE_ADMIN_DEDUP_01.md',
    'CONSOLIDACAO_MODELO_DADOS.md',
    'CORRECTION_ERRORS.md',
    'CORRECTION_SUMMARY.md',
    'DIAGNOSTICO_REFERENCES_MAP.md',
    'IMPLEMENTACAO_COMPLETA.md',
    'IMPLEMENTACAO_FINAL_COMPLETA.md',
    'IMPLEMENTACAO_REGISTRO.md',
    'IMPORTS_ADMIN_INVENTORY.md',
    'INFINITE_LOOP_CORRECTION_SUMMARY.md',
    'INFINITE_LOOP_MAP.md',
    'LOGOUT_LOOP_ERRORS.md',
    'LOGOUT_LOOP_FIX.md',
    'LOGOUT_LOOP_FIX_SUMMARY.md',
    'LOGOUT_RACE_CONDITION_ERRORS.md',
    'LOGOUT_RACE_CONDITION_FIX.md',
    'LOGOUT_RACE_CONDITION_FIX_SUMMARY.md',
    'LOOPING_INFINITE_AUTH_MAP.md',
    'LOOPING_INFINITE_CORRECTION_SUMMARY.md',
    'LOOPING_INFINITE_ERRORS.md',
    'RLS_POLICIES_REMEDIATION.md',
    'ROVER_DATA_BUILD_ERRORS.md',
    'ROVER_DATA_CONSOLE_ERRORS.md',
    'ROVER_DATA_CORRECTION_SUMMARY.md',
    'ROVER_DATA_ERROR_MAP.md',
    'ROVER_DATA_VALIDATION.md',
    'SECURITY_AUDIT_COMPLETE.md',
    'SECURITY_MIGRATION_FINAL.md',
    'SESSION_REHYDRATION_ERRORS.md',
    'SESSION_REHYDRATION_FIX_SUMMARY.md',
    'SUPABASE_DIAGNOSTICO_AUDIT.md',
    'VALIDATION_ADMIN_DEDUP_01.md',
    'VALIDATION_COMMIT_MSG.txt',
    'VALIDATION_CONSOLE_LOG.md',
    'VALIDATION_ERRORS.md',
    'VALIDATION_FINAL_REPORT.md',
    'VALIDATION_FUNCTIONAL.md',
    'VALIDATION_PROBLEM_1.md',
    'VALIDATION_PROBLEM_2.md',
    'VALIDATION_PROBLEM_3.md',
    'VALIDATION_SUPABASE_TEST.md',
    'ROADMAP.md'
  ]
};

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    log.info(`Created directory: ${path.relative(projectRoot, dirPath)}`);
  }
}

function moveFile(filename, destCategory) {
  const sourcePath = path.join(projectRoot, filename);
  const destDir = path.join(docsRoot, destCategory);
  const destPath = path.join(destDir, filename);

  // Check if file exists in root
  if (!fs.existsSync(sourcePath)) {
    // Check if it's already in the destination
    if (fs.existsSync(destPath)) {
      log.warn(`File ${filename} is already in ${destCategory}. Skipping.`);
      return 'ALREADY_MOVED';
    }

    // Check if it might be in docs/ (not strictly root)
    const docsSourcePath = path.join(docsRoot, filename);
    if (fs.existsSync(docsSourcePath)) {
      try {
        ensureDir(destDir);
        fs.renameSync(docsSourcePath, destPath);
        log.success(`Moved ${filename} from docs/ to docs/${destCategory}/`);
        return 'SUCCESS';
      } catch (err) {
        log.error(`Failed to move ${filename}: ${err.message}`);
        return 'ERROR';
      }
    }

    log.warn(`File ${filename} not found in root or docs/.`);
    return 'NOT_FOUND';
  }

  try {
    ensureDir(destDir);
    fs.renameSync(sourcePath, destPath);
    log.success(`Moved ${filename} to docs/${destCategory}/`);
    return 'SUCCESS';
  } catch (err) {
    log.error(`Failed to move ${filename}: ${err.message}`);
    return 'ERROR';
  }
}

function run() {
  log.header('Starting Documentation Reorganization');

  ensureDir(docsRoot);

  const stats = {
    guides: { success: 0, total: filesToMove.guides.length },
    features: { success: 0, total: filesToMove.features.length },
    architecture: { success: 0, total: filesToMove.architecture.length }
  };

  // Move Guides
  log.header('Processing Guides');
  filesToMove.guides.forEach(file => {
    const result = moveFile(file, 'guides');
    if (result === 'SUCCESS' || result === 'ALREADY_MOVED') stats.guides.success++;
  });

  // Move Features
  log.header('Processing Features');
  filesToMove.features.forEach(file => {
    const result = moveFile(file, 'features');
    if (result === 'SUCCESS' || result === 'ALREADY_MOVED') stats.features.success++;
  });

  // Move Architecture
  log.header('Processing Architecture');
  filesToMove.architecture.forEach(file => {
    const result = moveFile(file, 'architecture');
    if (result === 'SUCCESS' || result === 'ALREADY_MOVED') stats.architecture.success++;
  });

  // Validation
  log.header('Validation & Summary');

  const totalFiles = stats.guides.total + stats.features.total + stats.architecture.total;
  const totalSuccess = stats.guides.success + stats.features.success + stats.architecture.success;

  console.log(`\nGuides:       ${stats.guides.success}/${stats.guides.total}`);
  console.log(`Features:     ${stats.features.success}/${stats.features.total}`);
  console.log(`Architecture: ${stats.architecture.success}/${stats.architecture.total}`);
  console.log(`TOTAL:        ${totalSuccess}/${totalFiles}`);

  // Check root for stray md files
  const rootFiles = fs.readdirSync(projectRoot);
  const remainingMd = rootFiles.filter(f => f.endsWith('.md') && f !== 'README.md');

  if (remainingMd.length > 0) {
    log.warn(`Found ${remainingMd.length} Markdown files remaining in root:`);
    remainingMd.forEach(f => console.log(` - ${f}`));
  } else {
    log.success('Root directory is clean (only README.md remains).');
  }

  if (totalSuccess === totalFiles) {
    log.success('All documentation files organized successfully!');
  } else {
    log.warn('Some files could not be moved. Please check the logs.');
  }
}

run();