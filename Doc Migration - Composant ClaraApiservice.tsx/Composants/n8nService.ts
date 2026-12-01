export interface N8nRoutingInfo {
  endpoint: string;
  caseName: string;
  routeKey: string;
}

export interface N8nExecutionResult {
  content: string;
  metadata: Record<string, unknown>;
}

const SENTINEL_NOTIFICATION = '__INTERNAL__NOTIFICATION__';
const SENTINEL_LEAD_BALANCE = '__INTERNAL__LEAD_BALANCE__';
const SENTINEL_ETAT_FIN = '__INTERNAL__ETAT_FIN__';
const SENTINEL_TEMPLATE_TABLE = '__INTERNAL__TEMPLATE_TABLE__';
const SENTINEL_EDITEUR = '__INTERNAL__EDITEUR__';
const SENTINEL_DATA_ANALYST = '__INTERNAL__DATA_ANALYST__';

function getN8nBaseWebhookUrl(): string {
  const configured = process.env.N8N_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return 'https://2dl3ntnj.rpcld.co/webhook';
}

function getDefaultTemplateEndpoint(): string {
  const multi = process.env.N8N_MULTI_WORKFLOW_ENDPOINT?.trim();
  if (multi) return multi;
  return `${getN8nBaseWebhookUrl()}/template`;
}

