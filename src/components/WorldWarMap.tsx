"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import worldAtlas from "world-atlas/countries-110m.json";
import {
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  History,
  X,
} from "lucide-react";
import type { MapCountryOwnership, MapResponse } from "@/types";
import { patchIndiaOfficialBoundaries } from "@/lib/indiaMapPatch";

interface WorldWarMapProps {
  mapData: MapResponse | null;
  compact?: boolean;
  fullHeight?: boolean;
  selectedClash?: {
    numeric_a: string;
    numeric_b: string;
    label: string;
  } | null;
}

interface CountryFeatureProps {
  name?: string;
}

const SVG_WIDTH = 960;
const SVG_HEIGHT = 480;

function padNumericId(raw: string | number | undefined): string {
  if (raw === undefined || raw === null) return "";
  return String(raw).padStart(3, "0");
}

function getEmpireLabel(name: string): string {
  const upper = name.toUpperCase();
  if (upper === "INDIA") return "INDIAN EMPIRE";
  if (upper === "BRAZIL") return "BRAZILIAN EMPIRE";
  if (upper === "UNITED STATES") return "AMERICAN EMPIRE";
  if (upper === "FRANCE") return "FRENCH EMPIRE";
  if (upper === "GERMANY") return "GERMAN EMPIRE";
  if (upper === "AUSTRALIA") return "AUSTRALIAN EMPIRE";
  if (upper === "UNITED KINGDOM") return "BRITISH EMPIRE";
  if (upper === "TURKEY") return "TURKISH EMPIRE";
  if (upper === "RUSSIA") return "RUSSIAN EMPIRE";
  if (upper === "CHINA") return "CHINESE EMPIRE";
  if (upper === "SOUTH AFRICA") return "S. AFRICAN EMPIRE";
  if (upper === "EGYPT") return "EGYPTIAN EMPIRE";
  if (upper === "ALGERIA") return "ALGERIAN EMPIRE";
  if (upper === "SAUDI ARABIA") return "ARABIAN EMPIRE";
  return `${upper} EMPIRE`;
}

