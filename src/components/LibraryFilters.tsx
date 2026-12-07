import { categoryPath, type Catalogs } from "@/hooks/useCatalogs";
import { MODEL_STATUS_LABELS } from "@/types/model";

export type LibraryFilterValues = {
  categoryId: string;
  jurisdictionId: string;
  reviewStatus: string;
};

export const EMPTY_FILTERS: LibraryFilterValues = {
  categoryId: "",
  jurisdictionId: "",
  reviewStatus: "",
};

const STATUS_OPTIONS = Object.entries(MODEL_STATUS_LABELS).map(([value, label]) => ({ value, label }));

type FilterOption = {
  value: string;
  label: string;
};

type FilterSelectProps = {
  id: string;
  label: string;
  allLabel: string;
  value: string;
  options: FilterOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
};

function FilterSelect({ id, label, allLabel, value, options, disabled, onChange }: FilterSelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25 disabled:opacity-50"
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

type LibraryFiltersProps = {
  values: LibraryFilterValues;
  catalogs: Catalogs | null;
  onChange: (values: LibraryFilterValues) => void;
};

export default function LibraryFilters({ values, catalogs, onChange }: LibraryFiltersProps) {
  const categories = catalogs?.categories ?? [];
  const categoryOptions = categories
    .map((category) => ({ value: category.id, label: categoryPath(category, categories) }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const jurisdictionOptions = (catalogs?.jurisdictions ?? []).map((jurisdiction) => ({
    value: jurisdiction.id,
    label: jurisdiction.name,
  }));
  const hasActiveFilters = Object.values(values).some(Boolean);

  function update(key: keyof LibraryFilterValues, value: string) {
    onChange({ ...values, [key]: value });
  }

  return (
    <fieldset className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
      <legend className="sr-only">Filtros</legend>
      <FilterSelect
        id="filter-category"
        label="Categoría"
        allLabel="Todas"
        value={values.categoryId}
        options={categoryOptions}
        disabled={!catalogs}
        onChange={(value) => update("categoryId", value)}
      />
      <FilterSelect
        id="filter-jurisdiction"
        label="Jurisdicción"
        allLabel="Todas"
        value={values.jurisdictionId}
        options={jurisdictionOptions}
        disabled={!catalogs}
        onChange={(value) => update("jurisdictionId", value)}
      />
      <FilterSelect
        id="filter-status"
        label="Estado"
        allLabel="Todos"
        value={values.reviewStatus}
        options={STATUS_OPTIONS}
        onChange={(value) => update("reviewStatus", value)}
      />
      {hasActiveFilters && (
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          className="justify-self-start rounded-full px-4 py-2 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
        >
          Limpiar filtros
        </button>
      )}
    </fieldset>
  );
}