export function getN8nEndpointWithInfo(userMessage: string): N8nRoutingInfo {
  const msg = userMessage;
  let routeKey = 'default';
  let caseName = 'Case 1';

  if ((msg.includes('CIA') || msg.includes('cia') || msg.includes('Cia')) && (msg.includes('Cours') || msg.includes('COURS') || msg.includes('cours'))) {
    routeKey = 'cia_cours';
    caseName = 'Case 11';
  } else if ((msg.includes('CIA') || msg.includes('cia') || msg.includes('Cia')) && (msg.includes('Qcm') || msg.includes('QCM') || msg.includes('Question'))) {
    routeKey = 'cia_qcm';
    caseName = 'Case 12';
  } else if ((msg.includes('CIA') || msg.includes('cia') || msg.includes('Cia')) && (msg.includes('Synthèse') || msg.includes('Synthese') || msg.includes('synthèse') || msg.includes('synthese'))) {
    routeKey = 'cia_synthese';
    caseName = 'Case 13';
  } else if (msg.includes('Methodo audit') || msg.includes('Methodologie audit')) {
    routeKey = 'methodo_audit';
    caseName = 'Case 28';
  } else if (msg.includes('Methodo revision') || msg.includes('Methodologie revision')) {
    routeKey = 'methodo_revision';
    caseName = 'Case 33';
  } else if (msg.includes('Guide des commandes') || msg.includes('guide des commandes')) {
    routeKey = 'guide_des_commandes';
    caseName = 'Case 29';
  } else if (msg.includes('Guide intelligent') || msg.includes('guide intelligent')) {
    routeKey = 'guide_intelligent';
    caseName = 'Case 30';
  } else if (msg.includes('Guide menu contextuel')) {
    routeKey = 'guide_menu_contextuel';
    caseName = 'Case 31';
  } else if (msg.includes('Guide produit')) {
    routeKey = 'guide_produit';
    caseName = 'Case 32';
  } else if (msg.includes('Heatmap') || msg.includes('heatmap')) {
    routeKey = 'heatmap_risque';
    caseName = 'Case 34';
  } else if (msg.includes('Recos contrôle interne comptable')) {
    routeKey = 'recos_controle_interne';
    caseName = 'Case 25';
  } else if (msg.includes('Recos revision des comptes')) {
    routeKey = 'recos_revision_comptes';
    caseName = 'Case 26';
  } else if (msg.includes('Recos_revision')) {
    routeKey = 'recos_revision';
    caseName = 'Case 23';
  } else if (msg.includes('Rapport de synthèse CAC')) {
    routeKey = 'rapport_synthese_cac';
    caseName = 'Case 27';
  } else if (msg.includes('Implementation_modelisation')) {
    routeKey = 'implementation_modelisation';
    caseName = 'Case 16';
  } else if (msg.includes('Implementation_programme_controle')) {
    routeKey = 'implementation_programme_controle';
    caseName = 'Case 17';
  } else if (msg.includes('Implementation_cartographie')) {
    routeKey = 'implementation_cartographie';
    caseName = 'Case 18';
  } else if (msg.includes('Programme_controle_comptes')) {
    routeKey = 'programme_controle_comptes';
    caseName = 'Case 19';
  } else if (msg.includes('Revue manager')) {
    routeKey = 'revue_manager';
    caseName = 'Case 20';
  } else if (msg.includes('Lead_balance')) {
    routeKey = 'lead_balance';
    caseName = 'Case 21';
  } else if (msg.includes('Règles et méthodes comptables')) {
    routeKey = 'regles_comptables';
    caseName = 'Case 22';
  } else if (msg.includes('Etat fin')) {
    routeKey = 'etat_fin';
    caseName = 'Case 24';
  } else if (msg.includes('Editeur') || msg.includes('editeur')) {
    routeKey = 'editeur';
    caseName = 'Case 44';
  } else if (msg.includes('Leadsheet')) {
    routeKey = 'leadsheet';
    caseName = 'Case 45';
  } else if (msg.includes('Revue analytique')) {
    routeKey = 'revue_analytique';
    caseName = 'Case 46';
  } else if (msg.includes('Plan_audit')) {
    routeKey = 'plan_audit';
    caseName = 'Case 48';
  } else if (msg.includes('Programme de travail') || msg.includes('/Programme de travail') || msg.includes('programme de travail')) {
    routeKey = 'programme_travail';
    caseName = 'Case 49';
  } else if (msg.includes('Data analyst') || msg.includes('Data Analyst')) {
    routeKey = 'data_analyst_aleatoire_simple';
    caseName = 'Case 50';
  } else if (msg.includes('Template_table_unicolonne')) {
    routeKey = 'template_table_unicolonne';
    caseName = 'Case 35';
  } else if (msg.includes('Template_table_simple')) {
    routeKey = 'template_table_simple';
    caseName = 'Case 36';
  } else if (msg.includes('Template_table_etape_de_mission')) {
    routeKey = 'template_table_etape_de_mission';
    caseName = 'Case 37';
  } else if (msg.includes('Template_table_feuille_couverture_test_audit')) {
    routeKey = 'template_table_feuille_couverture_test_audit';
    caseName = 'Case 38';
  } else if (msg.includes('Template_table_frap')) {
    routeKey = 'template_table_frap';
    caseName = 'Case 39';
  } else if (msg.includes('Template_table_synthèses_frap')) {
    routeKey = 'template_table_syntheses_frap';
    caseName = 'Case 40';
  } else if (msg.includes('Template_table_rapport_provisoire')) {
    routeKey = 'template_table_rapport_provisoire';
    caseName = 'Case 41';
  } else if (msg.includes('Template_table_rapport_final')) {
    routeKey = 'template_table_rapport_final';
    caseName = 'Case 42';
  } else if (msg.includes('Template_table_suivi_recos')) {
    routeKey = 'template_table_suivi_recos';
    caseName = 'Case 43';
  } else if (msg.includes('Design')) {
    routeKey = 'design';
    caseName = 'Case 2';
  } else if (msg.includes('n8n_doc')) {
    routeKey = 'n8n_doc';
    caseName = 'Case 3';
  } else if (msg.includes('Htlm_processor')) {
    routeKey = 'htlm_processor';
    caseName = 'Case 4';
  } else if (msg.includes('Algorithme')) {
    routeKey = 'algorithme';
    caseName = 'Case 6';
  } else if (msg.includes('Visualisation')) {
    routeKey = 'visualisation';
    caseName = 'Case 7';
  } else if (msg.includes('Document')) {
    routeKey = 'document';
    caseName = 'Case 9';
  } else if (msg.includes('Database')) {
    routeKey = 'database_endpoint';
    caseName = 'Case 10';
  } else if (!msg.includes('Command') && !msg.includes('command') && !msg.includes('/')) {
    routeKey = 'notification';
    caseName = 'Case 8';
  }

  return {
    endpoint: resolveEndpointFromRouteKey(routeKey),
    caseName,
    routeKey,
  };
}

