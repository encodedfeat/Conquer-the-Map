import BackSoonPage from "@/components/BackSoonPage";
import ConquerApp from "@/components/ConquerApp";
import { IS_PAUSED } from "@/lib/maintenance";
import { getMapPayload, getMatchesPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (IS_PAUSED) {
    return <BackSoonPage />;
  }

  const [initialMatches, initialMap] = await Promise.all([
    getMatchesPayload(),
    getMapPayload(),
  ]);

  return (
    <ConquerApp initialMatches={initialMatches} initialMap={initialMap} />
  );
}
