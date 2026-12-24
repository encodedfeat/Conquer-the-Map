"use client";

import React, { useState } from "react";

interface CountryFlagProps {
  iso: string;
  name: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps["size"]>, string> = {
  xs: "h-3.5 w-5 rounded-[3px]",
  sm: "h-4 w-6 rounded-[4px]",
  md: "h-7 w-10 rounded-md",
  lg: "h-11 w-16 rounded-lg sm:h-12 sm:w-[72px]",
};

export default function CountryFlag({
  iso,
  name,
  size = "sm",
  className = "",
}: CountryFlagProps) {
  const [failed, setFailed] = useState(false);
  const code = iso.toLowerCase();

  if (failed || !code) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-white/10 text-[10px] font-black text-zinc-200 ring-1 ring-white/15 ${SIZE_CLASSES[size]} ${className}`}
      >
        {iso.toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w160/${code}.png`}
      alt={`${name} flag`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`inline-block shrink-0 object-cover shadow-sm ring-1 ring-white/20 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