function resolveEndpointFromRouteKey(routeKey: string): string {
  const base = getN8nBaseWebhookUrl();
  switch (routeKey) {
    case 'design':
      return `${base}/integration_windows`;
    case 'n8n_doc':
      return `${base}/n8n_doc`;
    case 'htlm_processor':
      return `${base}/htlm_processor`;
    case 'database_endpoint':
      return `${base}/integration_database`;
    case 'cia_cours':
      return `${base}/cia_cours_gemini`;
    case 'cia_qcm':
      return `${base}/qcm_cia_gemini`;
    case 'cia_synthese':
      return `${base}/synthese_cia_gemini`;
    case 'algorithme':
      return `${base}/algorithme`;
    case 'visualisation':
      return `${base}/visualisation`;
    case 'notification':
      return SENTINEL_NOTIFICATION;
    case 'document':
      return `${base}/integration_document`;
    case 'implementation_modelisation':
      return `${base}/implementation_modelisation`;
    case 'implementation_programme_controle':
      return `${base}/implementation_programme_controle`;
    case 'implementation_cartographie':
      return `${base}/implementation_cartographie`;
    case 'programme_controle_comptes':
      return `${base}/programme_controle_comptes`;
    case 'revue_manager':
      return `${base}/revue_manager`;
    case 'lead_balance':
      return SENTINEL_LEAD_BALANCE;
    case 'regles_comptables':
      return `${base}/regles_comptables`;
    case 'recos_revision':
      return `${base}/recos_revision`;
    case 'etat_fin':
      return SENTINEL_ETAT_FIN;
    case 'editeur':
      return SENTINEL_EDITEUR;
    case 'leadsheet':
      return `${base}/leadsheet`;
    case 'revue_analytique':
      return `${base}/revue_analytique`;
    case 'plan_audit':
      return `${base}/plan_audit`;
    case 'programme_travail':
      return getDefaultTemplateEndpoint();
    case 'data_analyst_aleatoire_simple':
      return SENTINEL_DATA_ANALYST;
    case 'recos_controle_interne':
      return `${base}/recos_contrôle_interne_comptable`;
    case 'recos_revision_comptes':
      return `${base}/recos_revision_compte`;
    case 'rapport_synthese_cac':
      return `${base}/rapport_synthese_cac`;
    case 'methodo_audit':
      return `${base}/methodo_audit`;
    case 'guide_des_commandes':
      return `${base}/guide_des_commandes`;
    case 'guide_intelligent':
      return `${base}/guide_intelligent`;
    case 'guide_menu_contextuel':
      return `${base}/guide_menu_contextuel`;
    case 'guide_produit':
      return `${base}/guide_produit`;
    case 'methodo_revision':
      return `${base}/methodo_revision`;
    case 'heatmap_risque':
      return `${base}/heatmap_risque`;
    case 'template_table_unicolonne':
    case 'template_table_simple':
    case 'template_table_etape_de_mission':
    case 'template_table_feuille_couverture_test_audit':
    case 'template_table_frap':
    case 'template_table_syntheses_frap':
    case 'template_table_rapport_provisoire':
    case 'template_table_rapport_final':
    case 'template_table_suivi_recos':
      return SENTINEL_TEMPLATE_TABLE;
    default:
      return getDefaultTemplateEndpoint();
  }
}

function cleanCell(value: unknown): string {
  if (value === null || value === undefined) return '-';
  const text = String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  return text || '-';
}

