"use client"

import { useReadContract } from "wagmi"
import { useEffect, useState } from "react"
import Image from "next/image"
import { CONTRACTS } from "@/lib/contract"
import Link from "next/link"
import { formatEther } from "viem"
import { Sparkles, Eye, Heart, ShoppingCart, Zap, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const ipfsToHttp = (u: string) =>
  u.startsWith("http") ? u : u.replace(/^ipfs:\/\//, "https://gateway.pinata.cloud/ipfs/")

interface Props {
  collection: `0x${string}`
  id: bigint
}

export default function NFTCard({ collection, id }: Props) {
  const [img, setImg] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  const { data: tokenUri } = useReadContract({
    address: collection,
    abi: [
      {
        name: "tokenURI",
        type: "function",
        stateMutability: "view",
        inputs: [{ type: "uint256" }],
        outputs: [{ type: "string" }],
      },
    ],
    functionName: "tokenURI",
    args: [id],
  })

  useEffect(() => {
    if (!tokenUri) return
    ;(async () => {
      try {
        const meta = await fetch(ipfsToHttp(tokenUri as string)).then((r) => r.json())
        setImg(ipfsToHttp(meta?.image))
      } catch {
        setImg(null)
      } finally {
        setLoading(false)
      }
    })()
  }, [tokenUri])

  const { data: listing } = useReadContract({
    address: CONTRACTS.marketplace,
    abi: CONTRACTS.marketplaceAbi,
    functionName: "listings",
    args: [collection, id],
  })

  const isListed = listing && listing.price > 0n
  const price = isListed ? formatEther(listing.price) : null

  return (
    <div
      className="group relative overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-3xl hover:border-white/40 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />

      {/* NFT Image */}
      <div className="relative overflow-hidden rounded-t-3xl">
        <div className="relative pb-[100%]">
          {img ? (
            <Image
              src={img || "/placeholder.svg"}
              alt={`NFT #${id}`}
              fill
              sizes="(max-width:768px) 100vw, 33vw"
              className={`object-cover group-hover:scale-110 transition-all duration-700 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImg(`/placeholder.svg?height=400&width=400&query=${encodeURIComponent(`NFT #${id} digital art`)}`)
                setImageLoaded(true)
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              {loading ? (
                <div className="flex flex-col items-center space-y-3">
                  <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                  <span className="text-sm text-gray-300 font-medium">Loading...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm text-gray-400">No image</span>
                </div>
              )}
            </div>
          )}

          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex items-center space-x-2">
            <Badge className="bg-black/50 backdrop-blur-xl border border-white/20 text-white text-xs px-2 py-1">
              #{id.toString()}
            </Badge>
            {isListed && (
              <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-black font-bold text-xs px-2 py-1">
                FOR SALE
              </Badge>
            )}
          </div>

          {/* Floating action buttons */}
          <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
            <div className="bg-black/50 backdrop-blur-xl border border-white/20 rounded-full p-2 hover:bg-black/70 transition-colors cursor-pointer">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div
              className="bg-black/50 backdrop-blur-xl border border-white/20 rounded-full p-2 hover:bg-black/70 transition-colors cursor-pointer"
              style={{ transitionDelay: "0.1s" }}
            >
              <Eye className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Sparkle effects */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <Sparkles className="absolute top-1/4 left-1/4 w-3 h-3 text-purple-400 animate-pulse" />
            <Sparkles
              className="absolute top-3/4 right-1/4 w-2 h-2 text-pink-400 animate-pulse"
              style={{ animationDelay: "0.5s" }}
            />
            <Sparkles
              className="absolute top-1/2 right-1/3 w-2 h-2 text-blue-400 animate-pulse"
              style={{ animationDelay: "1s" }}
            />
          </div>

          {/* Loading skeleton overlay */}
          {!imageLoaded && img && (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 animate-pulse flex items-center justify-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-spin">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 p-4">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">NFT #{id.toString()}</h3>
              <p className="text-xs text-gray-400">Digital Asset</p>
            </div>
          </div>

          <div className="text-right">
            {isListed ? (
              <div className="flex flex-col items-end">
                <span className="text-xs text-gray-400 mb-1">Price</span>
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {price} ETH
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-end">
                <span className="text-xs text-gray-500">Status</span>
                <span className="text-xs text-gray-400">Not Listed</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-3 border-t border-white/10">
          {isListed ? (
            <Link
              href={`/${collection}/${id.toString()}`}
              className="group/btn w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white font-semibold py-2.5 px-4 rounded-full transition-all duration-300 hover:scale-105"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Buy Now</span>
              <div className="w-4 h-4 bg-white/20 rounded-full flex items-center justify-center opacity-0 group-hover/btn:opacity-100 transition-opacity">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            </Link>
          ) : (
            <div className="w-full flex items-center justify-center space-x-2 bg-white/5 backdrop-blur-xl border border-white/20 text-gray-400 font-medium py-2.5 px-4 rounded-full">
              <span>Not For Sale</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Eye className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-xs text-gray-400">Views</span>
            </div>

            <div className="flex items-center space-x-1">
              <div className="w-5 h-5 bg-gradient-to-r from-pink-500 to-blue-500 rounded-full flex items-center justify-center">
                <Heart className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-xs text-gray-400">Likes</span>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-green-400 font-medium">Live</span>
          </div>
        </div>
      </div>

      {/* Hover glow effect */}
      <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 blur-xl" />
      </div>
    </div>
  )
}
