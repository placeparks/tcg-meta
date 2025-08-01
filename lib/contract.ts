
import type { Abi } from "viem";

export const CONTRACTS = {
  factory:      "0x1FCB9649D16e535BbFCb0CeA08270ecB6f303ba7" as const,
  marketplace:  "0x0706834df4161aEfF9FF61B2dA2A7B80EFf1b736" as const,

  factoryAbi: [
    {
      name: "getAllCollections",
      type: "function",
      stateMutability: "view",
      inputs: [],
      outputs: [{ type: "address[]" }],
    },
  ] as const satisfies Abi,

  nftAbi: [
    /* ─── basic reads ─── */
   { name: "ownerOf",           type: "function", stateMutability: "view", inputs: [{ type: "uint256" }], outputs: [{ type: "address" }] },

    { name: "tokenIdCounter", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
    { name: "balanceOf",      type: "function", stateMutability: "view", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }] },
    { name: "name",           type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "string"  }] },
        { name: "symbol",           type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "string"  }] },

    { name: "tokenURI",       type: "function", stateMutability: "view", inputs: [{ type: "uint256" }], outputs: [{ type: "string"  }] },
{
  "name": "totalSupply",
  "type": "function",
  "stateMutability": "view",
  "inputs": [],
  "outputs": [{ "type": "uint256" }]
},
{ name: "tokensOfOwner", type: "function", stateMutability: "view",
  inputs: [{ type: "address" }], outputs: [{ type: "uint256[]" }] },

    {
      name: "isApprovedForAll",
      type: "function",
      stateMutability: "view",
      inputs: [
        { name: "owner",    type: "address" },
        { name: "operator", type: "address" },
      ],
      outputs: [{ type: "bool" }],
    },

    {
      name: "setApprovalForAll",
      type: "function",
      stateMutability: "nonpayable",
      inputs: [
        { name: "operator", type: "address" },
        { name: "approved", type: "bool"    },
      ],
      outputs: [],
    },
  ] as const satisfies Abi,

  marketplaceAbi: [
    {
      name: "listings",
      type: "function",
      stateMutability: "view",
      inputs: [
        { type: "address" },
        { type: "uint256" },
      ],
      outputs: [
        {
          type: "tuple",
          components: [
            { name: "seller", type: "address" },
            { name: "price",  type: "uint96"  },
          ],
        },
      ],
    },
    {
  name: "cancelListing",
  type: "function",
  stateMutability: "nonpayable",
  inputs: [
    { type: "address" },
    { type: "uint256" },
  ],
  outputs: [],
},

    {
      name: "buy",
      type: "function",
      stateMutability: "payable",
      inputs: [
        { type: "address" },
        { type: "uint256" },
      ],
      outputs: [],
    },
    {
      name: "listItem",
      type: "function",
      stateMutability: "nonpayable",
      inputs: [
        { type: "address" },
        { type: "uint256" },
        { type: "uint96"  },
      ],
      outputs: [],
    },
  ] as const satisfies Abi,


    /* ─── helpers ─── */
  imageGateway: (collection: string, id: bigint | number) =>
    `https://gateway.pinata.cloud/ipfs/${collection}_${id}.png`,

  collectionPreview: (_collection: string) => "/cardifyN.png",

} as const;       