export default function WorldWarMap({
  mapData,
  compact = false,
  fullHeight = false,
  selectedClash,
}: WorldWarMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(1);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const clampPan = (x: number, y: number, targetZoom: number) => {
    if (targetZoom <= 1) return { x: 0, y: 0 };
    const maxPan = 240 * (targetZoom - 1);
    return {
      x: Math.max(-maxPan, Math.min(maxPan, x)),
      y: Math.max(-maxPan * 0.6, Math.min(maxPan * 0.6, y)),
    };
  };

  // Two-finger trackpad scroll up/down (and mouse wheel / pinch) zoom
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Scroll up (negative deltaY) zooms in; scroll down (positive deltaY) zooms out
      const sensitivity = e.ctrlKey ? 0.012 : 0.0035;
      const factor = Math.exp(-e.deltaY * sensitivity);

      setZoom((prev) => {
        const next = Math.max(1, Math.min(5, Number((prev * factor).toFixed(3))));
        setPan((p) => clampPan(p.x, p.y, next));
        return next;
      });
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const [hovered, setHovered] = useState<{
    name: string;
    flag: string;
    ownerName: string;
    ownerFlag: string;
    isConquered: boolean;
    territoryCount: number;
    x: number;
    y: number;
  } | null>(null);

  // Timelapse state
  const [timelapseOpen, setTimelapseOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);

  const historyFrames = useMemo(
    () => mapData?.daily_history ?? [],
    [mapData?.daily_history]
  );

  useEffect(() => {
    if (!timelapseOpen || !isPlaying || historyFrames.length <= 1) return;
    const timer = setInterval(() => {
      setFrameIndex((prev) => {
        if (prev >= historyFrames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => clearInterval(timer);
  }, [timelapseOpen, isPlaying, historyFrames.length]);

  const activeHistoryFrame =
    timelapseOpen && historyFrames[frameIndex]
      ? historyFrames[frameIndex]
      : null;

  // Build TopoJSON features + projection once (with official Survey of India boundaries)
  const {
    topology,
    countriesCollection,
    countryFeatures,
    officialIndiaBorders,
    pathGenerator,
  } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<CountryFeatureProps>;
    }>;
    const collection = topo.objects.countries;
    const geo = feature(topo, collection) as FeatureCollection<
      Geometry,
      CountryFeatureProps
    >;
    // Filter out Antarctica (010) for a clean balanced world view
    const rawFeatures = geo.features.filter(
      (f) => padNumericId(f.id) !== "010"
    );

    const { features: patchedFeatures, borders } =
      patchIndiaOfficialBoundaries(rawFeatures);

    const projection = geoNaturalEarth1()
      .scale(178)
      .translate([SVG_WIDTH / 2, SVG_HEIGHT / 2 + 24]);

    const generator = geoPath(projection);

    return {
      topology: topo,
      countriesCollection: collection,
      countryFeatures: patchedFeatures,
      officialIndiaBorders: borders,
      pathGenerator: generator,
    };
  }, []);

  // Resolve effective ownership for each numeric_id (live OR timelapse frame)
  const effectiveOwnershipByNumeric = useMemo(() => {
    const out: Record<
      string,
      {
        country: MapCountryOwnership;
        ownerId: string;
        ownerName: string;
        ownerFlag: string;
        color: string;
      }
    > = {};

    if (!mapData) return out;

    const frameMap = activeHistoryFrame?.conquered_map_state ?? null;

    for (const [numId, info] of Object.entries(mapData.by_numeric_id)) {
      if (frameMap) {
        const ownerIso = frameMap[info.id] ?? info.id;
        const ownerInfo = mapData.countries[ownerIso] ?? info;
        out[numId] = {
          country: info,
          ownerId: ownerIso,
          ownerName: ownerInfo.name,
          ownerFlag: ownerInfo.flag_emoji,
          color: ownerInfo.color,
        };
      } else {
        out[numId] = {
          country: info,
          ownerId: info.current_owner,
          ownerName: info.owner_name,
          ownerFlag: info.owner_flag,
          color: info.color,
        };
      }
    }
    return out;
  }, [mapData, activeHistoryFrame]);

  // Territory counts per owner (for tooltips & empire labels)
  const territoryCountsByOwner = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of Object.values(effectiveOwnershipByNumeric)) {
      counts.set(entry.ownerId, (counts.get(entry.ownerId) ?? 0) + 1);
    }
    return counts;
  }, [effectiveOwnershipByNumeric]);

  // Merged Empire Borders: draw ONLY borders between DIFFERENT owners!
  // Borders between a conqueror and its absorbed territories disappear completely.
  // For India (356), Pakistan (586), and China (156), we replace the legacy de facto
  // LoC/LAC arcs with the official Survey of India international boundary lines.
  const empireBorderPath = useMemo(() => {
    const isReplacedIndiaPair = (idA: string, idB: string) =>
      (idA === "356" && (idB === "586" || idB === "156")) ||
      (idB === "356" && (idA === "586" || idA === "156")) ||
      (idA === "586" && idB === "156") ||
      (idB === "586" && idA === "156");

    const borderGeo = mesh(topology, countriesCollection, (a, b) => {
      const idA = padNumericId(a.id);
      const idB = padNumericId(b.id);
      if (idA === "010" || idB === "010") return false;
      if (isReplacedIndiaPair(idA, idB)) return false;
      const ownerA = effectiveOwnershipByNumeric[idA]?.ownerId ?? idA;
      const ownerB = effectiveOwnershipByNumeric[idB]?.ownerId ?? idB;
      return ownerA !== ownerB;
    });

    const parts: string[] = [];
    const baseBorders = pathGenerator(borderGeo);
    if (baseBorders) parts.push(baseBorders);

    const ownerIN = effectiveOwnershipByNumeric["356"]?.ownerId ?? "356";
    const ownerPK = effectiveOwnershipByNumeric["586"]?.ownerId ?? "586";
    const ownerCN = effectiveOwnershipByNumeric["156"]?.ownerId ?? "156";
    const ownerAF = effectiveOwnershipByNumeric["004"]?.ownerId ?? "004";

    if (ownerIN !== ownerPK) {
      const d = pathGenerator(officialIndiaBorders.indiaPakistan);
      if (d) parts.push(d);
    }
    if (ownerIN !== ownerCN) {
      const d = pathGenerator(officialIndiaBorders.indiaChina);
      if (d) parts.push(d);
    }
    if (ownerIN !== ownerAF) {
      const d = pathGenerator(officialIndiaBorders.indiaAfghanistan);
      if (d) parts.push(d);
    }

    return parts.join(" ");
  }, [
    topology,
    countriesCollection,
    effectiveOwnershipByNumeric,
    officialIndiaBorders,
    pathGenerator,
  ]);

  // Compute labels for major empires (>= 5 territories) anchored at the sovereign capital's polygon centroid
  const majorEmpireLabels = useMemo(() => {
    if (!mapData) return [];
    const labels: Array<{
      id: string;
      text: string;
      x: number;
      y: number;
      count: number;
    }> = [];

    const featureByNum = new Map<string, Feature<Geometry, CountryFeatureProps>>();
    for (const f of countryFeatures) {
      featureByNum.set(padNumericId(f.id), f);
    }

    for (const [ownerId, count] of territoryCountsByOwner.entries()) {
      if (count < 5) continue;
      const ownerInfo = mapData.countries[ownerId];
      if (!ownerInfo) continue;
      const feat = featureByNum.get(ownerInfo.numeric_id);
      if (!feat) continue;
      const [cx, cy] = pathGenerator.centroid(feat);
      if (!Number.isFinite(cx) || !Number.isFinite(cy)) continue;
      labels.push({
        id: ownerId,
        text: getEmpireLabel(ownerInfo.name),
        x: cx,
        y: cy,
        count,
      });
    }

    return labels.sort((a, b) => b.count - a.count).slice(0, 7);
  }, [mapData, countryFeatures, territoryCountsByOwner, pathGenerator]);

  // Compute pulsing clash marker coordinates for the active featured battle
  const clashCoords = useMemo(() => {
    const target = selectedClash ?? mapData?.featured_clash;
    if (!target || timelapseOpen) return null;

    const featA = countryFeatures.find(
      (f) => padNumericId(f.id) === target.numeric_a
    );
    const featB = countryFeatures.find(
      (f) => padNumericId(f.id) === target.numeric_b
    );

    if (featA && featB) {
      const [ax, ay] = pathGenerator.centroid(featA);
      const [bx, by] = pathGenerator.centroid(featB);
      if (
        Number.isFinite(ax) &&
        Number.isFinite(ay) &&
        Number.isFinite(bx) &&
        Number.isFinite(by)
      ) {
        return {
          x: (ax + bx) / 2,
          y: (ay + by) / 2,
          label: target.label,
        };
      }
    }
    if (featA) {
      const [ax, ay] = pathGenerator.centroid(featA);
      if (Number.isFinite(ax) && Number.isFinite(ay)) {
        return { x: ax, y: ay, label: target.label };
      }
    }
    return null;
  }, [selectedClash, mapData?.featured_clash, countryFeatures, pathGenerator, timelapseOpen]);

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(5, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartRef.current = {
        dist: Math.hypot(dx, dy) || 1,
        zoom: zoomRef.current,
      };
      setIsDragging(false);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const next = Math.max(
        1,
        Math.min(
          5,
          Number(
            (
              pinchStartRef.current.zoom *
              (dist / pinchStartRef.current.dist)
            ).toFixed(3)
          )
        )
      );
      setZoom(next);
      setPan((p) => clampPan(p.x, p.y, next));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1 || pinchStartRef.current) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || pinchStartRef.current) return;
    const dx = (e.clientX - dragStartRef.current.x) / zoom;
    const dy = (e.clientY - dragStartRef.current.y) / zoom;
    setPan(
      clampPan(
        dragStartRef.current.panX + dx,
        dragStartRef.current.panY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = () => setIsDragging(false);

  const openTimelapse = () => {
    setTimelapseOpen(true);
    setFrameIndex(0);
    setIsPlaying(true);
  };

  const closeTimelapse = () => {
    setTimelapseOpen(false);
    setIsPlaying(false);
  };

  const displayDay = activeHistoryFrame
    ? activeHistoryFrame.day_number
    : mapData?.stats.day_number ?? 14;

  return (
    <div className="glass-card relative flex h-full flex-col overflow-hidden rounded-2xl">
      {/* Map Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-r from-[#FF2E7E] to-[#FF6B9D]" />
          <h2 className="text-xs font-extrabold tracking-wider text-[#24111B] uppercase sm:text-sm">
            {timelapseOpen
              ? `CONQUEST TIMELAPSE (DAY ${displayDay})`
              : `LIVE WORLD WAR MAP (DAY ${displayDay})`}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {!timelapseOpen ? (
            <button
              type="button"
              onClick={openTimelapse}
              disabled={historyFrames.length <= 1}
              className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-bold text-[#D61F69] transition hover:bg-pink-100 disabled:opacity-40"
            >
              <History className="h-3.5 w-3.5" />
              <span>Replay Timelapse</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={closeTimelapse}
              className="inline-flex items-center gap-1 rounded-full border border-pink-300 bg-pink-100 px-2.5 py-1 text-xs font-bold text-[#D61F69] transition hover:bg-pink-200"
            >
              <X className="h-3.5 w-3.5" />
              <span>Back to Live</span>
            </button>
          )}

          {!compact && (
            <div className="hidden items-center gap-1 rounded-full border border-pink-200 bg-pink-50/70 p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => handleZoom(0.5)}
                aria-label="Zoom in"
                className="rounded-full p-1 text-[#7A4D62] transition hover:bg-white hover:text-[#FF2E7E]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(-0.5)}
                aria-label="Zoom out"
                className="rounded-full p-1 text-[#7A4D62] transition hover:bg-white hover:text-[#FF2E7E]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset zoom"
                  className="rounded-full p-1 text-[#7A4D62] transition hover:bg-white hover:text-[#FF2E7E]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Interactive SVG Map Canvas */}
      <div
        ref={mapContainerRef}
        className={`relative w-full flex-1 select-none overflow-hidden bg-gradient-to-b from-[#FFF7FA] to-[#FFEBF2] ${
          fullHeight
            ? "aspect-[16/10] sm:aspect-auto sm:min-h-[480px] lg:min-h-[580px]"
            : compact
            ? "aspect-[16/10]"
            : "aspect-[16/10] lg:aspect-auto lg:min-h-[380px]"
        }`}
        onMouseLeave={() => setHovered(null)}
      >
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className={`h-full w-full ${
            zoom > 1
              ? isDragging
                ? "cursor-grabbing touch-none"
                : "cursor-grab touch-none"
              : "touch-pan-y"
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <g
            style={{
              transform: `translate(${SVG_WIDTH / 2}px, ${SVG_HEIGHT / 2}px) scale(${zoom}) translate(${
                -SVG_WIDTH / 2 + pan.x
              }px, ${-SVG_HEIGHT / 2 + pan.y}px)`,
              transition: isDragging ? "none" : "transform 180ms ease-out",
            }}
          >
            {/* Country fills colored by their current sovereign owner */}
            {countryFeatures.map((feat) => {
              const numId = padNumericId(feat.id);
              const d = pathGenerator(feat);
              if (!d) return null;

              const info = effectiveOwnershipByNumeric[numId];
              const fill = info?.color ?? "#F8D2DC";
              const isClashParticipant =
                !timelapseOpen &&
                (selectedClash?.numeric_a === numId ||
                  selectedClash?.numeric_b === numId ||
                  (!selectedClash &&
                    (mapData?.featured_clash?.numeric_a === numId ||
                      mapData?.featured_clash?.numeric_b === numId)));

              return (
                <path
                  key={numId || feat.properties?.name}
                  d={d}
                  fill={isClashParticipant ? "#FF2E7E" : fill}
                  fillOpacity={isClashParticipant ? 0.95 : 0.88}
                  stroke={fill}
                  strokeWidth={0.35}
                  className="transition-all duration-300 hover:brightness-95"
                  onMouseMove={(e) => {
                    const rect =
                      e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                    if (!rect) return;
                    const name =
                      info?.country.name ??
                      feat.properties?.name ??
                      "Territory";
                    const ownerId = info?.ownerId ?? "";
                    setHovered({
                      name,
                      flag: info?.country.flag_emoji ?? "🏳️",
                      ownerName: info?.ownerName ?? name,
                      ownerFlag: info?.ownerFlag ?? "🏳️",
                      isConquered: Boolean(
                        info && info.ownerId !== info.country.id
                      ),
                      territoryCount: territoryCountsByOwner.get(ownerId) ?? 1,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }}
                />
              );
            })}

            {/* Merged Empire Borders — only drawn between DIFFERENT empires */}
            <path
              d={empireBorderPath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={0.95 / Math.sqrt(zoom)}
              strokeLinejoin="round"
              pointerEvents="none"
            />

            {/* Empire Labels on large territories */}
            {!compact &&
              majorEmpireLabels.map((lbl) => (
                <g key={lbl.id} pointerEvents="none">
                  <text
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={Math.max(6.5, 9 / Math.sqrt(zoom))}
                    fontWeight={800}
                    letterSpacing="0.06em"
                    style={{
                      textShadow: "0 1px 4px rgba(130, 26, 62, 0.55)",
                    }}
                  >
                    {lbl.text}
                  </text>
                </g>
              ))}

            {/* Pulsing Clash Icon over Today's Featured Battle */}
            {clashCoords && (
              <g
                transform={`translate(${clashCoords.x}, ${clashCoords.y})`}
                pointerEvents="none"
              >
                <circle
                  r={18 / Math.sqrt(zoom)}
                  fill="#FF4D8D"
                  fillOpacity={0.35}
                  className="animate-clash-ring"
                />
                <circle
                  r={12 / Math.sqrt(zoom)}
                  fill="#FF4D8D"
                  stroke="#FFFFFF"
                  strokeWidth={2 / Math.sqrt(zoom)}
                  className="animate-soft-pulse"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={11 / Math.sqrt(zoom)}
                >
                  ⚔️
                </text>
              </g>
            )}
          </g>
        </svg>

        {/* Floating Hover Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute z-20 rounded-xl border border-pink-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md"
            style={{
              left: Math.min(hovered.x + 14, 520),
              top: Math.max(8, hovered.y - 48),
            }}
          >
            <div className="flex items-center gap-1.5 font-bold text-[#24111B]">
              <span>{hovered.flag}</span>
              <span>{hovered.name}</span>
            </div>
            {hovered.isConquered ? (
              <div className="mt-0.5 text-[11px] font-semibold text-[#D61F69]">
                Conquered by {hovered.ownerFlag} {hovered.ownerName} (
                {hovered.territoryCount} territories)
              </div>
            ) : (
              <div className="mt-0.5 text-[11px] text-[#7A4D62]">
                Sovereign Empire • {hovered.territoryCount}{" "}
                {hovered.territoryCount === 1 ? "territory" : "territories"}
              </div>
            )}
          </div>
        )}

        {/* Active Clash Pill Badge */}
        {clashCoords && !compact && (
          <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/95 px-3 py-1 text-[11px] font-bold text-[#D61F69] shadow-sm backdrop-blur-md">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#FF2E7E]" />
            <span>Active Clash: {clashCoords.label}</span>
          </div>
        )}
      </div>

      {/* Timelapse Controls Bar */}
      {timelapseOpen && historyFrames.length > 0 && (
        <div className="border-t border-pink-100 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (frameIndex >= historyFrames.length - 1) {
                  setFrameIndex(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className="btn-pink-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition active:scale-95"
              aria-label={isPlaying ? "Pause timelapse" : "Play timelapse"}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5" />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={Math.max(0, historyFrames.length - 1)}
              value={frameIndex}
              onChange={(e) => {
                setIsPlaying(false);
                setFrameIndex(Number(e.target.value));
              }}
              className="h-1.5 flex-1 cursor-pointer accent-[#FF2E7E]"
            />

            <span className="shrink-0 text-xs font-bold text-[#D61F69]">
              Day {activeHistoryFrame?.day_number ?? 0} /{" "}
              {historyFrames[historyFrames.length - 1]?.day_number ?? 0}
            </span>
          </div>
          {activeHistoryFrame?.summary_text && (
            <p className="mt-1.5 text-xs text-[#7A4D62]">
              {activeHistoryFrame.summary_text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
