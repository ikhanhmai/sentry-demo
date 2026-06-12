import type { PlayerFilters } from "../types/player";

const NATIONS = [
  { code: "FRA", flag: "🇫🇷" },
  { code: "ARG", flag: "🇦🇷" },
  { code: "BRA", flag: "🇧🇷" },
  { code: "ENG", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { code: "ESP", flag: "🇪🇸" },
  { code: "POR", flag: "🇵🇹" },
  { code: "GER", flag: "🇩🇪" },
  { code: "NED", flag: "🇳🇱" },
  { code: "USA", flag: "🇺🇸" },
  { code: "MEX", flag: "🇲🇽" },
  { code: "CAN", flag: "🇨🇦" },
  { code: "JPN", flag: "🇯🇵" },
];

const POSITIONS = ["GK", "DF", "MF", "FW"];

const SORTS = [
  { value: "name", label: "Name" },
  { value: "goals", label: "Goals" },
  { value: "caps", label: "Caps" },
  { value: "age", label: "Age" },
];

interface FilterBarProps {
  filters: PlayerFilters;
  searchText: string;
  onSearchChange: (q: string) => void;
  onFilterChange: (patch: Partial<PlayerFilters>) => void;
}

export function FilterBar({ filters, searchText, onSearchChange, onFilterChange }: FilterBarProps) {
  const toggle = (key: "nation" | "position", value: string) =>
    onFilterChange({ [key]: filters[key] === value ? "" : value });

  return (
    <section className="filter-bar" aria-label="Player filters">
      <input
        className="search-input"
        type="search"
        placeholder="Search players or clubs…"
        value={searchText}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search players or clubs"
      />

      <div className="chip-row" role="group" aria-label="Filter by nation">
        {NATIONS.map((n) => (
          <button
            key={n.code}
            className={`chip ${filters.nation === n.code ? "chip-active" : ""}`}
            onClick={() => toggle("nation", n.code)}
          >
            {n.flag} {n.code}
          </button>
        ))}
      </div>

      <div className="chip-row" role="group" aria-label="Filter by position">
        {POSITIONS.map((p) => (
          <button
            key={p}
            className={`chip chip-pos-${p.toLowerCase()} ${filters.position === p ? "chip-active" : ""}`}
            onClick={() => toggle("position", p)}
          >
            {p}
          </button>
        ))}
        <label className="sort-label">
          Sort by{" "}
          <select
            className="sort-select"
            value={filters.sort}
            onChange={(e) => onFilterChange({ sort: e.target.value })}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
