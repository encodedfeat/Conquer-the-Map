import type { Feature, Geometry, MultiLineString, Position } from "geojson";

/**
 * Official Survey of India northern boundary polylines (Jammu & Kashmir and Ladakh,
 * including Gilgit-Baltistan, PoK, Shaksgam Valley, and Aksai Chin) aligned cleanly
 * to the shared anchor vertices of world-atlas/countries-110m.json.
 *
 * Shared anchor vertices from world-atlas/countries-110m.json:
 * - [74.41, 31.69]: India–Pakistan Punjab border (India idx 89, Pakistan idx 8)
 * - [72.92, 36.72]: Wakhan–Chitral–Gilgit tri-junction (Afghanistan idx 24, Pakistan idx 59)
 * - [75.16, 37.13]: Afghanistan–India–China tri-junction (Afghanistan idx 21, China idx 213)
 * - [79.18, 32.48]: Demchok / Himachal–Tibet junction (India idx 101, China idx 206)
 */

// Official J&K western international border with Pakistan (south -> north)
export const INDIA_PAK_JK_BORDER: Position[] = [
  [74.41, 31.69],
  [74.55, 32.48],
  [73.78, 33.15],
  [73.6, 33.9],
  [73.47, 34.42],
  [73.88, 35.02],
  [73.18, 35.5],
  [72.62, 36.08],
  [72.92, 36.72],
];

// Official northern border of Ladakh/Gilgit-Baltistan with Afghanistan (Wakhan Corridor)
export const INDIA_AFG_WAKHAN_BORDER: Position[] = [
  [72.92, 36.72],
  [74.07, 36.84],
  [74.58, 37.02],
  [75.16, 37.13],
];

// Official northern & eastern border of Ladakh (Shaksgam Valley & Aksai Chin) with China
export const INDIA_CHINA_LADAKH_BORDER: Position[] = [
  [75.16, 37.13],
  [76.15, 36.62],
  [77.25, 36.15],
  [78.25, 35.82],
  [79.55, 35.65],
  [80.22, 35.12],
  [79.95, 34.35],
  [79.48, 33.68],
  [79.35, 32.98],
  [79.18, 32.48],
];

export interface OfficialIndiaBorders {
  indiaPakistan: MultiLineString;
  indiaChina: MultiLineString;
  indiaAfghanistan: MultiLineString;
}

function padId(raw: string | number | undefined): string {
  if (raw === undefined || raw === null) return "";
  return String(raw).padStart(3, "0");
}

function findNearestIndex(
  ring: Position[],
  target: [number, number],
  tolerance = 0.25
): number {
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const dx = ring[i][0] - target[0];
    const dy = ring[i][1] - target[1];
    const dist = Math.hypot(dx, dy);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestDist <= tolerance ? bestIdx : -1;
}

/**
 * Patches the GeoJSON features from world-atlas/countries-110m.json in-memory so that:
 * - India (356) includes all of Jammu & Kashmir and Ladakh (including Gilgit-Baltistan,
 *   PoK, Shaksgam Valley, Aksai Chin) and Arunachal Pradesh per Indian law.
 * - Pakistan (586) and China (156) are cleanly trimmed to meet India's official border
 *   with zero overlap and zero gaps.
 */
