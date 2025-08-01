"use client";

import { useParams } from "next/navigation";
import { useReadContract } from "wagmi";
import { usePrivy } from "@privy-io/react-auth";
import NFTCard from "@/components/NFTCard";
import { CONTRACTS } from "@/lib/contract";
import { Loader2 } from "lucide-react";

export default function CollectionPage() {
  const { collection } = useParams() as { collection: `0x${string}` };
  const { ready } = usePrivy();

  const { data, isPending } = useReadContract({
    address: collection,
    abi: CONTRACTS.nftAbi,
    functionName: "tokenIdCounter",
    query: { refetchInterval: 10_000 },
  });

  const total = Number(data ?? 0);
  const ids = Array.from({ length: total }, (_, i) => BigInt(i));

  if (!ready || isPending) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="animate-spin text-mint" size={32} />
      </div>
    );
  }

  if (total === 0) {
    return (
      <p className="text-center mt-12 text-muted">No NFTs minted yet.</p>
    );
  }

  return (
    <div className="p-6 md:p-8 grid gap-6 grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
      {ids.map((id) => (
        <NFTCard key={id.toString()} collection={collection} id={id} />
      ))}
    </div>
  );
}
