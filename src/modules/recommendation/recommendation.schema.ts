import { z } from "zod";
import { SEARCH_QUERY_MAX, SEARCH_QUERY_MIN } from "../../config/constants";

// Arama işlemi için doğrulama. ?q=a&q=b (dizi) gelirse string olmadığı için 400 döner.
export const searchSchema = z.object({
  q: z
    .string({ error: "Lütfen geçerli bir arama terimi giriniz." })
    .trim()
    .min(SEARCH_QUERY_MIN, "Lütfen geçerli bir arama terimi giriniz.")
    .max(SEARCH_QUERY_MAX, `Arama terimi en fazla ${SEARCH_QUERY_MAX} karakter olabilir.`),
});

export type SearchInput = z.infer<typeof searchSchema>;
