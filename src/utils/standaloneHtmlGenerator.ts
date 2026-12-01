import {
  DEFAULT_GOOGLE_SHEET_ID,
  DEFAULT_GOOGLE_SHEET_TAB,
  N8nConfig,
  buildWebhookUrl,
} from './n8nClient';

/**
 * Generates the standalone single-file HTML version of E-Audit Onboarding
 * embedding the full n8n API webhook scripts (start, step, complete)
 * targeting https://2dl3ntnj.rpcld.co/ and implementing the JSON scenario rules.
 */
export function buildStandaloneHtmlWithN8n(config: N8nConfig): string {
  const webhookUrl = buildWebhookUrl(config);
  const spreadsheetId = config.spreadsheetId || DEFAULT_GOOGLE_SHEET_ID;
  const sheetTabName = config.sheetTabName || DEFAULT_GOOGLE_SHEET_TAB;
  const driveFolderId = config.driveFolderId || '';

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>E-Audit – Onboarding (n8n)</title>
<style>
:root{--bg:#fafafa;--fg:#1a1a1a;--mut:#6b6b6b;--card:#fff;--bub:#f0f0f0;--usr:#f7d3db;--ac:#7B1E3A;--pk:#ff8fa8;--bd:#e4e4e4;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#161616;--fg:#f0f0f0;--mut:#a0a0a0;--card:#202020;--bub:#2a2a2a;--usr:#5a2030;--bd:#383838}}
:root[data-theme="dark"]{--bg:#161616;--fg:#f0f0f0;--mut:#a0a0a0;--card:#202020;--bub:#2a2a2a;--usr:#5a2030;--bd:#383838}
html,body{height:100%;margin:0}
body{background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column}
header{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid var(--bd)}
.logo{font-weight:700;display:flex;align-items:center;gap:8px}
.logo i{width:22px;height:22px;border:3px solid var(--fg);border-radius:50%;position:relative}
.logo i:after{content:"";position:absolute;top:-6px;right:-6px;width:8px;height:8px;border-radius:50%;background:var(--pk)}
#dots{display:flex;gap:6px}#dots b{width:8px;height:8px;border-radius:8px;background:var(--bd)}#dots b.d{background:var(--pk)}#dots b.c{width:26px;background:var(--pk)}
main{flex:1;overflow:auto;padding:10px 16px}
#app{max-width:640px;margin:0 auto}
.row{display:flex;gap:10px;margin:10px 0;align-items:flex-start}
.row.u{justify-content:flex-end}
.av{width:24px;height:24px;border:3px solid var(--fg);border-radius:50%;flex:none;margin-top:4px}
.bub{background:var(--bub);padding:9px 14px;border-radius:16px;max-width:85%}
.bub.note{font-size:13px;border:1px solid var(--bd);background:var(--card);color:var(--mut)}
.u .bub{background:var(--usr)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px 34px}
.chip{border:1px solid var(--bd);background:var(--card);color:var(--fg);border-radius:20px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;gap:8px;align-items:center}
.chip.on{border:2px solid var(--fg);padding:6px 13px}
.chip .bx{width:14px;height:14px;border:1px solid var(--mut);border-radius:3px;display:inline-block;font-size:11px;line-height:14px;text-align:center;color:#fff}
.chip.on .bx{background:var(--ac);border-color:var(--ac)}
input.chip,input.fld{min-width:240px;outline:none;border-color:var(--pk)}
.fld{border:1px solid var(--bd);background:var(--card);color:var(--fg);border-radius:10px;padding:8px 12px;font:inherit;font-size:14px;width:100%;box-sizing:border-box}
.hero{text-align:center;padding:24px 0}
.hero h1{font-size:22px;font-weight:600;margin:14px 0 22px}
.vp{text-align:left;max-width:460px;margin:0 auto 14px}.vp b{display:block}.vp span{color:var(--mut);font-size:14px}
.idbox{max-width:460px;margin:18px auto;display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:left}
@media(max-width:520px){.idbox{grid-template-columns:1fr}}
.pill{background:var(--pk);color:#1a1a1a;border:0;border-radius:24px;padding:10px 26px;font:inherit;font-weight:600;cursor:pointer}
.pill[disabled]{opacity:.45;cursor:default}
footer{display:flex;justify-content:space-between;align-items:center;padding:12px 24px;gap:12px;border-top:1px solid var(--bd)}
.lk{background:none;border:0;color:var(--mut);font:inherit;cursor:pointer;padding:8px}
.flow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 12px 34px;font-size:13px}
.flow span{background:var(--ac);color:#fff;border-radius:6px;padding:3px 9px}
.cmd{margin:8px 0 12px 34px;border:1px solid var(--bd);border-radius:12px;background:var(--card);overflow:hidden}
.cmd h4{margin:0;padding:8px 12px;font-size:13px;display:flex;justify-content:space-between;align-items:center;background:var(--bub)}
.cmd pre{margin:0;padding:10px 12px;font:12.5px/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-x:auto}
.cmd button{border:0;background:var(--ac);color:#fff;border-radius:6px;padding:3px 10px;cursor:pointer;font-size:12px}
.syncbar{font-size:12px;color:var(--mut);margin-left:34px;margin-bottom:8px}
small{color:var(--mut)}
</style></head><body>
<header><div class="logo"><i></i>E-audit</div><div id="dots"></div><small id="n8n-status">Prêt</small></header>
<main><div id="app"></div></main>
<footer id="bar"></footer>
<script>
// === CONFIGURATION API N8N ===
const N8N_WEBHOOK_URL = ${JSON.stringify(webhookUrl)};
const N8N_SPREADSHEET_ID = ${JSON.stringify(spreadsheetId)};
const N8N_SHEET_TAB = ${JSON.stringify(sheetTabName)};
const N8N_DRIVE_FOLDER_ID = ${JSON.stringify(driveFolderId)};
const MEMORY_KEY = "e_audit_onboarding_memory_v1";

const PH = ["Profil", "Besoins", "Documents", "Commandes"];
const TK = ["Cartographie des risques", "Programme de travail", "Feuille de couverture", "FRAP", "Matrice de surveillance permanente"];
const Q = [
  {id:"fonction", p:0, t:"Parlez-moi de vous pour que je vous aide dès le premier jour. Quelle est votre fonction ?", type:"one", o:["Directeur de l’audit interne","Responsable audit / contrôle","Auditeur senior","Auditeur junior","Réviseur / CAC"], other:1, mem:"kyc.fonction"},
  {id:"secteur", p:0, t:"Dans quel secteur travaillez-vous ?", type:"one", o:["Banque","Assurance","Industrie","Services","Secteur public"], other:1, mem:"kyc.secteur"},
  {id:"pain_points", p:1, t:"Qu’aimeriez-vous retirer de votre assiette ?", type:"multi", o:["Mes juniors ne détectent pas d’anomalies","Mes feuilles de test sont incomplètes","Je perds du temps en revue","Mon manuel de procédures est obsolète","Je ne sais pas par où commencer"], other:1, mem:"pain_points"},
  {id:"etapes", p:1, t:"Quelles étapes de mission voulez-vous automatiser ?", type:"multi", o:TK},
  {id:"processus", p:1, t:"Sur quel processus ?", type:"text", ph:"Ex. : inventaire de caisse", mem:"processus_courant"},
  {id:"documents", p:2, t:"De quels documents disposez-vous ?", type:"multi", o:["Manuel de procédures","Fiches de poste","Cartographie des risques","Balance / grand livre","Aucun pour l’instant"], other:1, exclusif:"Aucun pour l’instant"},
  {id:"demo", p:3, t:"Souhaitez-vous vous entraîner avec des données fictives ?", type:"one", o:["Oui, mode Démo","Non, mode normal"]}
];

const CMD = {
  "Cartographie des risques": (p) => \`[Command] = /Cartographie des risques\\n[Processus] = \${p}\\n[Nb de lignes] = 30\`,
  "Programme de travail": (p, s) => \`[Command] = Programme de travail\\n[Processus] = \${p}\\n\${s ? \`[Source] = \${s}\\n\` : ""}[Nb de lignes] = 25\`,
  "Feuille de couverture": (p) => \`[Command] = Couverture\\n[Processus] = \${p}\\n[CTR X] = 5\\n[Nb de lignes] = 15\`,
  "FRAP": (p) => \`[Command] = /Frap\\n[Processus] = \${p}\\n[Assertion] = validité, formalisation\`,
  "Matrice de surveillance permanente": (p) => \`[Command] = Etape de mission\\n[Processus] = \${p}\\n[Etape de mission] = Matrice de surveillance permanente\\n[Nb de lignes] = 25\`
};

let i = -1, A = [], cur = {s: [], t: "", o: false}, CS = [];
let sessionId = "", clientNom = "", clientEmail = "", insights = {}, driveResult = null, startPromise = null;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const bot = t => \`<div class="row"><div class="av"></div><div class="bub">\${esc(t)}</div></div>\`;
const note = t => \`<div class="row"><div class="av"></div><div class="bub note">\${esc(t)}</div></div>\`;
const usr = t => \`<div class="row u"><div class="bub">\${esc(t)}</div></div>\`;

function loadMemory() {
  try { return JSON.parse(localStorage.getItem(MEMORY_KEY) || "{}"); } catch { return {}; }
}
function saveMemory(key, val) {
  if (!key || !val) return;
  try {
    const m = loadMemory();
    m[key] = { selectedIds: [], selectedLabels: [val], otherText: "" };
    localStorage.setItem(MEMORY_KEY, JSON.stringify(m));
  } catch {}
}

function buildScenarioStateJson() {
  return {
    version: "1.0",
    scenario_id: "e-audit-onboarding-scenario-1",
    questions: Q.map((q, idx) => {
      const rep = A[idx] || "";
      return {
        scene: idx + 1,
        id: q.id,
        memoire_cle: q.mem || null,
        reponse: rep,
        est_repondue: Boolean(rep)
      };
    })
  };
}

async function callN8nApi(action, extra = {}) {
  const statusEl = $("#n8n-status");
  if (statusEl) statusEl.textContent = "Sync n8n...";
  const payload = {
    action,
    session_id: sessionId,
    timestamp: new Date().toISOString(),
    spreadsheet_id: N8N_SPREADSHEET_ID || undefined,
    sheet_tab: N8N_SHEET_TAB || "scenario_n8n",
    drive_folder_id: N8N_DRIVE_FOLDER_ID || undefined,
    client: { nom: clientNom || "Visiteur E-Audit", email: clientEmail || "" },
    scenario_state_json: buildScenarioStateJson(),
    ...extra
  };
  try {
    const res = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {"Content-Type": "text/plain;charset=UTF-8"},
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || ("HTTP " + res.status));
    if (statusEl) statusEl.textContent = "n8n synchronisé";
    return { ok: true, data };
  } catch (err) {
    if (statusEl) statusEl.textContent = "Mode local (n8n hors ligne)";
    return { ok: false, error: err.message };
  }
}

function val() {
  const q = Q[i];
  if (q.type === "text") return cur.t.trim();
  const v = cur.s.slice();
  if (cur.o && cur.t.trim()) v.push(cur.t.trim());
  return v.join(", ");
}

function render() {
  let h = "";
  const dots = $("#dots"), bar = $("#bar");
  if (i < 0) {
    dots.innerHTML = ""; bar.innerHTML = "";
    $("#app").innerHTML = \`<div class="hero"><div class="logo" style="justify-content:center;font-size:26px"><i></i>E-audit</div><h1>Un assistant qui automatise vos missions d’audit.</h1>
    <div class="vp"><b>Choisit les bonnes commandes</b><span>Répondez à quelques questions, E-audit compose les commandes à envoyer dans le chat.</span></div>
    <div class="vp"><b>Enchaîne vos étapes de mission</b><span>Cartographie, programme de travail, feuille de couverture, FRAP : dans le bon ordre.</span></div>
    <div class="vp"><b>Réutilise vos documents</b><span>Manuel de procédures, fiches de poste, balance : injectés en contexte.</span></div>
    <div class="vp"><b>Vous gardez le contrôle</b><span>Vous validez ou revenez en arrière à chaque étape. Mode Démo pour s’entraîner.</span></div>
    <div class="idbox">
      <input class="fld" id="cli-nom" placeholder="Nom / Organisation (optionnel)" value="\${esc(clientNom)}">
      <input class="fld" id="cli-mail" type="email" placeholder="Email (optionnel)" value="\${esc(clientEmail)}">
    </div>
    <button class="pill" data-a="start">Commencer</button></div>\`;
    $("#cli-nom").oninput = e => { clientNom = e.target.value; };
    $("#cli-mail").oninput = e => { clientEmail = e.target.value; };
    return;
  }
  const ph = i < Q.length ? Q[i].p : 3;
  dots.innerHTML = PH.map((_, k) => \`<b class="\${k < ph ? "d" : k === ph ? "c" : ""}"></b>\`).join("");
  for (let k = 0; k < Math.min(A.length, Q.length) && k < i; k++) {
    h += bot(Q[k].t);
    if (A[k]) h += usr(A[k]);
    if (insights[Q[k].id]) h += note(insights[Q[k].id]);
  }
  if (i < Q.length) {
    const q = Q[i];
    h += bot(q.t + (q.type === "multi" ? " Plusieurs choix possibles." : ""));
    if (q.type === "text") h += \`<div class="chips"><input class="chip" id="txt" placeholder="\${esc(q.ph)}" value="\${esc(cur.t)}"></div>\`;
    else {
      h += \`<div class="chips">\` + q.o.map((o, k) => \`<button class="chip \${cur.s.includes(o) ? "on" : ""}" data-o="\${k}">\${q.type === "multi" ? \`<span class="bx">\${cur.s.includes(o) ? "✓" : ""}</span>\` : ""}\${esc(o)}</button>\`).join("");
      if (q.other) h += \`<button class="chip \${cur.o ? "on" : ""}" data-a="oth">✎ Autre</button>\`;
      if (cur.o) h += \`<input class="chip" id="txt" placeholder="Précisez…" value="\${esc(cur.t)}">\`;
      h += \`</div>\`;
    }
    const need = q.type === "multi" || q.type === "text" || cur.o;
    bar.innerHTML = \`<button class="lk" data-a="back">Retour</button><span><button class="lk" data-a="skip">Pas maintenant</button> \${need ? \`<button class="pill" data-a="next" \${val() ? "" : "disabled"}>Continuer</button>\` : ""}</span>\`;
  } else {
    const g = k => A[k] || "", p = g(4) || "mon processus", docs = g(5).split(", ").filter(x => x && !/^Aucun/.test(x)), demo = /Démo/.test(g(6));
    const chosen = TK.filter(t => g(3).includes(t));
    const baseNames = chosen.length ? chosen : ["Programme de travail"];
    const llmChain = driveResult && Array.isArray(driveResult.llm_command_chain) && driveResult.llm_command_chain.length ? driveResult.llm_command_chain : null;
    const names = llmChain ? llmChain.map(c => c.title || c.stepId || "Commande") : baseNames;
    CS = llmChain ? llmChain.map(c => c.commandText || "") : baseNames.map(t => CMD[t](p, docs.join(", ")) + (demo ? "\\n[Demo] = Activate" : ""));
    const introText = (driveResult && driveResult.llm_resume_intro) ? driveResult.llm_resume_intro : \`Vous êtes \${g(0) || "auditeur"}\${g(1) ? " (" + g(1) + ")" : ""}. Voici la chaîne que je vous propose pour « \${p} » :\`;
    h += bot(introText);
    h += \`<div class="flow">\${names.map((n, k) => (k ? "→ " : "") + \`<span>\${esc(n)}</span>\`).join(" ")}</div>\`;
    if (driveResult && driveResult.llm_directives) {
      h += note("Directives d'audit (Gemini Flash Lite) : " + driveResult.llm_directives);
    }
    h += bot("Copiez chaque commande dans le chat, dans l’ordre. Vous pouvez revenir en arrière pour ajuster.");
    if (driveResult && driveResult.drive_file_name) {
      h += note("Dossier sauvegardé dans Google Drive : " + driveResult.drive_file_name + (driveResult.llm_modeled ? " · Modélisé par " + (driveResult.llm_model || "Gemini Flash Lite") : ""));
    }
    h += CS.map((c, k) => {
      const rat = llmChain && llmChain[k] && llmChain[k].rationale ? \`<div style="padding:6px 12px;font-size:12px;color:var(--mut);border-top:1px solid var(--bd)">\${esc(llmChain[k].rationale)}</div>\` : "";
      return \`<div class="cmd"><h4>Étape \${k + 1} · \${esc(names[k])}<button data-c="\${k}">Copier</button></h4><pre>\${esc(c)}</pre>\${rat}</div>\`;
    }).join("");
    bar.innerHTML = \`<button class="lk" data-a="back">Retour</button><button class="pill" data-a="reset">Recommencer</button>\`;
  }
  $("#app").innerHTML = h;
  const m = document.querySelector("main"); m.scrollTop = m.scrollHeight;
  const t = $("#txt");
  if (t) {
    t.oninput = e => {
      cur.t = e.target.value;
      const b = document.querySelector('[data-a="next"]');
      if (b) b.disabled = !val();
    };
    t.onkeydown = e => { if (e.key === "Enter" && val()) go(val()); };
    if (cur.o || Q[i].type === "text") t.focus();
  }
}

function buildAnswersMap() {
  const m = {};
  Q.forEach((q, idx) => {
    const rep = A[idx] || "";
    if (rep) m[q.id] = { selectedIds: [], selectedLabels: [rep], otherText: "" };
  });
  return m;
}

async function startFlow() {
  sessionId = "EA-" + Date.now().toString(36).toUpperCase();
  A = []; insights = {}; driveResult = null;
  const mem = loadMemory();
  i = 0;
  while (i < Q.length && Q[i].mem && mem[Q[i].mem]) {
    const m = mem[Q[i].mem];
    const disp = [...(m.selectedLabels || []), m.otherText || ""].filter(Boolean).join(", ");
    if (disp) { A[i] = disp; i++; } else break;
  }
  render();
  startPromise = callN8nApi("start");
  await startPromise;
  startPromise = null;
}

async function go(v) {
  const q = Q[i];
  const idx = i;
  A[idx] = v;
  if (q.mem && v) saveMemory(q.mem, v);
  i++;
  cur = {s: [], t: "", o: false};
  render();

  if (startPromise) await startPromise;

  const stepRes = await callN8nApi("step", {
    scene_number: idx + 1,
    question_id: q.id,
    phase: ["profil","besoins","documents","commandes"][q.p],
    answer_display: v || "[Ignoré]",
    answers_map: buildAnswersMap()
  });
  if (stepRes.ok && stepRes.data && stepRes.data.contextual_insight) {
    insights[q.id] = stepRes.data.contextual_insight;
    render();
  }

  if (i >= Q.length) {
    const g = k => A[k] || "", p = g(4) || "mon processus", docs = g(5).split(", ").filter(x => x && !/^Aucun/.test(x)), demo = /Démo/.test(g(6));
    const chosen = TK.filter(t => g(3).includes(t));
    const names = chosen.length ? chosen : ["Programme de travail"];
    const commands = names.map(t => ({
      stepId: t,
      title: t,
      commandText: CMD[t](p, docs.join(", ")) + (demo ? "\\n[Demo] = Activate" : "")
    }));
    const compRes = await callN8nApi("complete", {
      answers_map: buildAnswersMap(),
      command_chain: commands,
      commands_text: commands.map(c => c.commandText).join("\\n\\n")
    });
    if (compRes.ok && compRes.data) {
      driveResult = compRes.data;
      render();
    }
  }
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const a = b.dataset.a, q = Q[i];
  if (b.dataset.c !== undefined) {
    const c = CS[b.dataset.c];
    try { navigator.clipboard.writeText(c).then(() => b.textContent = "Copié ✓"); } catch {}
    return;
  }
  if (b.dataset.o !== undefined) {
    const o = q.o[b.dataset.o];
    if (q.type === "multi") {
      if (q.exclusif && o === q.exclusif) {
        cur.s = cur.s.includes(o) ? [] : [o];
        cur.o = false; cur.t = "";
      } else {
        cur.s = cur.s.filter(x => x !== q.exclusif);
        cur.s = cur.s.includes(o) ? cur.s.filter(x => x !== o) : [...cur.s, o];
      }
    } else {
      go(o); return;
    }
    render(); return;
  }
  if (a === "start") startFlow();
  else if (a === "oth") { cur.o = !cur.o; if (q.type === "one") cur.s = []; if (q.exclusif) cur.s = cur.s.filter(x => x !== q.exclusif); render(); }
  else if (a === "next") go(val());
  else if (a === "skip") go("");
  else if (a === "back") { if (i <= 0) { i = -1; } else { i--; } A.length = Math.max(i, 0); cur = {s: [], t: "", o: false}; render(); }
  else if (a === "reset") { i = -1; A = []; insights = {}; driveResult = null; render(); }
});
render();
</script></body></html>`;
}
