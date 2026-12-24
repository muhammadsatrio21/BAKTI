import { Search } from "lucide-react";
import Form from "next/form";
import { TextInput } from "@/components/ui/TextInput";

export function QuranSearchForm({ query }: { query?: string }) {
  return (
    <Form action="/worship/quran/cari" role="search" className="flex items-end gap-2.5">
      <div className="min-w-0 flex-1">
        <TextInput
          key={query}
          name="q"
          label="Cari surah atau isi ayat"
          icon={Search}
          type="search"
          enterKeyHint="search"
          placeholder="Yasin, 2:255, sabar"
          defaultValue={query}
          maxLength={80}
          required
        />
      </div>
      <button
        type="submit"
        className="min-h-13.5 rounded-button bg-action px-5 font-heading font-semibold text-on-action hover:bg-action-hover"
      >
        Cari
      </button>
    </Form>
  );
}
