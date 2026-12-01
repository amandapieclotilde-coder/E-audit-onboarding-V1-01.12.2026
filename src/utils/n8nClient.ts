import { ONBOARDING_SCENARIO, ScenarioQuestion } from '../data/onboardingScenario';
import {
  AnswersMap,
  GeneratedCommand,
  QuestionAnswer,
  formatAnswerDisplay,
} from './commandGenerator';

export type N8nWebhookMode = 'prod' | 'test';

export interface N8nConfig {
  baseUrl: string;
  webhookSlug: string;
  customWebhookUrl: string;
  mode: N8nWebhookMode;
  enabled: boolean;
  spreadsheetId: string;
  sheetTabName: string;
  driveFolderId: string;
  clientName: string;
  clientEmail: string;
}

export type N8nActionType = 'start' | 'step' | 'complete';

export interface N8nSyncEvent {
  id: string;
  action: N8nActionType;
  label: string;
  status: 'pending' | 'success' | 'error';
  timestamp: string;
  httpStatus?: number;
  message: string;
  contextualInsight?: string;
  driveLink?: string;
}

export interface N8nResponsePayload {
  ok?: boolean;
  action?: N8nActionType;
  session_id?: string;
  spreadsheet_id?: string;
  sheet_tab?: string;
  row_number?: number;
  target_row?: number;
  row_created?: boolean;
  updated_cells?: number;
  updated_range?: string;
  saved_column?: string;
  next_question_id?: string;
  contextual_insight?: string;
  intermediate_command_preview?: string;
  drive_file_id?: string;
  drive_file_name?: string;
  drive_web_link?: string;
  llm_modeled?: boolean;
  llm_model?: string;
  llm_resume_intro?: string;
  llm_directives?: string;
  llm_command_chain?: GeneratedCommand[];
  message?: string;
}

const N8N_CONFIG_KEY = 'e_audit_n8n_config_v1';

export const DEFAULT_GOOGLE_SHEET_ID =
  '1zARvQiB3S-SSwn88FAAxJFrcxM4tGahhS45bImbrHxI';
export const DEFAULT_GOOGLE_SHEET_GID = '1176184393';
export const DEFAULT_GOOGLE_SHEET_TAB = 'scenario_n8n';

export const DEFAULT_N8N_CONFIG: N8nConfig = {
  baseUrl: 'https://2dl3ntnj.rpcld.co',
  webhookSlug: 'e-audit-onboarding',
  customWebhookUrl: '',
  mode: 'prod',
  enabled: true,
  spreadsheetId: DEFAULT_GOOGLE_SHEET_ID,
  sheetTabName: DEFAULT_GOOGLE_SHEET_TAB,
  driveFolderId: '',
  clientName: '',
  clientEmail: '',
};

export function loadN8nConfig(): N8nConfig {
  try {
    const raw = localStorage.getItem(N8N_CONFIG_KEY);
    if (!raw) return DEFAULT_N8N_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_N8N_CONFIG,
      ...parsed,
      customWebhookUrl: parsed.customWebhookUrl || '',
      spreadsheetId: parsed.spreadsheetId || DEFAULT_GOOGLE_SHEET_ID,
      sheetTabName: parsed.sheetTabName || DEFAULT_GOOGLE_SHEET_TAB,
    };
  } catch {
    return DEFAULT_N8N_CONFIG;
  }
}

