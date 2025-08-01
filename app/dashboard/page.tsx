"use client";

import { usePrivy } from "@privy-io/react-auth";
import {
  useAccount,
  useReadContract,
  useReadContracts,
  usePublicClient,
} from "wagmi";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import NFTCard       from "@/components/NFTCard";
import { CONTRACTS } from "@/lib/contract";

/* ─── constants ─── */
const CHAIN_ID    = 84532;                               // Base Sepolia
const ALCHEMY_KEY = process.env.NEXT_PUBLIC_ALCHEMY_KEY!;
const ALCHEMY_URL = `https://base-sepolia.g.alchemy.com/nft/v3/${ALCHEMY_KEY}/getNFTsForOwner`;

export default function Dashboard() {
  /* wallets */
  const { ready }    = usePrivy();
  const { address }  = useAccount();
  const client       = usePublicClient({ chainId: CHAIN_ID })!;

  /* state */
  const [busy,  setBusy]  = useState(true);
  const [owned, setOwned] = useState<
    { collection: `0x${string}`; name: string; ids: bigint[] }[]
  >([]);

  /* factory → collections */
  const { data: collections = [], isPending: colLoading } = useReadContract({
    address: CONTRACTS.factory as `0x${string}`,
    abi:     CONTRACTS.factoryAbi,
    functionName: "getAllCollections",
    query: { enabled: !!address },
  });

  /* names */
  const nameCalls = (collections as `0x${string}`[]).map(addr => ({
    address: addr,
    abi:     CONTRACTS.nftAbi,
    functionName: "name",
  }));
  const { data: names = [] } = useReadContracts({
    allowFailure: true,
    contracts: nameCalls,
    query: { enabled: collections.length > 0 },
  });

  /* Alchemy + on-chain fallback */
  useEffect(() => {
    if (!ready || !address || collections.length === 0) return;

    const load = async () => {
      setBusy(true);

      /* ---------- 1️⃣ Alchemy ---------- */
      let nfts: any[] = [];
      try {
        const url = new URL(ALCHEMY_URL);
        url.searchParams.append("owner", address);
        collections.forEach(c =>
          url.searchParams.append("contractAddresses[]", c as string)
        );
        const json = await fetch(url.toString()).then(r => r.json());
        nfts = json.ownedNfts ?? [];
      } catch (_) {
        /* network / quota failure → fall through to on-chain */
      }

      /* ---------- 2️⃣ on-chain fallback ---------- */
      if (nfts.length === 0) {
        const promises = (collections as `0x${string}`[]).map(async c => {
          try {
            const ids = (await client.readContract({
              address: c,
              abi:     CONTRACTS.nftAbi,
              functionName: "tokensOfOwner",   // ERC721AQueryable
              args: [address],
            })) as bigint[];
            return { collection: c, ids };
          } catch {
            return { collection: c, ids: [] };
          }
        });
        const arr = await Promise.all(promises);
        nfts = arr.flatMap(({ collection, ids }) =>
          ids.map(id => ({
            contractAddress: collection,
            tokenId: id,
          }))
        );
      }

      /* regroup */
      const map: Record<string, bigint[]> = {};
      nfts.forEach(nft => {
        const coll = (nft.contract?.address ?? nft.contractAddress)?.toLowerCase();
        if (!coll) return;
        const id   = BigInt(nft.tokenId ?? "0");
        (map[coll] ??= []).push(id);
      });

      /* stitch names */
      const result = Object.entries(map).map(([coll, ids]) => {
        const idx = (collections as string[]).findIndex(
          c => c.toLowerCase() === coll
        );
        const name =
          idx >= 0 &&
          names[idx] &&
          names[idx].status === "success"
            ? (names[idx]!.result as string)
            : `Collection ${coll.slice(2, 6)}`;

        return { collection: coll as `0x${string}`, name, ids };
      });

      setOwned(result);
      setBusy(false);
    };

    load();
  }, [ready, address, collections, names, client]);

  /* loading composite */
  const loading = !ready || colLoading || busy;

  /* ─── UI states ─── */
  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 size={32} className="animate-spin text-mint" />
      </div>
    );

  if (!address)
    return (
      <p className="text-center mt-12 text-zinc-400">
        🔗 Connect your wallet to view NFTs.
      </p>
    );

  if (owned.length === 0)
    return (
      <p className="text-center mt-12 text-zinc-400">
        😢 No Cardify NFTs owned yet.
      </p>
    );

  /* main render */
  return (
    <div className="px-6 md:px-10 py-8 space-y-12">
      <h1 className="text-3xl font-playfair font-bold text-zinc-400">
        Cardify NFTs
      </h1>

      {owned.map(({ collection, ids, name }) => (
        <section key={collection} className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-playfair text-2xl font-bold">{name}</h2>
              <span className="text-zinc-400 text-sm">({ids.length} owned)</span>
            </div>
            <p className="text-xs text-zinc-500 font-mono mt-1">{collection}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ids.map(id => (
              <Link
                key={`${collection}-${id}`}
                href={`/list/${collection}/${id.toString()}`}
                className="block"
              >
                <NFTCard collection={collection} id={id} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}



