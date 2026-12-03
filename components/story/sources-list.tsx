import { sourceOrder, sources } from "@/lib/sources";
import { TextLink } from "@/components/ui/text-link";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}

export function SourcesList() {
  return (
    <ol className="mt-10 grid max-w-measure gap-6">
      {sourceOrder.map((id) => {
        const source = sources[id];
        return (
          <li key={id} id={`source-${id}`} className="grid gap-1">
            <span className="font-mono text-xs tracking-widest text-ink-muted uppercase">
              {source.publisher}
            </span>
            <TextLink href={source.url} className="font-medium">
              {source.title}
            </TextLink>
            <span className="text-sm text-ink-muted">
              {[
                source.reference,
                source.published && `Published ${formatDate(source.published)}`,
                `Accessed ${formatDate(source.accessed)}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
