export type PcComponentCategory =
  | 'cpu'
  | 'gpu'
  | 'motherboard'
  | 'ram'
  | 'storage'
  | 'cooler'
  | 'case'
  | 'smps'
  | 'fan';

export interface PcComponentItem {
  id: string;
  category: PcComponentCategory;
  name: string;
  brand: string;
  wattage: number; // Watts drawn under peak load
  priceInr: number; // Estimated Amazon price in INR (₹)
  priceUsd: number; // Estimated price in USD ($)
  performanceScore: number; // 0 to 100 benchmark score
  specsSummary: string;
  description: string;
  imageUrl?: string;
}

export interface CustomPcBuild {
  name: string;
  cpu: PcComponentItem;
  gpu: PcComponentItem;
  motherboard: PcComponentItem;
  ram: PcComponentItem;
  storage: PcComponentItem;
  cooler: PcComponentItem;
  case: PcComponentItem;
  smps: PcComponentItem;
  fans: PcComponentItem[];
}
