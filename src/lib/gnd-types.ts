/**
 * Type definitions for the GND / ГАНИМЕД node REST API responses.
 * Field names mirror the live upstream API exactly (PascalCase for blocks,
 * snake_case for transactions — that inconsistency is upstream, not ours).
 */

export interface GndEnvelope<T> {
  success: boolean
  data?: T
  error?: string
  code?: number
}

export interface GndHealth {
  status: string
  version: string
  timestamp: string
  network_id: string
  chain_id: number
  subnet_id?: string
}

export interface GndMetrics {
  BlockMetrics: {
    TotalBlocks: number
    BlocksPerMinute: number
    AverageBlockTime: number // ns
    LastBlockTime: string
    BlockSize: number
    GasUsed: number
    GasLimit: number
  }
  TransactionMetrics: {
    TotalTransactions: number
    TransactionsPerMinute: number
    TransactionsPerSecond: number
    PendingTransactions: number
    FailedTransactions: number
    AverageFee: number
    MinFee: number | null
    MaxFee: number | null
    TotalFee: number
    LastMinuteCount: number
    LastHourCount: number
    TypeMetrics: Record<string, {
      Count: number; SuccessCount: number; FailedCount: number
      TotalFee: number | null; AverageFee: number
      MinFee: number | null; MaxFee: number | null
      LastMinuteCount: number; LastHourCount: number
    }>
    StatusMetrics: Record<string, number>
    FeeDistribution: Record<string, number>
  }
  NetworkMetrics: {
    ActivePeers: number; NetworkLatency: number
    BytesReceived: number; BytesSent: number; RequestsPerMinute: number
  }
  PerformanceMetrics: {
    CPUUsage: number; MemoryUsage: number; DiskUsage: number
    DatabaseLatency: number; APIResponseTime: number
  }
  ConsensusMetrics: {
    ValidatorsCount: number; ActiveValidators: number
    ConsensusLatency: number; MissedBlocks: number; ForkCount: number
  }
  Alerts: {
    HighFeeThreshold: number; LowFeeThreshold: number | null
    HighLatencyThreshold: number; HighCPUThreshold: number; HighMemoryThreshold: number
    AlertHistory: unknown[] | null
  }
}

export interface GndTransaction {
  id?: string | number
  block_id: number
  block_number: number
  contract_id: number | null
  data: string
  fee: string
  gas_limit: number
  gas_price: number | string
  hash: string
  is_verified: boolean
  nonce: number
  payload: string
  recipient: string
  sender: string
  signature: string
  status: string
  symbol: string
  timestamp: string
  type: string
  value: string
  sender_public_key?: string
}

export interface GndBlock {
  ID: number; Hash: string; PrevHash: string; MerkleRoot: string; StateRoot: string
  Timestamp: string; Height: number; Version: number; Size: number
  TxCount: number; GasUsed: number; GasLimit: number; Difficulty: number
  Nonce: number; Miner: string; Reward: number; ExtraData: string | null
  CreatedAt: string; UpdatedAt: string; Status: string; ParentID: number | null
  IsOrphaned: boolean; IsFinalized: boolean; Index: number
  Consensus: string; Header: unknown; Transactions: GndTransaction[]
}

export interface GndTransactionsList { list: GndTransaction[]; total: number }
export interface GndMempool { size: number; pending_hashes: string[] }

export interface GndWalletBalanceEntry {
  token_address: string; balance: string; standard: string
  symbol: string; name: string; decimals: number; is_verified: boolean; logo_url?: string
}
export interface GndWalletBalance { address: string; balances: GndWalletBalanceEntry[] }

export interface GndCoinBalance { symbol: string; owner: string; balance: string }
export interface GndCoinSupply {
  symbol: string; name: string; decimals: number
  total_supply: string; circulating_supply: string
}

export interface GndContract {
  ID: number; Address: string; Creator: string; Name: string; Symbol: string
  Owner: string; Code: string; Bytecode: string; ABI: string | null
  Type: string; Standard: string; Description: string; Version: string; Status: string
  BlockID: number; TxID: number; GasLimit: number; GasUsed: number; Value: string
  Data: unknown; CreatedAt: string; UpdatedAt: string; IsVerified: boolean
  SourceCode: string; Compiler: string; Optimized: boolean; Runs: number
  License: string; Metadata: unknown; Params: unknown; MetadataCID: string
}

export interface GndContractView {
  address: string; source_code: string; abi: unknown[]
  view_functions: string[] | null; write_functions: string[] | null; compiler: string
}

export interface GndContractState {
  name: string; symbol: string; owner: string; decimals: number
  total_supply: string; balances: Record<string, string>
}

export interface GndTokenBalance { address: string; owner: string; balance: string }

export interface NativeCoinInfo {
  symbol: string; name: string; decimals: number
  totalSupplyWei: string; circulatingSupplyWei: string
  totalSupply: number; circulatingSupply: number
  contractAddress: string; role: string
}

export const NATIVE_COINS: NativeCoinInfo[] = [
  {
    symbol: 'GND', name: 'Ganymede Coin', decimals: 18,
    totalSupplyWei: '1000000000000000000000000000',
    circulatingSupplyWei: '100000000000000000000000000',
    totalSupply: 1_000_000_000, circulatingSupply: 100_000_000,
    contractAddress: 'GNDct27a7694c5b1e2e4b12f75c07cdc6b1ac',
    role: 'Utility (gas, staking, DeFi)',
  },
  {
    symbol: 'GANI', name: 'Ganymede Governance', decimals: 6,
    totalSupplyWei: '100000000000000', circulatingSupplyWei: '20000000000000',
    totalSupply: 100_000_000, circulatingSupply: 20_000_000,
    contractAddress: 'GNDct0aae549065d0f0b67c101cf0651ffd81',
    role: 'Governance (DAO voting)',
  },
]

export const NETWORK_INFO = {
  name: 'ГАНИМЕД', nameEn: 'GANIMED', networkId: 'ganimed-testnet',
  chainId: 1, consensus: 'PoSA (PoA + PoS)', blockTime: '20s',
  apiBase: 'https://main-node.gnd-net.com/api/v1',
  explorerBase: 'https://scan.gnd-net.com',
  ecosystem: 'НЕКСУС / NEXUS', standard: 'GND-st1',
  vms: 'EVM + WASM + MoveVM', crypto: 'GOST 34.10/11/12 + secp256k1',
  blockTimeTargetMs: 20_000,
} as const
