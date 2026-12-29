import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";

import type { Database } from "@/integrations/supabase/types";

export type Finisher = { id: string; name: string };
export type FinishersResult = { finishers: Finisher[]; total: number; failed: boolean };

const LIST_LIMIT = 100;

/** Public list of everyone who solved all patterns, newest first. */
export const getFinishers = createServerFn({ method: "GET" }).handler(
  async (): Promise<FinishersResult> => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) return { finishers: [], total: 0, failed: true };

    const supabasePublic = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { data, count, error } = await supabasePublic
      .from("finishers")
      .select("id, name", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .limit(LIST_LIMIT);

    if (error) {
      console.error("Could not load finishers", error.message);
      return { finishers: [], total: 0, failed: true };
    }
    return { finishers: data, total: count ?? data.length, failed: false };
  },
);
