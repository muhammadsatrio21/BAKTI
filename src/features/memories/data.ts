import "server-only";
import { requireDatabase } from "@/features/profile/account";
import { getMemoryTitle, type Memory, type MemoryCategory, type MemoryFile, type MemoryKind } from "./config";
import { MEMORY_BUCKET, URL_SECONDS } from "./storage";

const COLUMNS = "id, kind, category, title, body, happened_on, is_favorite";
const FILE_COLUMNS = "entry_id, role, path, mime, size_bytes, width, height, duration_ms, peaks";

/** Kenangan beserta alamat berkasnya. Alamat itu sementara dan hanya dibuat untuk pemiliknya. */
export type MemoryWithMedia = Memory & {
  main?: MemoryFile & { url: string };
  thumbnail?: MemoryFile & { url: string };
};

export type MemoryFilter = {
  kind?: MemoryKind;
  category?: MemoryCategory;
  isFavorite?: boolean;
  search?: string;
};

async function attachMedia(memories: Memory[]): Promise<MemoryWithMedia[]> {
  const ids = memories.filter(({ kind }) => kind !== "catatan").map(({ id }) => id);
  if (ids.length === 0) return memories;
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("memory_attachments").select(FILE_COLUMNS).in("entry_id", ids);
  if (error) throw new Error("Berkas kenangan gagal dimuat", { cause: error });
  const files = data as (MemoryFile & { entry_id: string })[];

  const signed = await supabase.storage.from(MEMORY_BUCKET).createSignedUrls(
    files.map(({ path }) => path),
    URL_SECONDS,
  );
  const urls = new Map(signed.data?.map(({ path, signedUrl }) => [path, signedUrl]));
  const find = (id: string, role: MemoryFile["role"]) => {
    const file = files.find((item) => item.entry_id === id && item.role === role);
    const url = file && urls.get(file.path);
    return url ? { ...file, url } : undefined;
  };
  return memories.map((memory) => ({
    ...memory,
    main: find(memory.id, "utama"),
    thumbnail: find(memory.id, "kecil"),
  }));
}

/** Aturan RLS membatasi setiap kueri pada kenangan milik pengguna yang sedang masuk. */
export async function getMemories(filter: MemoryFilter, limit: number): Promise<MemoryWithMedia[]> {
  const supabase = await requireDatabase();
  let query = supabase.from("memory_entries").select(COLUMNS).eq("is_ready", true);
  if (filter.kind) query = query.eq("kind", filter.kind);
  if (filter.category) query = query.eq("category", filter.category);
  if (filter.isFavorite) query = query.eq("is_favorite", true);
  if (filter.search) query = query.ilike("search_text", `%${filter.search}%`);
  const { data, error } = await query
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Kenangan gagal dimuat", { cause: error });
  return attachMedia(data as Memory[]);
}

export async function getMemory(id: string): Promise<MemoryWithMedia | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("memory_entries")
    .select(COLUMNS)
    .eq("id", id)
    .eq("is_ready", true)
    .maybeSingle<Memory>();
  if (error) throw new Error("Kenangan gagal dimuat", { cause: error });
  return data && (await attachMedia([data]))[0];
}

/** Alamat unduhan memakai nama berkas dari judul kenangan. */
export async function getDownloadUrl(memory: MemoryWithMedia): Promise<string | undefined> {
  if (!memory.main) return undefined;
  const { path } = memory.main;
  const name =
    getMemoryTitle(memory)
      .replace(/[^\p{L}\p{N} -]/gu, "")
      .trim() || "kenangan";
  const supabase = await requireDatabase();
  const { data } = await supabase.storage
    .from(MEMORY_BUCKET)
    .createSignedUrl(path, URL_SECONDS, { download: `${name}.${path.split(".").pop()}` });
  return data?.signedUrl;
}

export async function getAllMemories(): Promise<Memory[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("memory_entries")
    .select(COLUMNS)
    .eq("is_ready", true)
    .order("happened_on", { ascending: false });
  if (error) throw new Error("Kenangan gagal dimuat", { cause: error });
  return data as Memory[];
}

export type MemoryUsage = { used_bytes: number; quota_bytes: number; can_store_media: boolean };

export async function getMemoryUsage(): Promise<MemoryUsage> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_memory_usage").single<MemoryUsage>();
  if (error) throw new Error("Ruang penyimpanan gagal dimuat", { cause: error });
  return data;
}
