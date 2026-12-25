import { Search } from "lucide-react";

type SearchFormProps = {
  action: string;
  label: string;
  placeholder: string;
  defaultValue: string;
  maxLength: number;
  /** Pilihan lain di alamat halaman yang ikut dibawa saat mencari. */
  keep?: Record<string, string | undefined>;
  className?: string;
};

/** Pencarian lewat alamat halaman, jadi tetap berfungsi tanpa JavaScript dan bisa dibuka lagi dengan tombol kembali. */
export function SearchForm({ action, label, placeholder, defaultValue, maxLength, keep = {}, className = "" }: SearchFormProps) {
  return (
    <form action={action} role="search" className={`relative ${className}`}>
      {Object.entries(keep).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />)}
      <input
        key={defaultValue}
        type="search"
        name="cari"
        aria-label={label}
        placeholder={placeholder}
        defaultValue={defaultValue}
        maxLength={maxLength}
        className="h-12 w-full rounded-input border border-input-line bg-surface pr-13 pl-4 text-base placeholder:text-muted focus:border-action focus:ring-3 focus:ring-action/20 focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Cari"
        className="absolute inset-y-0.5 right-0.5 grid w-11 place-items-center rounded-input text-link hover:bg-surface-2"
      >
        <Search aria-hidden size={20} />
      </button>
    </form>
  );
}
