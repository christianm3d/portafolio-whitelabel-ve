"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

export interface EditorialSelectOption {
  value: string;
  label: string;
  subtitle?: string;
}

interface EditorialSelectProps {
  id?: string;
  ariaLabel?: string;
  options: readonly EditorialSelectOption[];
  value: string;
  onChange: (value: string) => void;
  leadingIcon?: ReactNode;
  placeholder?: string;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function EditorialSelect({
  id,
  ariaLabel,
  options,
  value,
  onChange,
  leadingIcon,
  placeholder = "Seleccionar…",
}: EditorialSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value) ?? null;

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        className={`editorial-select-trigger ${open ? "editorial-select-trigger--open" : ""}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {leadingIcon && (
            <span className="shrink-0 text-[var(--color-muted)]" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <span className="truncate font-medium text-[var(--color-ink)]">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform duration-150 ${
            open ? "rotate-180 text-[var(--color-accent)]" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE_OUT }}
            className="editorial-select-menu absolute inset-x-0 top-full z-50 mt-2 origin-top p-1.5"
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`editorial-select-option ${
                    isSelected ? "editorial-select-option--active" : ""
                  }`}
                >
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate font-medium text-[var(--color-ink)]">
                      {option.label}
                    </span>
                    {option.subtitle && (
                      <span className="block truncate text-[0.75rem] text-[var(--color-muted)]">
                        {option.subtitle}
                      </span>
                    )}
                  </span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