function convertHeaderTableToMarkdown(data: Record<string, unknown>, tableIndex: number): string {
  const entries = Object.entries(data);
  if (tableIndex === 0) {
    const lines = ['| Rubrique | Description |', '| --- | --- |'];
    for (const [k, v] of entries) {
      const label = k.charAt(0).toUpperCase() + k.slice(1);
      lines.push(`| **${cleanCell(label)}** | ${cleanCell(v)} |`);
    }
    return `${lines.join('\n')}\n\n`;
  }

  if (entries.length === 1) {
    const [k, v] = entries[0];
    const headerText = k.charAt(0).toUpperCase() + k.slice(1);
    const valText = String(v ?? '')
      .replace(/\\n/g, '\n')
      .replace(/\n/g, ' <br/> ')
      .replace(/\|/g, '\\|')
      .trim();
    return `| **${headerText}** |\n| --- |\n| ${valText || '-'} |\n\n`;
  }

  const lines = ['| Rubrique | Description |', '| --- | --- |'];
  for (const [k, v] of entries) {
    const label = k.charAt(0).toUpperCase() + k.slice(1);
    lines.push(`| **${cleanCell(label)}** | ${cleanCell(v)} |`);
  }
  return `${lines.join('\n')}\n\n`;
}

function convertArrayTableToMarkdown(title: string, rows: Record<string, unknown>[]): string {
  if (!Array.isArray(rows) || rows.length === 0) {
    return title ? `### ${title}\n\n*Aucune donnée disponible*\n\n` : '';
  }
  const columns = Object.keys(rows[0]);
  const headers = columns.map((c) => c.charAt(0).toUpperCase() + c.slice(1).replace(/_/g, ' '));
  const lines: string[] = [];
  if (title) {
    lines.push(`### ${title}\n`);
  }
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${columns.map(() => '---').join(' | ')} |`);
  for (const row of rows) {
    lines.push(`| ${columns.map((col) => cleanCell(row[col])).join(' | ')} |`);
  }
  return `${lines.join('\n')}\n\n`;
}

function convertStructuredDataToMarkdown(data: Record<string, unknown>): string {
  if ('Tableau entete' in data && 'Tableau processus' in data) {
    let md = '';
    const entete = data['Tableau entete'];
    if (entete && typeof entete === 'object' && !Array.isArray(entete)) {
      md += convertHeaderTableToMarkdown(entete as Record<string, unknown>, 0);
    }
    const processus = data['Tableau processus'];
    if (Array.isArray(processus)) {
      md += convertArrayTableToMarkdown('', processus as Record<string, unknown>[]);
    }
    return md;
  }

  const mainKey =
    Object.keys(data).find((key) => {
      const low = key.toLowerCase();
      return low.includes('etape') || low.includes('mission') || low.includes('programme') || low.includes('recos') || low.includes('tableau');
    }) || Object.keys(data)[0];

  const mainVal = mainKey ? data[mainKey] : null;
  if (!Array.isArray(mainVal)) {
    return `\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
  }

  let md = '';
  const items = mainVal as Record<string, unknown>[];

  if (items.length === 1 && typeof items[0] === 'object' && items[0] !== null) {
    const firstEl = items[0];
    const tableKeys = Object.keys(firstEl).filter((k) => /^table\s+\d+$/i.test(k));
    if (tableKeys.length > 0) {
      tableKeys.sort((a, b) => Number(a.match(/\d+/)?.[0] || 0) - Number(b.match(/\d+/)?.[0] || 0));
      tableKeys.forEach((tk, idx) => {
        const val = firstEl[tk];
        if (Array.isArray(val)) {
          md += convertArrayTableToMarkdown('', val as Record<string, unknown>[]);
        } else if (val && typeof val === 'object') {
          md += convertHeaderTableToMarkdown(val as Record<string, unknown>, idx);
        }
      });
      return md.trim();
    }
  }

  items.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') return;
    const key = Object.keys(entry)[0];
    if (!key) return;
    const val = entry[key];
    if (Array.isArray(val)) {
      md += convertArrayTableToMarkdown('', val as Record<string, unknown>[]);
    } else if (val && typeof val === 'object') {
      md += convertHeaderTableToMarkdown(val as Record<string, unknown>, idx);
    }
  });

  return md.trim();
}

