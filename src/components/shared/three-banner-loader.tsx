"use client";

import dynamic from "next/dynamic";

export const ThreeBannerLazy = dynamic(
  () => import("@/components/shared/three-banner").then((mod) => mod.ThreeBanner),
  { ssr: false, loading: () => null }
);
