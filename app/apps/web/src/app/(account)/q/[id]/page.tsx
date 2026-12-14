import type { Metadata } from "next";
import { PublicOffer } from "@/features/quotes/client/components/public-offer";
import { QueryCacheProvider } from "@/providers/query-cache-provider";

export const metadata: Metadata = {
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function PublicOfferPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <QueryCacheProvider key={id}>
      <PublicOffer id={id} />
    </QueryCacheProvider>
  );
}