function buildTemplateTableMarkdown(routeKey: string): string {
  const templates: Record<string, Record<string, unknown>> = {
    template_table_unicolonne: {
      'Etape mission - Flowise': [{ 'table 1': [{ Table_unicolonne: '' }] }],
    },
    template_table_simple: {
      'Etape mission - audit': [
        {
          'table 1': Array.from({ length: 10 }, (_, i) => ({
            No: i + 1,
            'Colonne A': '',
            'Colonne B': '',
            'Colonne C': '',
            'Colonne D': '',
            'Colonne E': '',
          })),
        },
      ],
    },
    template_table_etape_de_mission: {
      'Etape mission - preparation': [
        {
          'table 1': {
            'Etape de mission': '',
            Norme: ' ',
            Méthode: '',
            Reference: 'Etape-001',
          },
        },
        {
          'table 2': Array.from({ length: 10 }, (_, i) => ({
            No: i + 1,
            'Colonne A': '',
            'Colonne B': '',
            'Colonne C': '',
            'Colonne D': '',
            'Colonne E': '',
          })),
        },
      ],
    },
    template_table_feuille_couverture_test_audit: {
      'Etape mission - Feuille couverture': [
        {
          'table 1': {
            'Etape de mission': 'Feuille couverture',
            Norme: ' ',
            Méthode: '',
            Reference: 'Feuille couverture-001',
          },
        },
        { 'table 2': { OBJECTIFS: '' } },
        {
          'table 3': Array.from({ length: 10 }, (_, i) => ({
            No: i + 1,
            Domaines: '',
            Transaction: '',
            'Solde Théorique': '',
            'Solde Physique': '',
            Ecart: '',
            Assertion: '',
            CTR1: '',
            'CTR 2': '',
            'CTR 3': '',
            Description: '',
            Conclusion: '',
          })),
        },
      ],
    },
    template_table_frap: {
      'Etape mission - Frap': [
        {
          'table 1': {
            'Etape de mission': 'Frap',
            Norme: '14.3 Évaluation des constats',
            Méthode: "Méthode des constats d'audit par les risques critiques",
            Reference: 'Frap-001',
          },
        },
        { 'table 2': { Intitule: '' } },
        { 'table 3': { Observation: '' } },
        { 'table 4': { Constat: '' } },
        { 'table 5': { Risque: '' } },
        { 'table 6': { Recommendation: '' } },
      ],
    },
    template_table_syntheses_frap: {
      'Etape mission - Synthèse': [
        {
          'table 1': {
            'Etape de mission': 'Synthèse',
            Norme: '',
            Méthode: '',
            Reference: 'Synthèse-001',
          },
        },
        {
          'table 2': Array.from({ length: 10 }, (_, i) => ({
            no: i + 1,
            Intitule: '',
            Observation: '',
            Constat: '',
            Risque: '',
            Recommandation: '',
          })),
        },
      ],
    },
    template_table_rapport_provisoire: {
      'Etape mission - Rapport provisoire': [
        {
          'table 1': {
            'Etape de mission': 'Rapport provisoire',
            Norme: ' ',
            Méthode: '',
            Reference: 'Rapport provisoire-001',
          },
        },
        {
          'table 2': Array.from({ length: 10 }, (_, i) => ({
            no: i + 1,
            Intitule: '',
            Observation: '',
            Constat: '',
            Risque: '',
            Recommandation: '',
            'Commentaire audite': '',
            'Commentaire auditeur': '',
          })),
        },
      ],
    },
    template_table_rapport_final: {
      'Etape mission - Rapport final': [
        {
          'table 1': {
            'Etape de mission': 'Rapport final',
            Norme: ' ',
            Méthode: '',
            Reference: 'Rapport final-001',
          },
        },
        {
          'table 2': Array.from({ length: 10 }, (_, i) => ({
            no: i + 1,
            Intitule: '',
            Observation: '',
            Constat: '',
            Risque: '',
            Recommandation: '',
            'Commentaire audite': '',
            'Commentaire auditeur': '',
            'Plan action': '',
            Responsable: '',
            Delai: '',
          })),
        },
      ],
    },
    template_table_suivi_recos: {
      'Etape mission - Suivis des recos': [
        {
          'table 1': {
            'Etape de mission': 'Suivis des recos',
            Norme: ' ',
            Méthode: '',
            Reference: 'Suivis des recos-001',
          },
        },
        {
          'table 2': Array.from({ length: 10 }, (_, i) => ({
            no: i + 1,
            Intitule: '',
            Observation: '',
            Constat: '',
            Risque: '',
            Recommandation: '',
            'Commentaire audite': '',
            'Commentaire auditeur': '',
            'Plan action': '',
            Responsable: '',
            Delai: '',
            'Evaluation Risque': '',
          })),
        },
      ],
    },
  };

  const template = templates[routeKey];
  if (!template) return `**Erreur**: Template non trouvé pour ${routeKey}`;
  return convertStructuredDataToMarkdown(template);
}

