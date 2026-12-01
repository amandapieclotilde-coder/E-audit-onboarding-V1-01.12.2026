import { BookOpen, Clock, MapPin } from 'lucide-react';
import { CaseStudyData, CaseStudySpeakerRole } from '../data/caseStudyData';

interface CaseStudyStepProps {
  caseStudy: CaseStudyData;
}

const SPEAKER_STYLES: Record<CaseStudySpeakerRole, string> = {
  senior:
    'border-l-[#7B1E3A] bg-white dark:border-l-[#ff8fa8] dark:bg-zinc-900',
  dai:
    'border-l-zinc-400 bg-zinc-50 dark:border-l-zinc-600 dark:bg-zinc-900/70',
  junior:
    'border-l-amber-500 bg-white dark:border-l-amber-400 dark:bg-zinc-900',
  rci:
    'border-l-red-600 bg-red-50/60 dark:border-l-red-400 dark:bg-red-950/25',
  dg:
    'border-l-red-700 bg-red-50/70 dark:border-l-red-500 dark:bg-red-950/30',
  comite:
    'border-l-red-800 bg-red-50/80 dark:border-l-red-400 dark:bg-red-950/35',
};

const SPEAKER_BADGE_STYLES: Record<CaseStudySpeakerRole, string> = {
  senior:
    'bg-[#7B1E3A]/10 text-[#7B1E3A] dark:bg-[#ff8fa8]/15 dark:text-[#ff8fa8]',
  dai:
    'bg-zinc-200/80 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
  junior:
    'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  rci:
    'bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300',
  dg:
    'bg-red-100 text-red-900 dark:bg-red-950/70 dark:text-red-200',
  comite:
    'bg-red-200/80 text-red-950 dark:bg-red-950/80 dark:text-red-200',
};

export function CaseStudyStep({ caseStudy }: CaseStudyStepProps) {
  return (
    <div className="space-y-4 pt-2">
      {/* Assistant prompt bubble */}
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="mt-1 h-6 w-6 shrink-0 rounded-full border-[3px] border-zinc-900 dark:border-zinc-100"
        />
        <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-zinc-200/75 px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
          Avant de collecter vos documents, voici une mise en situation concrète pour illustrer l’enjeu du cadrage et de la cartographie des risques.
        </div>
      </div>

      {/* Case Study Story Card */}
      <div className="pl-9">
        <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          {/* Card Header */}
          <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-800/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#7B1E3A] dark:text-[#ff8fa8]" />
                <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {caseStudy.title}
                </h3>
              </div>
              <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                {caseStudy.sourceMode === 'static' ? 'Cas statique' : 'Cas dynamique'}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {caseStudy.subtitle}
            </p>
          </div>

          {/* Scenes */}
          <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
            {caseStudy.scenes.map((scene) => (
              <section key={scene.id} className="px-5 py-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#7B1E3A] dark:text-[#ff8fa8]">
                    <Clock className="h-3 w-3" />
                    {scene.moment}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {scene.lieu}
                  </span>
                </div>

                <div className="space-y-2">
                  {scene.lines.map((line, lineIdx) => {
                    if (line.kind === 'narration') {
                      return (
                        <p
                          key={lineIdx}
                          className="text-[13px] italic leading-relaxed text-zinc-600 dark:text-zinc-400"
                        >
                          {line.text}
                        </p>
                      );
                    }

                    const role = line.role ?? 'dai';
                    return (
                      <div
                        key={lineIdx}
                        className={`rounded-r-xl border border-zinc-200/80 border-l-[3px] px-3.5 py-2.5 dark:border-zinc-800 ${SPEAKER_STYLES[role]}`}
                      >
                        {line.speaker && (
                          <span
                            className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${SPEAKER_BADGE_STYLES[role]}`}
                          >
                            {line.speaker}
                          </span>
                        )}
                        <p className="text-[13.5px] leading-relaxed text-zinc-900 dark:text-zinc-100">
                          {line.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
