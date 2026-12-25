import { Coffee, Globe2, Sparkles } from "lucide-react";

export default function BackSoonPage() {
  const buyMeACoffeeUrl =
    process.env.NEXT_PUBLIC_BUY_ME_A_COFFEE_URL ||
    "https://buymeacoffee.com/encodedfeat";

  return (
    <div className="flex min-h-screen flex-col">
      {/* Bright Pink Header */}
      <header className="border-b border-pink-300/40 bg-gradient-to-r from-[#FF2E7E] via-[#FF4D8D] to-[#FF6B9D] shadow-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/40">
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-black tracking-tight text-white sm:text-base">
                CONQUER THE MAP
              </div>
              <div className="text-[11px] font-medium text-pink-100">
                Daily World Conquest Tournament
              </div>
            </div>
          </div>

          <a
            href={buyMeACoffeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D14] px-3.5 py-2 text-xs font-bold text-white shadow-md ring-1 ring-white/25 transition hover:bg-black active:scale-95 sm:px-4"
          >
            <Coffee className="h-3.5 w-3.5 text-pink-400" />
            <span>Buy Me a Coffee</span>
          </a>
        </div>
      </header>

      {/* Main Centered Back Soon Card */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
        <section className="glass-card w-full rounded-3xl p-7 text-center sm:p-10">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3.5 py-1 text-xs font-black tracking-wider text-[#D61F69] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Taking a Short Break</span>
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-[#24111B] sm:text-4xl">
            We&apos;ll Be Back Soon!
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed font-medium text-[#7A4D62] sm:text-base">
            <strong>Conquer the Map</strong> is temporarily paused while the
            creator focuses on studies. All 172 nations will return to the arena
            for a fresh Phase 1 launch soon!
          </p>

          <div className="mt-7 rounded-2xl border-2 border-white bg-[#FF4D8D] p-5 text-white shadow-md">
            <p className="text-xs font-black tracking-wider text-white/90 uppercase">
              Meanwhile, Check Out More Projects By Me
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://encogoals.com"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-4 py-2 text-xs font-black text-[#D61F69] shadow-sm transition hover:bg-pink-50 active:scale-95"
              >
                encogoals.com →
              </a>
              <a
                href="https://findusefulusers.online"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-4 py-2 text-xs font-black text-[#D61F69] shadow-sm transition hover:bg-pink-50 active:scale-95"
              >
                findusefulusers.online →
              </a>
              <a
                href="https://x.com/encodedfeat"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-black/25 px-4 py-2 text-xs font-black text-white ring-1 ring-white/40 transition hover:bg-black/35 active:scale-95"
              >
                Follow @encodedfeat on X
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Neon Mint Footer */}
      <footer className="border-t-2 border-[#062018]/15 bg-gradient-to-r from-[#00F5A0] via-[#1BF09C] to-[#34F5B5] text-[#062018]">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs font-semibold sm:flex-row sm:px-6">
          <span>Conquer the Map • Returning Soon</span>
          <span>
            © {new Date().getFullYear()} Conquer the Map • Made by{" "}
            <a
              href="https://x.com/encodedfeat"
              target="_blank"
              rel="noopener noreferrer"
              className="font-extrabold underline decoration-[#062018]/50 underline-offset-2 transition hover:text-[#D61F69]"
            >
              @encodedfeat
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