export function saveN8nConfig(config: N8nConfig): void {
  try {
    localStorage.setItem(N8N_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

export function buildWebhookUrl(config: N8nConfig): string {
  if (config.customWebhookUrl?.trim()) {
    return config.customWebhookUrl.trim();
  }
  const cleanBase = config.baseUrl.trim().replace(/\/+$/, '');
  const prefix = config.mode === 'test' ? 'webhook-test' : 'webhook';
  const cleanSlug = config.webhookSlug.trim().replace(/^\/+/, '');
  return `${cleanBase}/${prefix}/${cleanSlug}`;
}

export function generateSessionId(): string {
  const rnd = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `EA-${Date.now().toString(36).toUpperCase()}-${rnd}`;
}

/**
 * Builds the live JSON state of the onboarding scenario with each question's
 * current answer injected (Scene 14 requirement: "retrouver la dernière question sans réponse").
 */
export function buildScenarioStateJson(answers: AnswersMap) {
  return {
    version: ONBOARDING_SCENARIO.version,
    scenario_id: ONBOARDING_SCENARIO.id,
    questions: ONBOARDING_SCENARIO.questions.map((q, index) => {
      const ans = answers[q.id];
      const display = formatAnswerDisplay(ans);
      return {
        scene: index + 1,
        id: q.id,
        phase: q.phase,
        memoire_cle: q.memoire_cle ?? null,
        reponse: display,
        reponse_ids: ans?.selectedIds ?? [],
        autre_texte: ans?.otherText ?? '',
        ignoree: Boolean(ans?.skipped),
        est_repondue: Boolean(display || ans?.skipped),
      };
    }),
  };
}

export async function sendStartToN8n(
  config: N8nConfig,
  sessionId: string,
  initialAnswers: AnswersMap,
): Promise<{ ok: boolean; status?: number; data?: N8nResponsePayload; error?: string }> {
  const url = buildWebhookUrl(config);
  const payload = {
    action: 'start' as const,
    session_id: sessionId,
    timestamp: new Date().toISOString(),
    spreadsheet_id: config.spreadsheetId.trim() || DEFAULT_GOOGLE_SHEET_ID,
    sheet_tab: config.sheetTabName.trim() || DEFAULT_GOOGLE_SHEET_TAB,
    drive_folder_id: config.driveFolderId.trim() || undefined,
    client: {
      nom: config.clientName.trim() || 'Visiteur E-Audit',
      email: config.clientEmail.trim() || '',
    },
    scenario_id: ONBOARDING_SCENARIO.id,
    scenario_state_json: buildScenarioStateJson(initialAnswers),
  };

  return postWebhook(url, payload);
}

export async function sendStepToN8n(
  config: N8nConfig,
  sessionId: string,
  question: ScenarioQuestion,
  questionIndex: number,
  answer: QuestionAnswer,
  allAnswers: AnswersMap,
): Promise<{ ok: boolean; status?: number; data?: N8nResponsePayload; error?: string }> {
  const url = buildWebhookUrl(config);
  const payload = {
    action: 'step' as const,
    session_id: sessionId,
    timestamp: new Date().toISOString(),
    spreadsheet_id: config.spreadsheetId.trim() || DEFAULT_GOOGLE_SHEET_ID,
    sheet_tab: config.sheetTabName.trim() || DEFAULT_GOOGLE_SHEET_TAB,
    client: {
      nom: config.clientName.trim() || 'Visiteur E-Audit',
      email: config.clientEmail.trim() || '',
    },
    scene_number: questionIndex + 1,
    question_id: question.id,
    question_texte: question.texte,
    phase: question.phase,
    memoire_cle: question.memoire_cle ?? null,
    answer_display: answer.skipped ? '[Ignoré]' : formatAnswerDisplay(answer),
    answer_raw: answer,
    answers_map: allAnswers,
    scenario_state_json: buildScenarioStateJson(allAnswers),
  };

  return postWebhook(url, payload);
}

export async function sendCompleteToN8n(
  config: N8nConfig,
  sessionId: string,
  allAnswers: AnswersMap,
  commandSteps: GeneratedCommand[],
): Promise<{ ok: boolean; status?: number; data?: N8nResponsePayload; error?: string }> {
  const url = buildWebhookUrl(config);
  const payload = {
    action: 'complete' as const,
    session_id: sessionId,
    timestamp: new Date().toISOString(),
    spreadsheet_id: config.spreadsheetId.trim() || DEFAULT_GOOGLE_SHEET_ID,
    sheet_tab: config.sheetTabName.trim() || DEFAULT_GOOGLE_SHEET_TAB,
    drive_folder_id: config.driveFolderId.trim() || undefined,
    client: {
      nom: config.clientName.trim() || 'Visiteur E-Audit',
      email: config.clientEmail.trim() || '',
    },
    answers_map: allAnswers,
    scenario_state_json: buildScenarioStateJson(allAnswers),
    command_chain: commandSteps,
    commands_text: commandSteps.map((s) => s.commandText).join('\n\n'),
  };

  return postWebhook(url, payload);
}

async function postWebhook(
  url: string,
  payload: unknown,
): Promise<{ ok: boolean; status?: number; data?: N8nResponsePayload; error?: string }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 16000);

    const res = await fetch('/api/n8n/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        targetUrl: url,
        payload,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    let data: N8nResponsePayload & { hint?: string; upstreamStatus?: number } = {};
    const text = await res.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    const effectiveStatus = data.upstreamStatus ?? res.status;

    if (!res.ok) {
      let friendlyError = data.message || `HTTP ${effectiveStatus}`;
      if (effectiveStatus === 404 && /not registered/i.test(friendlyError)) {
        friendlyError = `HTTP 404 : Webhook non activé sur n8n (activez le workflow dans n8n ou vérifiez l’URL)`;
      }
      return {
        ok: false,
        status: effectiveStatus,
        data,
        error: friendlyError,
      };
    }

    return { ok: true, status: effectiveStatus, data };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Délai dépassé (16s)'
          : err.message
        : 'Erreur réseau';
    return { ok: false, error: msg };
  }
}

export interface GeminiModelingResult {
  ok: boolean;
  model?: string;
  resume_intro?: string;
  directives_audit?: string;
  commands?: GeneratedCommand[];
  error?: string;
}

export async function requestGeminiCommandModeling(
  integralJson: Record<string, unknown>,
): Promise<GeminiModelingResult> {
  try {
    const res = await fetch('/api/gemini/model-commands', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ integralJson }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      model?: string;
      resume_intro?: string;
      directives_audit?: string;
      commands?: GeneratedCommand[];
      message?: string;
    };
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.message || `HTTP ${res.status}`,
      };
    }
    return {
      ok: true,
      model: data.model || 'gemini-3.1-flash-lite',
      resume_intro: data.resume_intro || '',
      directives_audit: data.directives_audit || '',
      commands: Array.isArray(data.commands) ? data.commands : [],
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur Gemini API',
    };
  }
}
