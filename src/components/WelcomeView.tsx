import { ArrowRight, Trash2 } from 'lucide-react';
import { ONBOARDING_SCENARIO } from '../data/onboardingScenario';
import { MemoryStore } from '../utils/commandGenerator';
import { BrandMark } from './BrandMark';

interface WelcomeViewProps {
  memory: MemoryStore;
  clientName: string;
  clientEmail: string;
  onChangeClient: (name: string, email: string) => void;
  onStart: () => void;
  onClearMemory: () => void;
}

export function WelcomeView({
  memory,
  clientName,
  clientEmail,
  onChangeClient,
  onStart,
  onClearMemory,
}: WelcomeViewProps) {
  const { accueil } = ONBOARDING_SCENARIO;
  const savedKeysCount = Object.keys(memory).length;

  return (
    <section data-demo-id="page-welcome" className="mx-auto max-w-2xl py-6 sm:py-8">
      <div className="mb-8">
        <div className="mb-4 inline-flex items-center gap-3">
          <BrandMark size="lg" />
          <span className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            E-audit
          </span>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100 [text-wrap:balance]">
          {accueil.titre}
        </h1>
      </div>

      <div data-demo-id="welcome-value-points" className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {accueil.points.map((point, idx) => (
          <div
            key={point.titre}
            className="grid grid-cols-[2.25rem_1fr] gap-3 py-4 sm:py-5"
          >
            <span className="font-mono text-xs font-medium text-[#7B1E3A] tabular-nums pt-1 dark:text-[#ff8fa8]">
              0{idx + 1}.
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {point.titre}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {point.texte}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Optional client identification for n8n & Google Sheets session row */}
      <div data-demo-id="welcome-client-form" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="welcome-client-name"
            className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Nom / Organisation (optionnel)
          </label>
          <input
            id="welcome-client-name"
            type="text"
            value={clientName}
            onChange={(e) => onChangeClient(e.target.value, clientEmail)}
            placeholder="Ex. : Direction Audit – Groupe Filtra"
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
        <div>
          <label
            htmlFor="welcome-client-email"
            className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Email professionnel (optionnel)
          </label>
          <input
            id="welcome-client-email"
            type="email"
            value={clientEmail}
            onChange={(e) => onChangeClient(clientName, e.target.value)}
            placeholder="Ex. : audit@entreprise.com"
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button
          type="button"
          data-demo-id="welcome-btn-start"
          onClick={onStart}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#ff8fa8] px-7 py-3 text-sm font-semibold text-[#1a1a1a] transition-colors hover:bg-[#ff7a98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap cursor-pointer"
        >
          <span>{accueil.cta}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        {savedKeysCount > 0 && (
          <button
            type="button"
            onClick={onClearMemory}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>
              Réinitialiser le profil mémorisé ({savedKeysCount})
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
