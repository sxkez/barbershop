import { Info } from "lucide-react";

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-red/50 bg-red/10 p-4 text-sm">
      <Info className="size-4 shrink-0 text-red" aria-hidden />
      <span className="flex-1">Die freien Termine konnten nicht geladen werden. Bitte prüfe deine Internetverbindung.</span>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
        Erneut versuchen
      </button>
    </div>
  );
}
