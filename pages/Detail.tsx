import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { NavBar } from '../components/NavBar';
import { getDevices } from '../services/storage';
import { FlowerPot, HistoryPoint } from '../types';
import { Battery, Droplets, Thermometer, CloudRain, Settings as SettingsIcon, List, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DEFAULT_PREVIEW_VALUE } from '../constants';

type TabType = 'battery' | 'water' | 'soil' | 'temp';

// Helper: Map tailwind text colors to hex for SVG stroke
const getColorHex = (c: string) => {
  if (c.includes('green')) return '#22c55e';
  if (c.includes('blue')) return '#3b82f6';
  if (c.includes('amber')) return '#d97706';
  if (c.includes('orange')) return '#f97316';
  return '#6b7280';
};

// Helper Component: Circular Progress (Restored to w-20 / 80px)
const CircleProgress: React.FC<{ value: number; color: string; icon: any }> = ({ value, color, icon: Icon }) => {
  // Size: w-20 (80px) -> center 40, radius 36
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const strokeColor = getColorHex(color);

  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90">
        {/* Background Circle */}
        <circle
          cx="40"
          cy="40"
          r={radius}
          stroke="#f3f4f6"
          strokeWidth="6"
          fill="transparent"
        />
        {/* Progress Circle */}
        <circle
          cx="40"
          cy="40"
          r={radius}
          stroke={strokeColor}
          strokeWidth="6"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-0.5">
        <span className={`text-lg font-bold ${color.replace('text-', 'text-')}`}>{value}</span>
        <span className="text-[10px] text-gray-400 leading-none">%</span>
      </div>
    </div>
  );
};

// Circle for Temperature
const TempCircle: React.FC<{ value: number; color: string }> = ({ value, color }) => {
   return (
    <div className={`w-20 h-20 rounded-full border-[6px] flex flex-col items-center justify-center ${color.replace('text-', 'border-').replace('600', '100').replace('500', '100')}`}>
       <span className={`text-xl font-bold ${color}`}>{value}°</span>
       <span className="text-[10px] text-gray-400 leading-none">温度</span>
    </div>
   );
};

export const Detail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [device, setDevice] = useState<FlowerPot | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('water');
  const [viewMode, setViewMode] = useState<'chart' | 'list'>('chart');
  const [historyData, setHistoryData] = useState<HistoryPoint[]>([]);

  useEffect(() => {
    const devices = getDevices();
    const current = devices.find(d => d.id === id);
    if (current) {
      setDevice(current);
      generateMockHistory();
    } else {
      navigate('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, activeTab]);

  const generateMockHistory = () => {
    const data: HistoryPoint[] = [];
    const now = new Date();
    for (let i = 9; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000); 
      data.push({
        timestamp: `${time.getHours()}:00`,
        value: DEFAULT_PREVIEW_VALUE + Math.floor(Math.random() * 10 - 5)
      });
    }
    setHistoryData(data);
  };

  if (!device) return null;

  const tabs = [
    { key: 'battery', label: '电量', icon: Battery, value: device.battery, color: 'text-green-500' },
    { key: 'water', label: '水量', icon: Droplets, value: device.waterLevel, color: 'text-blue-500' },
    { key: 'soil', label: '土壤', icon: CloudRain, value: device.soilMoisture, color: 'text-amber-600' },
    { key: 'temp', label: '温度', icon: Thermometer, value: device.temperature, color: 'text-orange-500' },
  ];

  const currentTab = tabs.find(t => t.key === activeTab)!;
  const chartColor = getColorHex(currentTab.color);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <NavBar title={device.name} showBack />

      <div className="flex-1 overflow-y-auto">
        {/* 
          Square Grid Layout 
          - Increased padding (px-10) to force the columns to be narrower.
          - Since aspect-ratio is square, narrower columns = shorter height.
          - This pulls the history section up.
        */}
        <div className="grid grid-cols-2 gap-3 px-10 py-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabType)}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all duration-300 ${
                  isActive 
                    ? 'bg-white shadow-lg ring-1 ring-offset-0 ' + tab.color.replace('text-', 'ring-')
                    : 'bg-white shadow-sm border border-gray-100'
                }`}
              >
                <div className="mb-1">
                   {tab.key === 'temp' ? (
                      <TempCircle value={tab.value} color={tab.color} />
                   ) : (
                      <CircleProgress value={tab.value} color={tab.color} icon={tab.icon} />
                   )}
                </div>
                
                <div className="flex items-center gap-1">
                  <tab.icon className={`w-3.5 h-3.5 ${tab.color}`} />
                  <span className={`text-xs font-bold ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>
                    {tab.label}
                  </span>
                </div>
                
                {isActive && (
                   <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${tab.color.replace('text-', 'bg-')}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* History Section - Moved up due to smaller grid above */}
        <div className="bg-white mx-4 mb-4 p-5 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
              <Activity className="w-4 h-4 text-gray-600" />
              {currentTab.label}记录
            </h3>
            <button 
              onClick={() => setViewMode(viewMode === 'chart' ? 'list' : 'chart')}
              className="text-xs bg-gray-100 px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-gray-200 transition-colors font-medium text-gray-600"
            >
              {viewMode === 'chart' ? <List className="w-3 h-3"/> : <Activity className="w-3 h-3"/>}
              {viewMode === 'chart' ? '列表' : '图表'}
            </button>
          </div>

          <div className="h-56 w-full">
            {viewMode === 'chart' ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColor} stopOpacity={0.15}/>
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="timestamp" 
                    tick={{fontSize: 10, fill: '#9ca3af'}} 
                    stroke="#e5e7eb" 
                    axisLine={false} 
                    tickLine={false} 
                    dy={10}
                  />
                  <YAxis 
                    tick={{fontSize: 10, fill: '#9ca3af'}} 
                    stroke="#e5e7eb" 
                    axisLine={false} 
                    tickLine={false} 
                    domain={['auto', 'auto']} 
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: '12px' }}
                    cursor={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke={chartColor} 
                    strokeWidth={3} 
                    dot={{fill: chartColor, r: 3, strokeWidth: 2, stroke: '#fff'}} 
                    activeDot={{r: 6, strokeWidth: 0, fill: chartColor}} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full overflow-y-auto pr-1 custom-scrollbar">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-gray-400 uppercase bg-gray-50 sticky top-0">
                     <tr>
                       <th className="px-4 py-2 rounded-l-lg font-medium">时间</th>
                       <th className="px-4 py-2 rounded-r-lg text-right font-medium">数值</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                     {historyData.map((point, idx) => (
                       <tr key={idx}>
                         <td className="px-4 py-3 font-medium text-gray-600">{point.timestamp}</td>
                         <td className="px-4 py-3 text-gray-800 font-mono font-bold text-right">{point.value}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <button
          onClick={() => navigate(`/settings/${id}`)}
          className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <SettingsIcon className="w-5 h-5" />
          设置花盆参数
        </button>
      </div>
    </div>
  );
};