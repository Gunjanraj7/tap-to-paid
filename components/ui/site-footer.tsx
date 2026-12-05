import { site } from "@/lib/site";
import { TextLink } from "./text-link";

// Shared across all three portfolio projects: name · portfolio · GitHub,
// plus this project's independence disclaimer (required by the spec).
export function SiteFooter() {
  return (
    <footer className="border-t border-rule px-gutter py-10 text-sm text-ink-muted">
      <div className="mx-auto flex max-w-page flex-col gap-4 md:flex-row md:items-baseline md:justify-between">
        {/* On phones the name takes its own line, so a wrap can never leave
            a dangling "·" at the start of a line. */}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <span className="w-full text-ink sm:w-auto">{site.author.name}</span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          {site.author.portfolioUrl ? (
            <TextLink href={site.author.portfolioUrl}>
              Part of my portfolio
            </TextLink>
          ) : (
            <span>Part of my portfolio</span>
          )}
          <span aria-hidden="true">·</span>
          <TextLink href={site.author.githubUrl}>GitHub</TextLink>
        </div>
        <p>{site.disclaimer}</p>
      </div>
    </footer>
  );
}
