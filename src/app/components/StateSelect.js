"use client";

import { useState, useRef, useEffect } from "react";
import { STATES, DEFAULT_STATES } from "@/app/data/locationData";

export default function StateSelect({ value, onChange, country }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  console.log("[StateSelect] country prop:", country);

  const states = STATES[country] ?? [];
  const hasStates = states.length > 0;

  const filtered = states.filter((s) =>
    s.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const def = DEFAULT_STATES[country] ?? "";
    if (!value || !states.includes(value)) {
      onChange(def);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country]);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function select(state) {
    onChange(state);
    setOpen(false);
    setSearch("");
  }

  const triggerStyle = {
    ...styles.trigger,
    ...(!hasStates ? styles.triggerDisabled : {}),
  };

  return (
    <div ref={containerRef} style={styles.wrapper}>
      <button
        type="button"
        onClick={() => hasStates && setOpen((o) => !o)}
        style={triggerStyle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-disabled={!hasStates}
        disabled={!hasStates}
      >
        <span style={value ? styles.triggerValue : styles.triggerPlaceholder}>
          {!hasStates ? "N/A" : value || "Select state"}
        </span>
        {hasStates && (
          <svg
            style={{
              ...styles.chevron,
              transform: open ? "rotate(180deg)" : "none",
            }}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>

      {open && hasStates && (
        <div style={styles.dropdown} role="listbox">
          <div style={styles.searchWrapper}>
            <input
              ref={searchRef}
              type="text"
              placeholder="Search state…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
              aria-label="Search states"
            />
          </div>
          <ul style={styles.list}>
            {filtered.length > 0 ? (
              filtered.map((state) => (
                <li
                  key={state}
                  role="option"
                  aria-selected={state === value}
                  onClick={() => select(state)}
                  style={{
                    ...styles.option,
                    ...(state === value ? styles.optionSelected : {}),
                  }}
                  onMouseEnter={(e) =>
                    Object.assign(e.currentTarget.style, styles.optionHover)
                  }
                  onMouseLeave={(e) =>
                    Object.assign(
                      e.currentTarget.style,
                      state === value ? styles.optionSelected : styles.option
                    )
                  }
                >
                  {state}
                </li>
              ))
            ) : (
              <li style={styles.empty}>No results</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    position: "relative",
    width: "100%",
    fontFamily: "inherit",
  },
  trigger: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    padding: "0.65rem 0.875rem",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "0.5rem",
    color: "#f8fafc",
    fontSize: "0.95rem",
    cursor: "pointer",
    transition: "border-color 0.15s",
    outline: "none",
    WebkitTapHighlightColor: "transparent",
    boxSizing: "border-box",
  },
  triggerDisabled: {
    cursor: "not-allowed",
    opacity: 0.45,
  },
  triggerValue: {
    color: "#f8fafc",
  },
  triggerPlaceholder: {
    color: "#94a3b8",
  },
  chevron: {
    width: "1.1rem",
    height: "1.1rem",
    color: "#94a3b8",
    flexShrink: 0,
    transition: "transform 0.2s",
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 4px)",
    left: 0,
    right: 0,
    zIndex: 50,
    background: "#1e293b",
    border: "1px solid #10b981",
    borderRadius: "0.5rem",
    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
    overflow: "hidden",
  },
  searchWrapper: {
    padding: "0.5rem",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  searchInput: {
    width: "100%",
    padding: "0.5rem 0.75rem",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "0.375rem",
    color: "#f8fafc",
    fontSize: "0.875rem",
    outline: "none",
    boxSizing: "border-box",
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: "0.25rem 0",
    maxHeight: "220px",
    overflowY: "auto",
  },
  option: {
    padding: "0.6rem 0.875rem",
    fontSize: "0.925rem",
    color: "#e2e8f0",
    cursor: "pointer",
    background: "transparent",
    transition: "background 0.1s",
  },
  optionHover: {
    background: "rgba(16,185,129,0.12)",
    color: "#f8fafc",
  },
  optionSelected: {
    background: "rgba(16,185,129,0.2)",
    color: "#10b981",
    fontWeight: 600,
  },
  empty: {
    padding: "0.75rem",
    color: "#64748b",
    fontSize: "0.875rem",
    textAlign: "center",
  },
};