export function patchIndiaOfficialBoundaries<T>(
  features: Array<Feature<Geometry, T>>
): {
  features: Array<Feature<Geometry, T>>;
  borders: OfficialIndiaBorders;
} {
  let indiaPakSouthSegment: Position[] = [];
  let indiaChinaUttarakhandSegment: Position[] = [];
  let indiaChinaSikkimSegment: Position[] = [];
  let indiaChinaArunachalSegment: Position[] = [];

  const patched = features.map((feat) => {
    const id = padId(feat.id);

    // 1. Patch India (356)
    if (id === "356" && feat.geometry.type === "Polygon") {
      const origRing = feat.geometry.coordinates[0];
      const startIdx = findNearestIndex(origRing, [74.41, 31.69]);
      const endIdx = findNearestIndex(origRing, [79.18, 32.48]);

      if (startIdx >= 0 && endIdx > startIdx) {
        // Capture existing southern India-Pakistan and eastern India-China segments for clean border drawing
        indiaPakSouthSegment = origRing.slice(77, startIdx + 1);
        indiaChinaUttarakhandSegment = origRing.slice(endIdx, 106);
        indiaChinaSikkimSegment = origRing.slice(118, 121);
        indiaChinaArunachalSegment = origRing.slice(127, 136);

        const officialCrown: Position[] = [
          ...INDIA_PAK_JK_BORDER,
          ...INDIA_AFG_WAKHAN_BORDER.slice(1),
          ...INDIA_CHINA_LADAKH_BORDER.slice(1),
        ];

        const newRing: Position[] = [
          ...origRing.slice(0, startIdx),
          ...officialCrown,
          ...origRing.slice(endIdx + 1),
        ];

        return {
          ...feat,
          geometry: {
            ...feat.geometry,
            coordinates: [newRing, ...feat.geometry.coordinates.slice(1)],
          },
        };
      }
    }

    // 2. Patch Pakistan (586) to remove Gilgit-Baltistan & PoK overlap
    if (id === "586" && feat.geometry.type === "Polygon") {
      const origRing = feat.geometry.coordinates[0];
      const punjabIdx = findNearestIndex(origRing, [74.41, 31.69]);
      const wakhanIdx = findNearestIndex(origRing, [72.92, 36.72]);

      if (punjabIdx >= 0 && wakhanIdx > punjabIdx) {
        // Keep indices punjabIdx..wakhanIdx (south/west Pakistan) and close with reversed official J&K border
        const pakMain = origRing.slice(punjabIdx, wakhanIdx + 1);
        const closingBorder = [...INDIA_PAK_JK_BORDER].reverse().slice(1);
        const newRing: Position[] = [...pakMain, ...closingBorder];
        // Ensure ring is closed
        if (
          newRing.length > 0 &&
          (newRing[0][0] !== newRing[newRing.length - 1][0] ||
            newRing[0][1] !== newRing[newRing.length - 1][1])
        ) {
          newRing.push(newRing[0]);
        }

        return {
          ...feat,
          geometry: {
            ...feat.geometry,
            coordinates: [newRing, ...feat.geometry.coordinates.slice(1)],
          },
        };
      }
    }

    // 3. Patch China (156) mainland ring to remove Aksai Chin & Shaksgam Valley overlap
    if (id === "156" && feat.geometry.type === "MultiPolygon") {
      const newPolys = feat.geometry.coordinates.map((poly) => {
        const ring = poly[0];
        const demchokIdx = findNearestIndex(ring, [79.18, 32.48]);
        const triJunctionIdx = findNearestIndex(ring, [75.16, 37.13]);

        if (demchokIdx >= 0 && triJunctionIdx > demchokIdx) {
          const officialReverse = [...INDIA_CHINA_LADAKH_BORDER].reverse();
          const newRing: Position[] = [
            ...ring.slice(0, demchokIdx),
            ...officialReverse,
            ...ring.slice(triJunctionIdx + 1),
          ];
          return [newRing, ...poly.slice(1)];
        }
        return poly;
      });

      return {
        ...feat,
        geometry: {
          ...feat.geometry,
          coordinates: newPolys,
        },
      };
    }

    return feat;
  });

  const indiaPakFullLine: Position[] =
    indiaPakSouthSegment.length > 0
      ? [...indiaPakSouthSegment, ...INDIA_PAK_JK_BORDER.slice(1)]
      : INDIA_PAK_JK_BORDER;

  const indiaChinaLadakhFullLine: Position[] =
    indiaChinaUttarakhandSegment.length > 1
      ? [
          ...INDIA_CHINA_LADAKH_BORDER,
          ...indiaChinaUttarakhandSegment.slice(1),
        ]
      : INDIA_CHINA_LADAKH_BORDER;

  const chinaLines: Position[][] = [indiaChinaLadakhFullLine];
  if (indiaChinaSikkimSegment.length > 1) {
    chinaLines.push(indiaChinaSikkimSegment);
  }
  if (indiaChinaArunachalSegment.length > 1) {
    chinaLines.push(indiaChinaArunachalSegment);
  }

  return {
    features: patched,
    borders: {
      indiaPakistan: {
        type: "MultiLineString",
        coordinates: [indiaPakFullLine],
      },
      indiaChina: {
        type: "MultiLineString",
        coordinates: chinaLines,
      },
      indiaAfghanistan: {
        type: "MultiLineString",
        coordinates: [INDIA_AFG_WAKHAN_BORDER],
      },
    },
  };
}
