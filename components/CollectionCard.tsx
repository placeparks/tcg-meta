"use client"

import Image from "next/image"
import Link from "next/link"
import { useCollectionMeta } from "@/hooks/useCollectionMeta"
import { ArrowRight, Sparkles, Eye, Heart } from "lucide-react"
import { useState } from "react"

interface Props {
  address: string
  preview: string
}

export default function CollectionCard({ address, preview }: Props) {
  const { name, symbol } = useCollectionMeta(address as `0x${string}`)
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  return (
    <Link
      href={`/${address}`}
      className="group block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-3xl hover:border-white/40 transition-all duration-500 group-hover:scale-[1.02] group-hover:shadow-2xl group-hover:shadow-purple-500/20">
        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />

        {/* Hero image */}
        <div className="relative overflow-hidden rounded-t-3xl">
          <div className="relative pb-[75%]">
            <Image
              src={
                preview ||
                `/cardifyN.png?height=400&width=400&query=${encodeURIComponent(`NFT collection ${name || "artwork"}`)}`
              }
              alt={name || "NFT Collection"}
              fill
              className={`object-cover group-hover:scale-110 transition-all duration-700 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = `/cardifyN.png?height=400&width=400&query=${encodeURIComponent(`NFT collection ${name || "digital art"}`)}`
                setImageLoaded(true)
              }}
            />

            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div
              className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"
              style={{ transitionDelay: "0.1s" }}
            >
              <div className="bg-black/50 backdrop-blur-xl border border-white/20 rounded-full px-3 py-1 flex items-center space-x-1">
                <Eye className="w-3 h-3 text-purple-400" />
                <span className="text-xs text-white font-medium">Live</span>
              </div>
            </div>

            {/* Sparkle effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <Sparkles className="absolute top-1/4 left-1/4 w-4 h-4 text-purple-400 animate-pulse" />
              <Sparkles
                className="absolute top-3/4 right-1/4 w-3 h-3 text-pink-400 animate-pulse"
                style={{ animationDelay: "0.5s" }}
              />
              <Sparkles
                className="absolute top-1/2 right-1/3 w-2 h-2 text-blue-400 animate-pulse"
                style={{ animationDelay: "1s" }}
              />
            </div>

            {/* Loading skeleton */}
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 animate-pulse flex items-center justify-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-spin">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all duration-300">
                {name || "Unnamed Collection"}
              </h3>
              <div className="flex items-center space-x-2">
                <p className="text-sm text-gray-400 uppercase tracking-wider font-medium">{symbol || "SYMBOL"}</p>
                <div className="w-1 h-1 bg-gray-600 rounded-full" />
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-xs text-green-400 font-medium">Active</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-white/20 rounded-full group-hover:border-white/40 transition-all duration-300">
              <ArrowRight
                className={`w-5 h-5 text-white transition-all duration-300 ${
                  isHovered ? "translate-x-1 text-purple-400" : ""
                }`}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Eye className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm text-gray-400">View</span>
              </div>

            
            </div>

            <div className="text-xs text-gray-500 font-mono">
              {address.slice(0, 6)}...{address.slice(-4)}
            </div>
          </div>
        </div>

        {/* Hover glow effect */}
        <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 blur-xl" />
        </div>
      </div>
    </Link>
  )
}
