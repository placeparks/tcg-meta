// app/[collection]/[id]/page.tsx

"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { usePublicClient } from "wagmi";
import BuyCard from "@/components/BuyCard";
import { CONTRACTS } from "@/lib/contract";

const ipfsToHttp = (u: string) =>
  u.replace(/^ipfs:\/\//, "https://gateway.pinata.cloud/ipfs/");

export default function NftDetail() {
  const { collection, id } = useParams();
  const publicClient = usePublicClient({ chainId: 84532 })!;
  const [nft, setNft] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const tokenId = BigInt(id as string);
        const price = await publicClient.readContract({
          address: CONTRACTS.marketplace,
          abi: CONTRACTS.marketplaceAbi,
          functionName: "listings",
          args: [collection as `0x${string}`, tokenId],
        });

        const uri = await publicClient.readContract({
          address: collection as `0x${string}`,
          abi: CONTRACTS.nftAbi,
          functionName: "tokenURI",
          args: [tokenId],
        });

        const metadata = await fetch(ipfsToHttp(uri as string)).then((r) =>
          r.json()
        );

        setNft({
          collection,
          id: Number(id),
          price: price.price,
          metadata,
        });
      } catch (err) {
        console.error("Failed to load NFT", err);
      }
    })();
  }, [collection, id]);

  if (!nft) return <p className="text-center mt-20 text-muted">Loading NFT…</p>;

  return <BuyCard item={nft} />;
}
