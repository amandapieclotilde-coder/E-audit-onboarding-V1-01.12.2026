import {
  DEFAULT_GOOGLE_SHEET_ID,
  DEFAULT_GOOGLE_SHEET_TAB,
} from './n8nClient';

export interface N8nWorkflowOptions {
  baseUrl?: string;
  webhookSlug?: string;
  spreadsheetId?: string;
  sheetTabName?: string;
  driveFolderId?: string;
  credentialName?: string;
}

/**
 * Generates a complete, import-ready n8n workflow JSON modeling Scene 14
 * for Google Sheet tab "scenario_n8n" with columns:
 * A: no | B: client | C: session | D: Scene 1 | E: Scene 2 | F: Scene 3 | G: Scene 4 | H: Scene 5 | I: Scene 6 | J: Scene 7
 * using 6 HTTP Request nodes with Generic Credential Type -> OAuth2 API ("Google Drive Custom OAuth").
 */
export function buildN8nOnboardingWorkflow(options: N8nWorkflowOptions = {}) {
  const webhookPath = (options.webhookSlug || 'e-audit-onboarding').replace(/^\/+/, '');
  const spreadsheetId = options.spreadsheetId || DEFAULT_GOOGLE_SHEET_ID;
  const sheetTabName = options.sheetTabName || DEFAULT_GOOGLE_SHEET_TAB;
  const driveFolderId = options.driveFolderId || '';
  const credentialName = options.credentialName || 'Google Drive Custom OAuth';

  const oAuthCred = {
    oAuth2Api: {
      id: 'google-drive-custom-oauth',
      name: credentialName,
    },
  };

  return {
    name: 'E-Audit – Onboarding Conversationnel (scenario_n8n & Drive OAuth2)',
    nodes: [
      {
        parameters: {
          httpMethod: 'POST',
          path: webhookPath,
          responseMode: 'responseNode',
          options: {
            allowedOrigins: '*',
          },
        },
        id: 'node-webhook-trigger',
        name: 'Webhook E-Audit Onboarding',
        type: 'n8n-nodes-base.webhook',
        typeVersion: 2,
        position: [180, 420],
        webhookId: 'e-audit-onboarding-webhook',
      },
      {
        parameters: {
          jsCode: `// Configuration centrale & normalisation du payload entrant (onglet scenario_n8n)
let rawInput = $input.first().json.body ?? $input.first().json;
if (typeof rawInput === 'string') {
  try { rawInput = JSON.parse(rawInput); } catch {}
}
const body = rawInput && typeof rawInput === 'object' ? rawInput : {};
const spreadsheetId = body.spreadsheet_id || ${JSON.stringify(spreadsheetId)};
const sheetTab = body.sheet_tab || ${JSON.stringify(sheetTabName)};
const driveFolderId = body.drive_folder_id || ${JSON.stringify(driveFolderId)};
const action = body.action || 'step';
const sessionId = body.session_id || ('EA-' + Date.now());
const client = body.client || { nom: 'Visiteur E-Audit', email: '' };
const clientLabel = client.email ? (client.nom + ' (' + client.email + ')') : (client.nom || 'Visiteur E-Audit');

return [{
  json: {
    action,
    session_id: sessionId,
    spreadsheet_id: spreadsheetId,
    sheet_tab: sheetTab,
    drive_folder_id: driveFolderId,
    client_nom: client.nom || 'Visiteur E-Audit',
    client_email: client.email || '',
    client_label: clientLabel,
    timestamp: body.timestamp || new Date().toISOString(),
    raw: body
  }
}];`,
        },
        id: 'node-code-normalize',
        name: 'Code - Normaliser Requête & Config',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [420, 420],
      },
      {
        parameters: {
          rules: {
            values: [
              {
                conditions: {
                  options: {
                    caseSensitive: true,
                    leftValue: '',
                    typeValidation: 'strict',
                  },
                  conditions: [
                    {
                      leftValue: '={{ $json.action }}',
                      rightValue: 'start',
                      operator: {
                        type: 'string',
                        operation: 'equals',
                      },
                    },
                  ],
                  combinator: 'and',
                },
                renameOutput: true,
                outputKey: 'start',
              },
              {
                conditions: {
                  options: {
                    caseSensitive: true,
                    leftValue: '',
                    typeValidation: 'strict',
                  },
                  conditions: [
                    {
                      leftValue: '={{ $json.action }}',
                      rightValue: 'step',
                      operator: {
                        type: 'string',
                        operation: 'equals',
                      },
                    },
                  ],
                  combinator: 'and',
                },
                renameOutput: true,
                outputKey: 'step',
              },
              {
                conditions: {
                  options: {
                    caseSensitive: true,
                    leftValue: '',
                    typeValidation: 'strict',
                  },
                  conditions: [
                    {
                      leftValue: '={{ $json.action }}',
                      rightValue: 'complete',
                      operator: {
                        type: 'string',
                        operation: 'equals',
                      },
                    },
                  ],
                  combinator: 'and',
                },
                renameOutput: true,
                outputKey: 'complete',
              },
            ],
          },
          options: {},
        },
        id: 'node-switch-action',
        name: 'Switch - Action Onboarding (Scene 14)',
        type: 'n8n-nodes-base.switch',
        typeVersion: 3.2,
        position: [680, 420],
      },

      // --- BRANCHE 1: START (Initialisation Session dans scenario_n8n!A:J) ---
      {
        parameters: {
          url: '=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.spreadsheet_id }}/values/{{ encodeURIComponent($json.sheet_tab) }}!A:J',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          options: {},
        },
        id: 'node-http-1-read-sheet',
        name: 'HTTP Request 1 - Lire scenario_n8n (Init)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [960, 160],
        credentials: oAuthCred,
      },
      {
        parameters: {
          jsCode: `// Calcule la première ligne disponible (même si la colonne A contient des numéros pré-remplis)
// Colonnes : no | client | session | Scene 1 | Scene 2 | Scene 3 | Scene 4 | Scene 5 | Scene 6 | Scene 7
const ctx = $('Code - Normaliser Requête & Config').first().json;
const sheetRes = $input.first().json;
const existingValues = Array.isArray(sheetRes.values) ? sheetRes.values : [];
const row0 = existingValues[0] || [];
const hasHeaders = existingValues.length > 0 && (
  String(row0[0] ?? '').trim().toLowerCase() === 'no' ||
  String(row0[2] ?? '').trim().toLowerCase() === 'session' ||
  String(row0[1] ?? '').trim().length > 0 ||
  String(row0[2] ?? '').trim().length > 0
);

let startRow = hasHeaders ? existingValues.length + 1 : 1;
if (hasHeaders) {
  for (let i = 1; i < existingValues.length; i++) {
    const r = existingValues[i] || [];
    const hasB = String(r[1] ?? '').trim().length > 0;
    const hasC = String(r[2] ?? '').trim().length > 0;
    if (!hasB && !hasC) {
      startRow = i + 1;
      break;
    }
  }
}

const existingNo = hasHeaders ? String((existingValues[startRow - 1] || [])[0] ?? '').trim() : '';
const nextNo = existingNo || (hasHeaders ? Math.max(startRow - 1, 1) : 1);

const scenarioState = ctx.raw.scenario_state_json || { questions: [] };
const sceneValues = {};
for (const q of (scenarioState.questions || [])) {
  sceneValues[q.id] = q.reponse
    ? JSON.stringify({ question_id: q.id, reponse: q.reponse, source: 'memoire', maj: ctx.timestamp })
    : '';
}

const rowsToWrite = [];
if (!hasHeaders) {
  rowsToWrite.push([
    'no', 'client', 'session',
    'Scene 1', 'Scene 2', 'Scene 3', 'Scene 4', 'Scene 5', 'Scene 6', 'Scene 7'
  ]);
}

rowsToWrite.push([
  nextNo,
  ctx.client_label,
  ctx.session_id,
  sceneValues.fonction || '',
  sceneValues.secteur || '',
  sceneValues.pain_points || '',
  sceneValues.etapes || '',
  sceneValues.processus || '',
  sceneValues.documents || '',
  sceneValues.demo || ''
]);

const endRow = startRow + rowsToWrite.length - 1;
const dataRowNumber = endRow;
const safeTab = "'" + String(ctx.sheet_tab || 'scenario_n8n').replace(/'/g, "''") + "'";
const firstUnanswered = (scenarioState.questions || []).find(q => !q.est_repondue);

return [{
  json: {
    spreadsheet_id: ctx.spreadsheet_id,
    sheet_tab: ctx.sheet_tab,
    session_id: ctx.session_id,
    row_number: dataRowNumber,
    next_question_id: firstUnanswered ? firstUnanswered.id : 'complete',
    batch_update_body: {
      valueInputOption: 'USER_ENTERED',
      data: [
        {
          range: safeTab + '!A' + startRow + ':J' + endRow,
          values: rowsToWrite
        }
      ]
    }
  }
}];`,
        },
        id: 'node-code-prepare-start',
        name: 'Code - Préparer Ligne Initiale',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [1220, 160],
      },
      {
        parameters: {
          method: 'POST',
          url: '=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.spreadsheet_id }}/values:batchUpdate',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          sendBody: true,
          specifyBody: 'json',
          jsonBody: '={{ JSON.stringify($json.batch_update_body) }}',
          options: {},
        },
        id: 'node-http-2-append-start',
        name: 'HTTP Request 2 - Créer Ligne Session (scenario_n8n)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [1480, 160],
        credentials: oAuthCred,
      },
      {
        parameters: {
          respondWith: 'json',
          responseBody: `={{ JSON.stringify({
  ok: true,
  action: 'start',
  session_id: $('Code - Préparer Ligne Initiale').first().json.session_id,
  spreadsheet_id: $('Code - Préparer Ligne Initiale').first().json.spreadsheet_id,
  sheet_tab: $('Code - Préparer Ligne Initiale').first().json.sheet_tab,
  row_number: $('Code - Préparer Ligne Initiale').first().json.row_number,
  updated_cells: $json.totalUpdatedCells ?? 0,
  updated_range: $json.responses?.[0]?.updatedRange || '',
  next_question_id: $('Code - Préparer Ligne Initiale').first().json.next_question_id,
  message: 'Ligne #' + $('Code - Préparer Ligne Initiale').first().json.row_number + ' initialisée dans ' + $('Code - Préparer Ligne Initiale').first().json.sheet_tab
}) }}`,
          options: {
            responseHeaders: {
              entries: [
                { name: 'Access-Control-Allow-Origin', value: '*' },
              ],
            },
          },
        },
        id: 'node-respond-start',
        name: 'Respond to Webhook (Start)',
        type: 'n8n-nodes-base.respondToWebhook',
        typeVersion: 1.1,
        position: [1740, 160],
      },

      // --- BRANCHE 2: STEP (Automatisation Intermédiaire Scene 14) ---
      {
        parameters: {
          url: '=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.spreadsheet_id }}/values/{{ encodeURIComponent($json.sheet_tab) }}!A:C',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          options: {},
        },
        id: 'node-http-3-find-session',
        name: 'HTTP Request 3 - Chercher Session (Colonne C)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [960, 420],
        credentials: oAuthCred,
      },
      {
        parameters: {
          jsCode: `// Scene 14: Automatisation intermédiaire (enregistrement Scene X dans D..J + auto-création de la ligne si absente)
const ctx = $('Code - Normaliser Requête & Config').first().json;
const raw = ctx.raw;
const rowsAC = Array.isArray($input.first().json.values) ? $input.first().json.values : [];

let targetRow = -1;
for (let i = 0; i < rowsAC.length; i++) {
  if (rowsAC[i] && String(rowsAC[i][2] ?? '').trim() === String(ctx.session_id).trim()) {
    targetRow = i + 1;
    break;
  }
}

// Mapping exact des colonnes Google Sheet scenario_n8n :
// D: Scene 1 | E: Scene 2 | F: Scene 3 | G: Scene 4 | H: Scene 5 | I: Scene 6 | J: Scene 7
const sceneColumnMap = {
  fonction: 'D',
  secteur: 'E',
  pain_points: 'F',
  etapes: 'G',
  processus: 'H',
  documents: 'I',
  demo: 'J'
};

const qId = raw.question_id || 'fonction';
const colLetter = sceneColumnMap[qId] || 'D';
const answerDisplay = raw.answer_display || '';
const scenarioState = raw.scenario_state_json || { questions: [] };
const answersMap = raw.answers_map || {};

const getLabel = (id) => {
  const a = answersMap[id];
  if (!a) return '';
  return [...(a.selectedLabels || []), a.otherText || ''].filter(Boolean).join(', ');
};

const fonction = getLabel('fonction');
const secteur = getLabel('secteur');
const processus = getLabel('processus');
const painPoints = getLabel('pain_points');

let contextualInsight = '';
let intermediatePreview = '';

if (qId === 'pain_points' && painPoints) {
  contextualInsight = 'Priorité détectée (« ' + painPoints + ' ») : E-Audit injectera les contrôles CRIPP 13.6 & 14.3 ciblés.';
} else if (qId === 'processus' && processus) {
  contextualInsight = 'Processus « ' + processus + ' » enregistré : les risques clés et pièces probantes seront contextualisés' + (secteur ? ' pour le secteur ' + secteur : '') + '.';
  intermediatePreview = '[Command] = /Cartographie des risques\\n[Processus] = ' + processus;
} else if (qId === 'documents' && answerDisplay) {
  contextualInsight = 'Sources documentaires (' + answerDisplay + ') prêtes à être injectées dans [Source] du Programme de travail.';
} else if (qId === 'fonction' && fonction) {
  contextualInsight = 'Profil « ' + fonction + ' » calibré dans la mémoire de session.';
}

const nextUnanswered = (scenarioState.questions || []).find(q => !q.est_repondue);

const sceneCellPayload = JSON.stringify({
  scene: raw.scene_number || null,
  question_id: qId,
  reponse: answerDisplay,
  contexte_cumule: {
    fonction,
    secteur,
    processus
  },
  maj: ctx.timestamp
});

const safeTab = "'" + String(ctx.sheet_tab || 'scenario_n8n').replace(/'/g, "''") + "'";
const updateData = [];
let rowCreated = false;

if (targetRow > 0) {
  updateData.push({
    range: safeTab + '!' + colLetter + targetRow,
    values: [[sceneCellPayload]]
  });
} else {
  rowCreated = true;
  const row0 = rowsAC[0] || [];
  const hasHeaders = rowsAC.length > 0 && (
    String(row0[0] ?? '').trim().toLowerCase() === 'no' ||
    String(row0[2] ?? '').trim().toLowerCase() === 'session' ||
    String(row0[1] ?? '').trim().length > 0 ||
    String(row0[2] ?? '').trim().length > 0
  );
  let startRow = hasHeaders ? rowsAC.length + 1 : 1;
  if (hasHeaders) {
    for (let i = 1; i < rowsAC.length; i++) {
      const r = rowsAC[i] || [];
      if (String(r[1] ?? '').trim().length === 0 && String(r[2] ?? '').trim().length === 0) {
        startRow = i + 1;
        break;
      }
    }
  }
  const existingNo = hasHeaders ? String((rowsAC[startRow - 1] || [])[0] ?? '').trim() : '';
  const nextNo = existingNo || (hasHeaders ? Math.max(startRow - 1, 1) : 1);
  const sceneCells = {};
  for (const q of (scenarioState.questions || [])) {
    if (q.id === qId) {
      sceneCells[q.id] = sceneCellPayload;
    } else if (q.reponse) {
      sceneCells[q.id] = JSON.stringify({
        scene: q.scene || null,
        question_id: q.id,
        reponse: q.reponse,
        source: q.memoire_cle ? 'memoire' : 'session',
        maj: ctx.timestamp
      });
    } else {
      sceneCells[q.id] = '';
    }
  }
  const rowsToInsert = [];
  if (!hasHeaders) {
    rowsToInsert.push([
      'no', 'client', 'session',
      'Scene 1', 'Scene 2', 'Scene 3', 'Scene 4', 'Scene 5', 'Scene 6', 'Scene 7'
    ]);
  }
  rowsToInsert.push([
    nextNo,
    ctx.client_label,
    ctx.session_id,
    sceneCells.fonction || '',
    sceneCells.secteur || '',
    sceneCells.pain_points || '',
    sceneCells.etapes || '',
    sceneCells.processus || '',
    sceneCells.documents || '',
    sceneCells.demo || ''
  ]);
  const endRow = startRow + rowsToInsert.length - 1;
  targetRow = endRow;
  updateData.push({
    range: safeTab + '!A' + startRow + ':J' + endRow,
    values: rowsToInsert
  });
}

return [{
  json: {
    spreadsheet_id: ctx.spreadsheet_id,
    sheet_tab: ctx.sheet_tab,
    session_id: ctx.session_id,
    target_row: targetRow,
    row_created: rowCreated,
    saved_column: colLetter,
    question_id: qId,
    next_question_id: nextUnanswered ? nextUnanswered.id : 'complete',
    contextual_insight: contextualInsight,
    intermediate_command_preview: intermediatePreview,
    batch_update_body: {
      valueInputOption: 'USER_ENTERED',
      data: updateData
    }
  }
}];`,
        },
        id: 'node-code-build-step',
        name: 'Code - Automatisation Intermédiaire (Scene 14)',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [1220, 420],
      },
      {
        parameters: {
          method: 'POST',
          url: '=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.spreadsheet_id }}/values:batchUpdate',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          sendBody: true,
          specifyBody: 'json',
          jsonBody: '={{ JSON.stringify($json.batch_update_body) }}',
          options: {},
        },
        id: 'node-http-4-update-step',
        name: 'HTTP Request 4 - Enregistrer Scene X (scenario_n8n)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [1480, 420],
        credentials: oAuthCred,
      },
      {
        parameters: {
          respondWith: 'json',
          responseBody: `={{ JSON.stringify({
  ok: true,
  action: 'step',
  session_id: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.session_id,
  spreadsheet_id: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.spreadsheet_id,
  sheet_tab: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.sheet_tab,
  question_id: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.question_id,
  saved_column: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.saved_column,
  target_row: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.target_row,
  row_created: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.row_created,
  updated_cells: $json.totalUpdatedCells ?? 0,
  updated_range: $json.responses?.[0]?.updatedRange || '',
  next_question_id: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.next_question_id,
  contextual_insight: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.contextual_insight,
  intermediate_command_preview: $('Code - Automatisation Intermédiaire (Scene 14)').first().json.intermediate_command_preview
}) }}`,
          options: {
            responseHeaders: {
              entries: [
                { name: 'Access-Control-Allow-Origin', value: '*' },
              ],
            },
          },
        },
        id: 'node-respond-step',
        name: 'Respond to Webhook (Step)',
        type: 'n8n-nodes-base.respondToWebhook',
        typeVersion: 1.1,
        position: [1740, 420],
      },

      // --- BRANCHE 3: COMPLETE (Automatisation Finale -> Gemini Flash Lite -> Scene 7 + Google Drive) ---
      {
        parameters: {
          url: '=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.spreadsheet_id }}/values/{{ encodeURIComponent($json.sheet_tab) }}!A:J',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          options: {},
        },
        id: 'node-http-3b-find-complete',
        name: 'HTTP Request 3b - Trouver Session Finale (Col C)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [960, 680],
        credentials: oAuthCred,
      },
      {
        parameters: {
          jsCode: `// Scene 14: Assemble le JSON intégral de toutes les scènes précédentes et prépare le prompt Gemini Flash Lite
const ctx = $('Code - Normaliser Requête & Config').first().json;
const raw = ctx.raw;
const rowsAJ = Array.isArray($input.first().json.values) ? $input.first().json.values : [];

let targetRow = -1;
for (let i = 0; i < rowsAJ.length; i++) {
  if (rowsAJ[i] && String(rowsAJ[i][2] ?? '').trim() === String(ctx.session_id).trim()) {
    targetRow = i + 1;
    break;
  }
}

const sheetRow = targetRow > 0 ? (rowsAJ[targetRow - 1] || []) : [];
const parseCell = (val) => {
  if (!val) return null;
  try { return JSON.parse(val); } catch { return val; }
};

const scenarioState = raw.scenario_state_json || { questions: [] };
const answersMap = raw.answers_map || {};
const fallbackCommands = Array.isArray(raw.command_chain) ? raw.command_chain : [];
const demoAnswer = answersMap.demo ? [...(answersMap.demo.selectedLabels || [])].join(', ') : '';

const jsonIntegral = {
  application: 'E-Audit Onboarding',
  session_id: ctx.session_id,
  onglet_google_sheet: ctx.sheet_tab,
  timestamp: ctx.timestamp,
  client: {
    nom: ctx.client_nom,
    email: ctx.client_email
  },
  donnees_google_sheet_precedentes: {
    no: sheetRow[0] ?? null,
    client: sheetRow[1] ?? null,
    session: sheetRow[2] ?? null,
    scene_1_fonction: parseCell(sheetRow[3]),
    scene_2_secteur: parseCell(sheetRow[4]),
    scene_3_pain_points: parseCell(sheetRow[5]),
    scene_4_etapes: parseCell(sheetRow[6]),
    scene_5_processus: parseCell(sheetRow[7]),
    scene_6_documents: parseCell(sheetRow[8])
  },
  scenario_etat: scenarioState,
  reponses_detaillees: answersMap,
  commandes_base: fallbackCommands
};

const llmPrompt = [
  "Tu es Directeur de l'audit interne, expert IFACI / CRIPP et méthodologie E-Audit.",
  "À partir du JSON intégral ci-dessous (regroupant toutes les scènes 1 à 7 collectées), modélise les commandes E-Audit finales prêtes à être exécutées dans le chat.",
  "",
  "Règles strictes :",
  "1. Retourne UNIQUEMENT un JSON valide respectant exactement le schéma :",
  '{ "resume_intro": "...", "directives_audit": "...", "commands": [ { "stepId": "...", "title": "...", "commandText": "...", "rationale": "..." } ] }',
  "2. Chaque commandText utilise la syntaxe clé/valeur E-Audit ([Command] = ..., [Processus] = ..., [Source] = ..., [Directive] = ..., [Nb de lignes] = ..., [CTR X] = 5, [Assertion] = ...).",
  "3. Si demo contient Oui, ajoute [Demo] = Activate en dernière ligne de chaque commande.",
  "4. Adapte [Directive], [Assertion] et rationale aux pain_points, au secteur, à la fonction et aux documents disponibles.",
  "",
  "JSON intégral des données précédentes :",
  JSON.stringify(jsonIntegral, null, 2)
].join('\\n');

const safeName = (ctx.client_nom || 'Client').replace(/[^a-zA-Z0-9_-]/g, '_');
const fileName = 'E-Audit_Onboarding_' + safeName + '_' + ctx.session_id + '.json';

return [{
  json: {
    spreadsheet_id: ctx.spreadsheet_id,
    sheet_tab: ctx.sheet_tab,
    drive_folder_id: ctx.drive_folder_id,
    session_id: ctx.session_id,
    client_nom: ctx.client_nom,
    client_email: ctx.client_email,
    client_label: ctx.client_label,
    timestamp: ctx.timestamp,
    target_row: targetRow,
    rows_aj: rowsAJ,
    demo_answer: demoAnswer,
    file_name: fileName,
    json_integral: jsonIntegral,
    fallback_commands: fallbackCommands,
    fallback_commands_text: raw.commands_text || '',
    llm_prompt: llmPrompt
  }
}];`,
        },
        id: 'node-code-prepare-llm',
        name: 'Code - Préparer Prompt LLM (Scène Finale)',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [1200, 680],
      },
      {
        parameters: {
          modelId: {
            __rl: true,
            value: 'models/gemini-3.1-flash-lite',
            mode: 'id',
          },
          messages: {
            values: [
              {
                content: '={{ $json.llm_prompt }}',
              },
            ],
          },
          jsonOutput: true,
          options: {},
        },
        id: 'node-gemini-flash-lite',
        name: 'Google Gemini (Flash Lite) - Modéliser Commandes',
        type: '@n8n/n8n-nodes-langchain.googleGemini',
        typeVersion: 1,
        position: [1440, 680],
        onError: 'continueRegularOutput',
        credentials: {
          googlePalmApi: {
            id: 'google-gemini-api',
            name: 'Google Gemini(PaLM) Api account',
          },
        },
      },
      {
        parameters: {
          jsCode: `// Scene 14: Parse la réponse Gemini Flash Lite + prépare Scene 7 (Col J) & Google Drive
const prep = $('Code - Préparer Prompt LLM (Scène Finale)').first().json;
const llmRaw = $input.first().json || {};

let parsedLlm = null;
const candidates = [
  llmRaw,
  llmRaw.content?.parts?.[0]?.text,
  llmRaw.candidates?.[0]?.content?.parts?.[0]?.text,
  llmRaw.text,
  llmRaw.output,
  llmRaw.response
];

for (const cand of candidates) {
  if (!cand) continue;
  if (typeof cand === 'object' && Array.isArray(cand.commands)) {
    parsedLlm = cand;
    break;
  }
  if (typeof cand === 'string') {
    const cleaned = cand.replace(/^\`\`\`(?:json)?\\s*/i, '').replace(/\\s*\`\`\`$/i, '').trim();
    try {
      const obj = JSON.parse(cleaned);
      if (obj && Array.isArray(obj.commands)) {
        parsedLlm = obj;
        break;
      }
    } catch {}
  }
}

const llmModeled = Boolean(parsedLlm && Array.isArray(parsedLlm.commands) && parsedLlm.commands.length > 0);
const finalCommands = llmModeled ? parsedLlm.commands : (prep.fallback_commands || []);
const commandsText = finalCommands.map(c => c.commandText).filter(Boolean).join('\\n\\n') || prep.fallback_commands_text || '';
const llmResumeIntro = llmModeled ? (parsedLlm.resume_intro || '') : '';
const llmDirectives = llmModeled ? (parsedLlm.directives_audit || '') : '';

const dossierComplet = {
  application: 'E-Audit Onboarding',
  onglet_google_sheet: prep.sheet_tab,
  session_id: prep.session_id,
  date_generation: prep.timestamp,
  client: {
    nom: prep.client_nom,
    email: prep.client_email
  },
  modelisation_llm: {
    modele: 'gemini-3.1-flash-lite',
    statut: llmModeled ? 'genere_par_llm' : 'fallback_regles',
    resume_intro: llmResumeIntro,
    directives_audit: llmDirectives
  },
  json_integral_entree: prep.json_integral,
  chaine_commandes: finalCommands,
  commandes_chat: commandsText
};

const driveMetadata = {
  name: prep.file_name,
  mimeType: 'application/json'
};
if (prep.drive_folder_id) {
  driveMetadata.parents = [prep.drive_folder_id];
}

const boundary = 'eaudit_boundary_' + Date.now();
const multipartBody =
  '--' + boundary + '\\r\\n' +
  'Content-Type: application/json; charset=UTF-8\\r\\n\\r\\n' +
  JSON.stringify(driveMetadata) + '\\r\\n' +
  '--' + boundary + '\\r\\n' +
  'Content-Type: application/json; charset=UTF-8\\r\\n\\r\\n' +
  JSON.stringify(dossierComplet, null, 2) + '\\r\\n' +
  '--' + boundary + '--';

const scene7FinalPayload = JSON.stringify({
  scene: 7,
  question_id: 'demo',
  reponse: prep.demo_answer || 'Non précisé',
  statut: 'Terminé',
  modele_llm: llmModeled ? 'gemini-3.1-flash-lite' : 'fallback',
  resume_llm: llmResumeIntro,
  directives_audit: llmDirectives,
  commandes_generees: finalCommands.map(c => c.title),
  commandes_chat: commandsText,
  fichier_drive: prep.file_name,
  maj: prep.timestamp
});

const safeTab = "'" + String(prep.sheet_tab || 'scenario_n8n').replace(/'/g, "''") + "'";
const rowsAJ = Array.isArray(prep.rows_aj) ? prep.rows_aj : [];
let targetRow = prep.target_row || -1;
const batchData = [];

if (targetRow > 0) {
  batchData.push({
    range: safeTab + '!J' + targetRow,
    values: [[scene7FinalPayload]]
  });
} else {
  const row0 = rowsAJ[0] || [];
  const hasHeaders = rowsAJ.length > 0 && (
    String(row0[0] ?? '').trim().toLowerCase() === 'no' ||
    String(row0[2] ?? '').trim().toLowerCase() === 'session' ||
    String(row0[1] ?? '').trim().length > 0 ||
    String(row0[2] ?? '').trim().length > 0
  );
  let startRow = hasHeaders ? rowsAJ.length + 1 : 1;
  if (hasHeaders) {
    for (let i = 1; i < rowsAJ.length; i++) {
      const r = rowsAJ[i] || [];
      if (String(r[1] ?? '').trim().length === 0 && String(r[2] ?? '').trim().length === 0) {
        startRow = i + 1;
        break;
      }
    }
  }
  const existingNo = hasHeaders ? String((rowsAJ[startRow - 1] || [])[0] ?? '').trim() : '';
  const nextNo = existingNo || (hasHeaders ? Math.max(startRow - 1, 1) : 1);
  const scenarioState = prep.json_integral?.scenario_etat || {};
  const sceneCells = {};
  for (const q of (scenarioState.questions || [])) {
    if (q.id === 'demo') {
      sceneCells.demo = scene7FinalPayload;
    } else if (q.reponse) {
      sceneCells[q.id] = JSON.stringify({
        scene: q.scene || null,
        question_id: q.id,
        reponse: q.reponse,
        maj: prep.timestamp
      });
    } else {
      sceneCells[q.id] = '';
    }
  }
  const rowsToInsert = [];
  if (!hasHeaders) {
    rowsToInsert.push([
      'no', 'client', 'session',
      'Scene 1', 'Scene 2', 'Scene 3', 'Scene 4', 'Scene 5', 'Scene 6', 'Scene 7'
    ]);
  }
  rowsToInsert.push([
    nextNo,
    prep.client_label,
    prep.session_id,
    sceneCells.fonction || '',
    sceneCells.secteur || '',
    sceneCells.pain_points || '',
    sceneCells.etapes || '',
    sceneCells.processus || '',
    sceneCells.documents || '',
    sceneCells.demo || scene7FinalPayload
  ]);
  const endRow = startRow + rowsToInsert.length - 1;
  targetRow = endRow;
  batchData.push({
    range: safeTab + '!A' + startRow + ':J' + endRow,
    values: rowsToInsert
  });
}

return [{
  json: {
    spreadsheet_id: prep.spreadsheet_id,
    sheet_tab: prep.sheet_tab,
    session_id: prep.session_id,
    target_row: targetRow,
    file_name: prep.file_name,
    commands_count: finalCommands.length,
    llm_modeled: llmModeled,
    llm_resume_intro: llmResumeIntro,
    llm_directives: llmDirectives,
    llm_command_chain: finalCommands,
    boundary,
    multipart_body: multipartBody,
    batch_update_body: {
      valueInputOption: 'USER_ENTERED',
      data: batchData
    }
  }
}];`,
        },
        id: 'node-code-build-complete',
        name: 'Code - Préparer Finalisation Scene 7 & Drive',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [1680, 680],
      },
      {
        parameters: {
          method: 'POST',
          url: '=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.spreadsheet_id }}/values:batchUpdate',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          sendBody: true,
          specifyBody: 'json',
          jsonBody: '={{ JSON.stringify($json.batch_update_body) }}',
          options: {},
        },
        id: 'node-http-5-finalize-sheet',
        name: 'HTTP Request 5 - Finaliser Scene 7 (scenario_n8n)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [1920, 680],
        credentials: oAuthCred,
      },
      {
        parameters: {
          method: 'POST',
          url: 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
          authentication: 'genericCredentialType',
          genericAuthType: 'oAuth2Api',
          sendBody: true,
          contentType: 'raw',
          rawContentType: '=multipart/related; boundary={{ $("Code - Préparer Finalisation Scene 7 & Drive").first().json.boundary }}',
          body: '={{ $("Code - Préparer Finalisation Scene 7 & Drive").first().json.multipart_body }}',
          options: {},
        },
        id: 'node-http-6-upload-drive',
        name: 'HTTP Request 6 - Sauvegarder JSON (Google Drive)',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.2,
        position: [2160, 680],
        credentials: oAuthCred,
      },
      {
        parameters: {
          respondWith: 'json',
          responseBody: `={{ JSON.stringify({
  ok: true,
  action: 'complete',
  session_id: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.session_id,
  target_row: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.target_row,
  updated_cells: $('HTTP Request 5 - Finaliser Scene 7 (scenario_n8n)').first().json.totalUpdatedCells ?? 0,
  commands_count: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.commands_count,
  llm_modeled: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.llm_modeled,
  llm_model: 'gemini-3.1-flash-lite',
  llm_resume_intro: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.llm_resume_intro,
  llm_directives: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.llm_directives,
  llm_command_chain: $('Code - Préparer Finalisation Scene 7 & Drive').first().json.llm_command_chain,
  drive_file_id: $json.id || '',
  drive_file_name: $json.name || $('Code - Préparer Finalisation Scene 7 & Drive').first().json.file_name,
  drive_web_link: $json.webViewLink || '',
  message: 'Données modélisées et enregistrées dans scenario_n8n et Google Drive'
}) }}`,
          options: {
            responseHeaders: {
              entries: [
                { name: 'Access-Control-Allow-Origin', value: '*' },
              ],
            },
          },
        },
        id: 'node-respond-complete',
        name: 'Respond to Webhook (Complete)',
        type: 'n8n-nodes-base.respondToWebhook',
        typeVersion: 1.1,
        position: [2400, 680],
      },
    ],
    connections: {
      'Webhook E-Audit Onboarding': {
        main: [
          [
            {
              node: 'Code - Normaliser Requête & Config',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Code - Normaliser Requête & Config': {
        main: [
          [
            {
              node: 'Switch - Action Onboarding (Scene 14)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Switch - Action Onboarding (Scene 14)': {
        main: [
          [
            {
              node: 'HTTP Request 1 - Lire scenario_n8n (Init)',
              type: 'main',
              index: 0,
            },
          ],
          [
            {
              node: 'HTTP Request 3 - Chercher Session (Colonne C)',
              type: 'main',
              index: 0,
            },
          ],
          [
            {
              node: 'HTTP Request 3b - Trouver Session Finale (Col C)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 1 - Lire scenario_n8n (Init)': {
        main: [
          [
            {
              node: 'Code - Préparer Ligne Initiale',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Code - Préparer Ligne Initiale': {
        main: [
          [
            {
              node: 'HTTP Request 2 - Créer Ligne Session (scenario_n8n)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 2 - Créer Ligne Session (scenario_n8n)': {
        main: [
          [
            {
              node: 'Respond to Webhook (Start)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 3 - Chercher Session (Colonne C)': {
        main: [
          [
            {
              node: 'Code - Automatisation Intermédiaire (Scene 14)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Code - Automatisation Intermédiaire (Scene 14)': {
        main: [
          [
            {
              node: 'HTTP Request 4 - Enregistrer Scene X (scenario_n8n)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 4 - Enregistrer Scene X (scenario_n8n)': {
        main: [
          [
            {
              node: 'Respond to Webhook (Step)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 3b - Trouver Session Finale (Col C)': {
        main: [
          [
            {
              node: 'Code - Préparer Prompt LLM (Scène Finale)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Code - Préparer Prompt LLM (Scène Finale)': {
        main: [
          [
            {
              node: 'Google Gemini (Flash Lite) - Modéliser Commandes',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Google Gemini (Flash Lite) - Modéliser Commandes': {
        main: [
          [
            {
              node: 'Code - Préparer Finalisation Scene 7 & Drive',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Code - Préparer Finalisation Scene 7 & Drive': {
        main: [
          [
            {
              node: 'HTTP Request 5 - Finaliser Scene 7 (scenario_n8n)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 5 - Finaliser Scene 7 (scenario_n8n)': {
        main: [
          [
            {
              node: 'HTTP Request 6 - Sauvegarder JSON (Google Drive)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'HTTP Request 6 - Sauvegarder JSON (Google Drive)': {
        main: [
          [
            {
              node: 'Respond to Webhook (Complete)',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
    },
    pinData: {},
    settings: {
      executionOrder: 'v1',
    },
    meta: {
      templateCredsSetupCompleted: true,
    },
  };
}
