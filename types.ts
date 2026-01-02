export interface FlowerPot {
  id: string;
  name: string; // e.g., "我的花盆 1"
  battery: number; // %
  waterLevel: number; // %
  soilMoisture: number; // %
  temperature: number; // Celsius
  lastUpdated: number;
}

export interface PotSettings {
  startHumidity: number; // 0-80
  stopHumidity: number; // 10-95
  autoStop: boolean;
  waterAmount: number; // 5-20 ml
  ledEnabled: boolean;
}

export interface HistoryPoint {
  timestamp: string;
  value: number;
}