export function normalizeN8nResponse(rawResult: unknown, endpoint: string): N8nExecutionResult {
  if (!rawResult) {
    return {
      content: `⚠️ Le workflow n8n (\`${endpoint}\`) a renvoyé une réponse vide.`,
      metadata: { format: 'empty', endpoint },
    };
  }

  let result: unknown = rawResult;

  if (result && typeof result === 'object' && !Array.isArray(result) && 'response' in result) {
    const resp = (result as { response?: { body?: Array<{ data?: unknown }> } }).response;
    if (resp && Array.isArray(resp.body) && resp.body.length > 0 && resp.body[0]?.data) {
      result = [{ data: resp.body[0].data }];
    }
  }

  if (Array.isArray(result) && result.length > 0) {
    const firstItem = result[0] as Record<string, unknown>;
    if (firstItem && typeof firstItem === 'object') {
      if (typeof firstItem.markdown === 'string') {
        return {
          content: firstItem.markdown,
          metadata: { format: 'markdown_response', endpoint, totalItems: result.length },
        };
      }
      if (typeof firstItem.output === 'string') {
        const out = firstItem.output.trim();
        const totalItems = result.length;
        if (out.includes('```json') || out.startsWith('`json')) {
          try {
            let cleaned = out.startsWith('`json') ? out.slice(5) : out;
            cleaned = cleaned
              .replace(/^```json\s*/gm, '')
              .replace(/```\s*$/gm, '')
              .replace(/^`+/, '')
              .replace(/`+$/, '')
              .trim();
            const parsed = JSON.parse(cleaned) as Record<string, unknown>;
            result = [{ data: parsed }];
          } catch {
            return {
              content: out,
              metadata: { format: 'array_output', endpoint, totalItems },
            };
          }
        } else {
          return {
            content: out,
            metadata: { format: 'array_output', endpoint, totalItems },
          };
        }
      }
    }
  }

  if (Array.isArray(result) && result.length > 0) {
    const firstItem = result[0] as Record<string, unknown>;
    if (firstItem && typeof firstItem === 'object' && 'data' in firstItem && firstItem.data && typeof firstItem.data === 'object') {
      const md = convertStructuredDataToMarkdown(firstItem.data as Record<string, unknown>);
      return {
        content: md,
        metadata: { format: 'programme_travail_data_array', endpoint, totalItems: result.length },
      };
    }
  }

  if (result && typeof result === 'object' && !Array.isArray(result)) {
    const obj = result as Record<string, unknown>;
    if (typeof obj.markdown === 'string') {
      return {
        content: obj.markdown,
        metadata: { format: 'markdown_response', endpoint },
      };
    }
    if (Array.isArray(obj.tables)) {
      const md = (obj.tables as Array<{ markdown?: string }>)
        .map((t) => t?.markdown || '')
        .filter((s) => s.trim().length > 0)
        .join('\n\n---\n\n');
      return {
        content: md || '⚠️ Aucune table reçue.',
        metadata: { format: 'tables_array', endpoint, tablesCount: obj.tables.length },
      };
    }
    if (typeof obj.output === 'string') {
      return {
        content: obj.output,
        metadata: { format: 'direct_output', endpoint },
      };
    }
    if (obj.data && typeof obj.data === 'object') {
      return {
        content: convertStructuredDataToMarkdown(obj.data as Record<string, unknown>),
        metadata: { format: 'structured_data', endpoint },
      };
    }
  }

  return {
    content: typeof result === 'string' ? result : `\`\`\`json\n${JSON.stringify(result, null, 2)}\n\`\`\``,
    metadata: { format: 'fallback', endpoint },
  };
}

