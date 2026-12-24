import ConquerApp from "@/components/ConquerApp";
import { getMapPayload, getMatchesPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [initialMatches, initialMap] = await Promise.all([
    getMatchesPayload(),
    getMapPayload(),
  ]);

  return (
    <ConquerApp initialMatches={initialMatches} initialMap={initialMap} />
  );
}
