import Image from "next/image";
import { Award, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export function TeamSection() {
  return (
    <section
      id="equipo"
      className="band-subtle py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="aura-container">
        <div className="grid grid-cols-1 gap-[var(--space-xl)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[var(--space-2xl)]">
          <div className="flex flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading">Especialistas colegiados</h2>
            <p className="section-lead">
              Atención directa con odontólogos registrados ante el Colegio de Odontólogos de
              Venezuela, sin rotaciones inesperadas entre consultas.
            </p>
            <p className="mt-2 text-[0.8125rem] text-[var(--ink-secondary)]">
              {siteConfig.demoDisclaimer}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-lg)] sm:grid-cols-2">
            {siteConfig.team.map((member) => (
              <article key={member.id} className="flex flex-col gap-[var(--space-md)]">
                <div className="stage-frame relative aspect-[4/5] w-full">
                  <Image
                    src={member.avatar}
                    alt={`${member.name}, ${member.role}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="card-title">{member.name}</h3>
                  <p className="text-[0.9375rem] text-[var(--ink-secondary)]">{member.role}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-1 border-t border-[var(--border-hairline)] pt-2 text-[0.8125rem] text-[var(--ink-secondary)]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-primary)]">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>{member.cov}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Award
                        className="h-3.5 w-3.5 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>{member.experience}</span>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
