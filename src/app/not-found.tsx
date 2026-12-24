import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass-card max-w-md rounded-2xl p-8">
        <div className="text-4xl">🗺️</div>
        <h1 className="mt-3 text-xl font-black text-[#24111B]">
          Territory Not Found
        </h1>
        <p className="mt-1.5 text-sm text-[#7A4D62]">
          This region may have already been conquered or doesn&apos;t exist on
          the map.
        </p>
        <Link
          href="/"
          className="btn-pink-gradient mt-5 inline-flex rounded-full px-5 py-2.5 text-xs font-bold text-white"
        >
          Return to Active Battles
        </Link>
      </div>
    </main>
  );
}
