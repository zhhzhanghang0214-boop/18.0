import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NavBar } from '../components/NavBar';
import { getDevices, updateDeviceStatus } from '../services/storage';
import { FlowerPot } from '../types';
import { Plus, Battery, Droplets, Thermometer, CloudRain, Download, X } from 'lucide-react';
import { fetchDeviceData } from '../services/api';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState<FlowerPot[]>([]);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    refreshData();
    
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const refreshData = async () => {
    const localDevices = getDevices();
    setDevices(localDevices);
    
    const updatedDevices = [...localDevices];
    let hasUpdates = false;

    for (let i = 0; i < updatedDevices.length; i++) {
      const device = updatedDevices[i];
      try {
        const newData = await fetchDeviceData(device.id);
        const updatedDevice = { ...device, ...newData, lastUpdated: Date.now() };
        updatedDevices[i] = updatedDevice;
        updateDeviceStatus(device.id, newData);
        hasUpdates = true;
      } catch (e) {
        console.error(e);
      }
    }

    if (hasUpdates) {
      setDevices(updatedDevices);
    }
  };

  const getStatus = (device: FlowerPot) => {
    const { battery, waterLevel, temperature } = device;
    if (waterLevel <= 20) return { text: '水量不足', className: 'text-red-600 bg-red-100 border-red-200' };
    if (battery <= 20) return { text: '电量不足', className: 'text-red-600 bg-red-100 border-red-200' };
    if (temperature < 8) return { text: '低温', className: 'text-blue-600 bg-blue-100 border-blue-200' };
    if (temperature >= 35) return { text: '高温', className: 'text-orange-600 bg-orange-100 border-orange-200' };
    return { text: '正常', className: 'text-green-700 bg-green-100 border-green-200' };
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstall(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      <NavBar title="我的花园" />

      {/* PWA Install Banner */}
      {showInstall && (
        <div className="bg-blue-600 text-white p-3 flex justify-between items-center px-4 shadow-md sticky top-0 z-40">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Download className="w-5 h-5" />
            <span>添加到桌面，使用更方便</span>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleInstallClick}
              className="bg-white text-blue-600 px-3 py-1 rounded-full text-xs font-bold"
            >
              安装
            </button>
            <button onClick={() => setShowInstall(false)}>
              <X className="w-5 h-5 text-blue-200" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        {devices.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
             <p className="mb-4">还没有添加花盆设备</p>
          </div>
        ) : (
          <div className="space-y-4">
            {devices.map(device => {
              const status = getStatus(device);
              return (
                <div 
                  key={device.id}
                  onClick={() => navigate(`/detail/${device.id}`)}
                  className="rounded-2xl border border-gray-100 p-3 shadow-sm active:scale-[0.98] transition-all bg-white cursor-pointer flex gap-4"
                >
                  {/* Image Section */}
                  <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 border border-gray-100">
                    <img 
                      src={device.imageUrl || "https://images.unsplash.com/photo-1459156212016-c812468e2115?auto=format&fit=crop&q=80&w=200&h=200"} 
                      alt={device.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info Section */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-base text-gray-800 truncate pr-2">{device.name}</h3>
                      <span className={`flex-shrink-0 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 ${status.className}`}>
                        {status.text}
                      </span>
                    </div>
                    
                    {/* Compact Grid */}
                    <div className="grid grid-cols-4 gap-1 mt-2">
                      <div className="flex flex-col items-center">
                         <span className={`text-[10px] flex items-center gap-0.5 ${device.battery <= 20 ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                           <Battery className="w-3 h-3" />
                         </span>
                         <span className="text-xs font-medium text-gray-700">{device.battery}%</span>
                      </div>
                      <div className="flex flex-col items-center">
                         <span className="text-[10px] flex items-center gap-0.5 text-gray-500">
                           <CloudRain className="w-3 h-3 text-amber-600" />
                         </span>
                         <span className="text-xs font-medium text-gray-700">{device.soilMoisture}%</span>
                      </div>
                      <div className="flex flex-col items-center">
                         <span className={`text-[10px] flex items-center gap-0.5 ${device.waterLevel <= 20 ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                           <Droplets className="w-3 h-3 text-blue-500" />
                         </span>
                         <span className="text-xs font-medium text-gray-700">{device.waterLevel}%</span>
                      </div>
                      <div className="flex flex-col items-center">
                         <span className={`text-[10px] flex items-center gap-0.5 ${device.temperature >= 35 ? 'text-orange-500' : device.temperature < 8 ? 'text-blue-500' : 'text-gray-500'}`}>
                           <Thermometer className="w-3 h-3" />
                         </span>
                         <span className="text-xs font-medium text-gray-700">{device.temperature}°</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Device Button - Dashed style, flows with content */}
        <button 
          onClick={() => navigate('/scanner')}
          className="w-full mt-4 border-2 border-dashed border-gray-300 text-gray-400 font-bold py-4 rounded-2xl hover:bg-gray-50 hover:border-gray-400 hover:text-gray-500 flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" />
          添加新设备
        </button>
        
        {/* Bottom padding for scrolling */}
        <div className="h-8"></div>
      </div>
    </div>
  );
};