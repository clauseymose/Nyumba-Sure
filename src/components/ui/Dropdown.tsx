"use client";

import { useRef, useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface DropdownItem {
  label:    string;
  value:    string;
  icon?:    React.ReactNode;
  danger?:  boolean;
}

interface DropdownProps {
  trigger:   React.ReactNode;
  items:     DropdownItem[];
  onSelect:  (value: string) => void;
  align?:    "left" | "right";
}

export function Dropdown({ trigger, items, onSelect, align = "right" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)} className="cursor-pointer">
        {trigger}
      </div>
      {open && (
        <div
          className={`absolute z-50 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100
            ${align === "right" ? "right-0" : "left-0"}`}
        >
          {items.map((item) => (
            <button
              key={item.value}
              onClick={() => { onSelect(item.value); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-gray-50
                transition-colors first:rounded-t-xl last:rounded-b-xl
                ${item.danger ? "text-red-600 hover:bg-red-50" : "text-gray-700"}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}