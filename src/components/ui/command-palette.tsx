import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import { Search, X, CornerDownLeft } from "lucide-react";
export type Command = { label: string; hint: string; action: () => void };
export function CommandPalette({
  open,
  onClose,
  commands,
}: {
  open: boolean;
  onClose: () => void;
  commands: Command[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()),
  );
  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      dialog.current?.showModal();
      input.current?.focus();
    } else dialog.current?.close();
  }, [open]);
  const run = (command: Command) => {
    onClose();
    command.action();
  };
  return (
    <dialog
      ref={dialog}
      className="command-dialog"
      aria-labelledby="command-title"
      onCancel={onClose}
      onKeyDown={(e) => {
        if (e.key === "Tab") {
          const elements =
            dialog.current?.querySelectorAll<HTMLElement>("button,input");
          if (!elements?.length) return;
          const first = elements[0],
            last = elements[elements.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="command-content">
        <div className="command-header">
          <h2 id="command-title">Go somewhere.</h2>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close command palette"
          >
            <X size={20} />
          </button>
        </div>
        <div className="command-search">
          <Search size={20} aria-hidden="true" />
          <input
            ref={input}
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-autocomplete="list"
            aria-activedescendant={
              filtered.length ? `command-${active}` : undefined
            }
            placeholder="Type a section or action…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => (i + 1) % Math.max(1, filtered.length));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive(
                  (i) =>
                    (i - 1 + filtered.length) % Math.max(1, filtered.length),
                );
              }
              if (e.key === "Enter" && filtered[active]) {
                e.preventDefault();
                run(filtered[active]);
              }
            }}
          />
        </div>
        <ul id="command-results" role="listbox" aria-label="Commands">
          {filtered.map((c, i) => (
            <li
              key={c.label}
              id={`command-${i}`}
              role="option"
              aria-selected={i === active}
              onPointerMove={() => setActive(i)}
              onClick={() => run(c)}
            >
              <span>{c.label}</span>
              <span className="mono">{c.hint}</span>
            </li>
          ))}
        </ul>
        {!filtered.length && (
          <p className="empty-command">
            No matches. Try “projects” or “motion”.
          </p>
        )}
        <div className="command-help mono">
          <span>↑ ↓ to explore</span>
          <span>
            <CornerDownLeft size={14} aria-hidden="true" /> to select
          </span>
          <span>esc to close</span>
        </div>
      </div>
    </dialog>
  );
}

export type CommandMenuHandle = { open: () => void };
/** Keep search and dialog state local so typing never rerenders the portfolio. */
export function CommandMenu({
  commands,
  ref,
}: {
  commands: Command[];
  ref: Ref<CommandMenuHandle>;
}) {
  const [open, setOpen] = useState(false);
  useImperativeHandle(ref, () => ({ open: () => setOpen(true) }), []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return (
    <CommandPalette
      open={open}
      onClose={() => setOpen(false)}
      commands={commands}
    />
  );
}
