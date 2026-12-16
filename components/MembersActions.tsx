"use client";
import type { TripType } from "@/lib/content";
import { useInquiry } from "./Inquiry";

export function MembersActions({ label, type }: { label: string; type: TripType }) {
  const { open } = useInquiry();
  return (
    <button className="btn btn--ghost-light" onClick={() => open({ type })}>
      {label}
    </button>
  );
}
