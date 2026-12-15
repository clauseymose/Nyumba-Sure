"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

const PropertyGallery = dynamic(
  () => import("./PropertyGallery").then((m) => ({ default: m.PropertyGallery })),
  {
    loading: () => <Skeleton className="h-72 sm:h-96 w-full rounded-2xl" />,
    ssr:     false,
  }
);

export function PropertyGalleryLazy(props: { images: string[]; title: string }) {
  return <PropertyGallery {...props} />;
}