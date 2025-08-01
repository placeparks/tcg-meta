// components/BuyCard.tsx

"use client";
import { useState } from "react";
import { useAccount, useWriteContract } from "wagmi";
import { formatEther } from "viem";
import { CONTRACTS } from "@/lib/contract";
import Image from "next/image";
import toast from "react-hot-toast";

const ipfsToHttp = (u: string) =>
  u.replace(/^ipfs:\/\//, "https://gateway.pinata.cloud/ipfs/");

export default function BuyCard({ item }: { item: any }) {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  async function handleBuy() {
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.marketplace,
        abi: CONTRACTS.marketplaceAbi,
        functionName: "buy",
        args: [item.collection, BigInt(item.id)],
        value: item.price,
      });
      toast.success("NFT purchased!");
    } catch (err: any) {
      toast.error(err?.shortMessage || "Buy failed");
    }
  }

  return (
    <div className="bg-[#1a1a1a] p-4 rounded-xl text-white shadow max-w-md mx-auto mt-10">
      {item.metadata?.image && (
        <Image
          src={ipfsToHttp(item.metadata.image)}
          alt={item.metadata?.name}
          width={400}
          height={400}
          className="rounded-lg mb-4"
        />
      )}
      <h2 className="text-lg font-semibold">{item.metadata?.name}</h2>
      <p className="text-sm text-zinc-400">Token #{item.id}</p>
      <p className="text-sm text-zinc-400 mb-3">
        Price: {formatEther(item.price)} ETH
      </p>

      <button
        onClick={handleBuy}
        className="w-full py-2 bg-white text-black rounded-lg font-semibold hover:opacity-90"
      >
        Buy
      </button>
    </div>
  );
}