"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Activity, CalendarDays, LoaderCircle, Search, X } from "lucide-react";
import { searchPortalAction, type SearchHit } from "@/app/(portal)/actions";

/** Top-bar search on tablet/desktop. */
export function PortalSearchBar() {
  return <SearchBox className="search-bar" />;
}

/** Search icon that opens a full-screen search sheet on phones. */
export function PortalSearchSheetButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  return (
    <>
      <button aria-label="Search" className="icon-button" onClick={() => setOpen(true)} type="button"><Search aria-hidden="true" size={18} /></button>
      {/* Portalled to <body>: the sticky header's backdrop-filter would otherwise trap position: fixed. */}
      {open && createPortal(
        <div aria-label="Search" aria-modal="true" className="search-sheet" role="dialog">
          <div className="search-sheet-top">
            <SearchBox autoFocus className="search-bar search-bar-sheet" onNavigate={() => setOpen(false)} onEscape={() => setOpen(false)} staticResults />
            <button className="search-sheet-close" onClick={() => setOpen(false)} type="button">Cancel</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function SearchBox({ className, autoFocus = false, staticResults = false, onNavigate, onEscape }: {
  className: string;
  autoFocus?: boolean;
  /** Show results in the page flow instead of a floating dropdown. */
  staticResults?: boolean;
  onNavigate?: () => void;
  onEscape?: () => void;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const timer = useRef<number | undefined>(undefined);
  const requestId = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (staticResults) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [staticResults]);

  function updateQuery(value: string) {
    setQuery(value);
    setActiveIndex(-1);
    window.clearTimeout(timer.current);
    const id = ++requestId.current;

    if (!value.trim()) {
      setHits([]);
      setLoading(false);
      setOpen(false);
      return;
    }

    setLoading(true);
    setOpen(true);
    timer.current = window.setTimeout(async () => {
      try {
        const nextHits = await searchPortalAction(value);
        if (id === requestId.current) setHits(nextHits);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    }, 200);
  }

  function go(hit: SearchHit) {
    setOpen(false);
    setQuery("");
    setHits([]);
    onNavigate?.();
    router.push(hit.href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && hits.length) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % hits.length);
    } else if (event.key === "ArrowUp" && hits.length) {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? hits.length - 1 : index - 1));
    } else if (event.key === "Enter") {
      const hit = hits[activeIndex] ?? (hits.length === 1 ? hits[0] : undefined);
      if (hit) {
        event.preventDefault();
        go(hit);
      }
    } else if (event.key === "Escape") {
      if (open && query) setOpen(false);
      else onEscape?.();
    }
  }

  const showPanel = open && query.trim().length > 0;
  const activeId = activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined;

  return (
    <div className={className} ref={rootRef}>
      <div className="search-field">
        <Search aria-hidden="true" className="search-field-icon" size={17} />
        <input
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={showPanel}
          aria-label="Search results and appointments"
          autoComplete="off"
          autoFocus={autoFocus}
          onChange={(event) => updateQuery(event.target.value)}
          onFocus={() => query.trim() && setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search results, visits…"
          role="combobox"
          type="search"
          value={query}
        />
        {loading ? <LoaderCircle aria-hidden="true" className="search-field-status spin" size={16} /> : query && (
          <button aria-label="Clear search" className="search-clear" onClick={() => updateQuery("")} type="button"><X aria-hidden="true" size={15} /></button>
        )}
      </div>
      <div className={staticResults ? "search-results search-results-static" : "search-results"} hidden={!showPanel}>
        <ul aria-label="Search results" id={listId} role="listbox">
          {hits.map((hit, index) => {
            const Icon = hit.type === "result" ? Activity : CalendarDays;
            return (
              <li
                aria-selected={index === activeIndex}
                className={index === activeIndex ? "search-hit search-hit-active" : "search-hit"}
                id={`${listId}-${index}`}
                key={`${hit.type}-${hit.id}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => go(hit)}
                onMouseEnter={() => setActiveIndex(index)}
                role="option"
              >
                <span aria-hidden="true" className={`search-hit-icon search-hit-${hit.type}`}><Icon size={16} /></span>
                <span className="search-hit-copy"><strong>{hit.title}</strong><small>{hit.subtitle}</small></span>
              </li>
            );
          })}
        </ul>
        {!loading && hits.length === 0 && <p className="search-empty" role="status">No matches for “{query.trim()}”</p>}
      </div>
    </div>
  );
}