export async function executeN8nWorkflow(userMessage: string): Promise<N8nExecutionResult> {
  const routing = getN8nEndpointWithInfo(userMessage);
  const { endpoint, caseName, routeKey } = routing;

  if (endpoint === SENTINEL_NOTIFICATION) {
    return {
      content: '| Notification |\n| --- |\n| Merci d’exécuter les commandes prévues dans le « Bouton démarrer » ou le Guide utilisateur. Le cas échéant, se référer à l’éditeur de la suite E-audit. |',
      metadata: { format: 'local_notification', caseName, routeKey },
    };
  }

  if (endpoint === SENTINEL_TEMPLATE_TABLE) {
    return {
      content: buildTemplateTableMarkdown(routeKey),
      metadata: { format: 'local_template', caseName, routeKey },
    };
  }

  if (endpoint === SENTINEL_LEAD_BALANCE) {
    return {
      content: '| Lead_balance |\n| --- |\n| 📂 Sélectionnez votre fichier Excel... |',
      metadata: { format: 'local_lead_balance', caseName, routeKey },
    };
  }

  if (endpoint === SENTINEL_ETAT_FIN) {
    return {
      content: '| Etat_fin |\n| --- |\n| 📂 Sélectionnez votre fichier Balance Excel... |',
      metadata: { format: 'local_etat_fin', caseName, routeKey },
    };
  }

  if (endpoint === SENTINEL_EDITEUR) {
    return {
      content: '| Editeur |\n| --- |\n| editeur |',
      metadata: { format: 'local_editeur', caseName, routeKey },
    };
  }

  if (endpoint === SENTINEL_DATA_ANALYST) {
    return {
      content: '| E-Data Analyst |\n| --- |\n| Module d’échantillonnage audit prêt. Sélectionnez une méthode depuis le menu **Démarrer → E-Data analyst** pour lancer votre analyse. |',
      metadata: { format: 'local_data_analyst', caseName, routeKey },
    };
  }

  const controller = new AbortController();
  const timeoutMs = 5 * 60 * 1000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ question: userMessage }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return {
        content: `🌐 **Erreur de connexion n8n**\n\nEndpoint ciblé : \`${endpoint}\`\n\n**Détail :** \`HTTP ${response.status} ${response.statusText}${errorText ? ` - ${errorText.slice(0, 300)}` : ''}\`\n\n*Astuce : vérifiez que le webhook n8n est actif et accessible depuis ce serveur, ou utilisez le menu **Démarrer** pour envoyer une commande structurée.*`,
        metadata: { format: 'error', endpoint, status: response.status, caseName, routeKey },
      };
    }

    const text = await response.text();
    if (!text.trim()) {
      return {
        content: `⚠️ Le workflow n8n (\`${endpoint}\`) a renvoyé une réponse vide.`,
        metadata: { format: 'empty', endpoint, caseName, routeKey },
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
    const normalized = normalizeN8nResponse(parsed, endpoint);
    return {
      content: normalized.content,
      metadata: { ...normalized.metadata, caseName, routeKey },
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const detail = err instanceof Error ? err.message : String(err);
    return {
      content: `🌐 **Erreur de connexion n8n**\n\nEndpoint ciblé : \`${endpoint}\`\n\n**Détail :** \`${detail}\`\n\n*Astuce : vérifiez que le webhook n8n est actif et accessible depuis ce serveur, ou utilisez le menu **Démarrer** pour envoyer une commande structurée.*`,
      metadata: { format: 'error', endpoint, error: detail, caseName, routeKey },
    };
  }
}
