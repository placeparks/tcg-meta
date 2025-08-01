"use client";

import { useEffect, useState } from "react";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { useParams, useRouter } from "next/navigation";
import { parseEther } from "viem";
import toast from "react-hot-toast";
import Image from "next/image";
import { CONTRACTS } from "@/lib/contract";
import { Sparkles } from "lucide-react";

/* ─── constants ─── */
const CHAIN_ID = 84532;

const ipfsToHttp = (u: string) =>
  u.replace(/^ipfs:\/\//, "https://gateway.pinata.cloud/ipfs/");

export default function ListingPage() {
  const { nft, id } = useParams();
  const router = useRouter();
  const [price, setPrice] = useState("");
  const [metadata, setMetadata] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { address } = useAccount();
  const publicClient = usePublicClient({ chainId: CHAIN_ID })!;
  const { writeContractAsync } = useWriteContract();

  const tokenId = BigInt(id as string);
  const nftAddr = nft as `0x${string}`;

  const { data: tokenUri } = useReadContract({
    address: nftAddr,
    abi: CONTRACTS.nftAbi,
    functionName: "tokenURI",
    args: [tokenId],
  });

  useEffect(() => {
    if (!tokenUri) return;
    fetch(ipfsToHttp(tokenUri as string))
      .then((res) => res.json())
      .then(setMetadata)
      .catch(() => toast.error("Failed to load metadata"))
      .finally(() => setLoading(false));
  }, [tokenUri]);

  async function listItem() {
    if (!price || isNaN(Number(price))) {
      toast.error("Enter a valid price");
      return;
    }
    if (!address) {
      toast.error("Connect a wallet");
      return;
    }

    try {
      toast.loading("Checking approval…", { id: "tx" });
      const approved = (await publicClient.readContract({
        address: nftAddr,
        abi: CONTRACTS.nftAbi,
        functionName: "isApprovedForAll",
        args: [address, CONTRACTS.marketplace],
      })) as boolean;

      if (!approved) {
        toast.loading("Approving NFT…", { id: "tx" });
        await writeContractAsync({
          address: nftAddr,
          abi: CONTRACTS.nftAbi,
          functionName: "setApprovalForAll",
          args: [CONTRACTS.marketplace, true],
        });
      }

      toast.loading("Listing NFT…", { id: "tx" });
      const hash = await writeContractAsync({
        address: CONTRACTS.marketplace,
        abi: CONTRACTS.marketplaceAbi,
        functionName: "listItem",
        args: [nftAddr, tokenId, parseEther(price)],
      });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Listing reverted");

      toast.dismiss("tx");
      toast.success("NFT listed!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.dismiss("tx");
      toast.error(err?.shortMessage || err.message || "Transaction failed");
    }
  }

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <span className="animate-pulse text-purple-400 text-xl">
          Loading NFT metadata...
        </span>
      </div>
    );

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background gradients */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-pink-900/20" />
        <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl top-1/4 left-1/4 animate-pulse" />
        <div
          className="absolute w-64 h-64 bg-pink-500/20 rounded-full blur-3xl bottom-1/4 right-1/4 animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute w-80 h-80 bg-blue-500/20 rounded-full blur-3xl top-3/4 left-1/2 animate-pulse"
          style={{ animationDelay: "4s" }}
        />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-6">
        <h1 className="text-5xl font-black text-center mb-10 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-transparent bg-clip-text animate-pulse">
          List Your NFT
        </h1>

        <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-lg relative">
          <div className="absolute -inset-1 rounded-3xl blur-xl opacity-25 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 z-[-1]" />

          {metadata?.image && (
            <Image
              src={ipfsToHttp(metadata.image)}
              alt={metadata?.name || "NFT"}
              width={400}
              height={400}
              className="rounded-xl mx-auto border border-purple-500/30 shadow-md"
            />
          )}

          <div className="text-center my-6 space-y-1">
            <h2 className="text-2xl font-bold text-white">{metadata?.name}</h2>
            <p className="text-sm text-zinc-400">Token ID: #{tokenId.toString()}</p>
            <p className="text-xs text-zinc-500">Contract: {nftAddr}</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm mb-1 text-purple-300 font-medium">
              Price in ETH
            </label>
            <input
              type="number"
              placeholder="e.g. 0.05"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-lg bg-zinc-800 px-4 py-2 border border-purple-500/30 text-white focus:outline-none focus:border-pink-500 transition-all duration-200"
            />
          </div>


<button
  onClick={listItem}
  className="w-full py-3 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white font-semibold rounded-full transition duration-300 hover:scale-105 border border-purple-500/30 hover:border-purple-400/70 group"
>
  List NFT
  <div className="w-4 h-4 bg-white/20 rounded-full inline-flex ml-2 group-hover:opacity-100 opacity-0 transition-opacity">
    <Sparkles className="w-2 h-2 text-white m-auto" />
  </div>
</button>
        </div>
      </div>
    </div>
  );
}
