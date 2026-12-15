"use client";

import dynamic from "next/dynamic";
import { SkeletonTable } from "@/components/ui/Skeleton";
import type { CreatePropertyInput } from "../validations/property.schema";

const PropertyForm = dynamic(
  () => import("./PropertyForm").then((m) => ({ default: m.PropertyForm })),
  {
    loading: () => (
      <div className="space-y-4">
        <SkeletonTable rows={3} cols={2} />
      </div>
    ),
    ssr: false,
  }
);

interface Props {
  defaultValues?: Partial<CreatePropertyInput>;
  onSubmit:       (data: CreatePropertyInput) => Promise<void>;
  submitLabel?:   string;
}

export function PropertyFormLazy(props: Props) {
  return <PropertyForm {...props} />;
}