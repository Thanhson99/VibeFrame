import { ApiError } from "@/lib/api/errors";

export function ApiErrorView({ error }: { error: Error }) {
  if (error instanceof ApiError) {
    return (
      <div className="rounded-md border border-danger/40 bg-danger/10 p-3 text-sm">
        <p>{error.message}</p>
        {error.code ? <p className="mt-1 text-xs text-muted-foreground">Code: {error.code}</p> : null}
      </div>
    );
  }
  return <div className="rounded-md border border-danger/40 bg-danger/10 p-3 text-sm">Network error. Try again.</div>;
}
