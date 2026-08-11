import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-6">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <Link className="mt-3 inline-block text-sm text-primary" href="/dashboard">
        Back to dashboard
      </Link>
    </main>
  );
}
