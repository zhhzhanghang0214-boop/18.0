import { FlowerPot } from '../types';
import { DEFAULT_PREVIEW_VALUE } from '../constants';

const KEY_DEVICES = 'flowerpot_devices';

// A simple placeholder image for plants
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1459156212016-c812468e2115?auto=format&fit=crop&q=80&w=300&h=300";

export const getDevices = (): FlowerPot[] => {
  try {
    const data = localStorage.getItem(KEY_DEVICES);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load devices", e);
    return [];
  }
};

export const saveDevice = (id: string): FlowerPot => {
  const devices = getDevices();
  const existing = devices.find(d => d.id === id);
  if (existing) return existing;

  const newDevice: FlowerPot = {
    id,
    name: `智能花盆 ${id.substring(0, 4)}`,
    imageUrl: DEFAULT_IMAGE,
    battery: DEFAULT_PREVIEW_VALUE,
    waterLevel: DEFAULT_PREVIEW_VALUE,
    soilMoisture: DEFAULT_PREVIEW_VALUE,
    temperature: DEFAULT_PREVIEW_VALUE,
    lastUpdated: Date.now(),
  };

  devices.push(newDevice);
  localStorage.setItem(KEY_DEVICES, JSON.stringify(devices));
  return newDevice;
};

export const updateDeviceStatus = (id: string, updates: Partial<FlowerPot>) => {
  const devices = getDevices();
  const index = devices.findIndex(d => d.id === id);
  if (index !== -1) {
    devices[index] = { ...devices[index], ...updates, lastUpdated: Date.now() };
    localStorage.setItem(KEY_DEVICES, JSON.stringify(devices));
  }
};

export const updateDeviceName = (id: string, name: string) => {
  const devices = getDevices();
  const index = devices.findIndex(d => d.id === id);
  if (index !== -1) {
    devices[index] = { ...devices[index], name, lastUpdated: Date.now() };
    localStorage.setItem(KEY_DEVICES, JSON.stringify(devices));
  }
};

export const updateDeviceImage = (id: string, imageUrl: string) => {
  const devices = getDevices();
  const index = devices.findIndex(d => d.id === id);
  if (index !== -1) {
    devices[index] = { ...devices[index], imageUrl, lastUpdated: Date.now() };
    try {
      localStorage.setItem(KEY_DEVICES, JSON.stringify(devices));
    } catch (e) {
      console.error("Storage full or error", e);
      alert("图片太大，无法保存，请重试");
    }
  }
};