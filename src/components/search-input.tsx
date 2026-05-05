"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";

export function SearchInput({ placeholder = "Search…" }: { placeholder?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const [value, setValue] = useState(params.get("q") ?? "");

  return (
    <Input
      type="search"
      placeholder={placeholder}
      className="max-w-xs"
      value={value}
      onChange={(e) => {
        const next = e.target.value;
        setValue(next);
        const sp = new URLSearchParams(params.toString());
        if (next) sp.set("q", next);
        else sp.delete("q");
        startTransition(() => router.replace(`?${sp.toString()}`));
      }}
    />
  );
}
