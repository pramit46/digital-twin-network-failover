
import React from 'react';
import { Router, User, RouterStatus } from '../types';

interface NetworkVisualizerProps {
  routers: Router[];
  users: User[];
  onRouterSelect: (routerId: string) => void;
  selectedRouterId: string | null;
}

const STATUS_COLORS: Record<RouterStatus, { bg: string; border: string; text: string; shadow:string }> = {
  UP: { bg: 'bg-blue-500/20', border: 'border-blue-400', text: 'text-blue-300', shadow: 'shadow-blue-500/50' },
  DOWN: { bg: 'bg-red-500/20', border: 'border-red-400', text: 'text-red-300', shadow: 'shadow-red-500/50' },
  UNHEALTHY: { bg: 'bg-yellow-500/20', border: 'border-yellow-400', text: 'text-yellow-300', shadow: 'shadow-yellow-500/50' },
};

export const NetworkVisualizer: React.FC<NetworkVisualizerProps> = ({ routers, users, onRouterSelect, selectedRouterId }) => {
  const routerMap = new Map<string, Router>(routers.map(r => [r.id, r]));

  return (
    <div className="relative w-full h-[500px] bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden backdrop-blur-sm">
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(107, 114, 128, 0.2)" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {users.map(user => {
          const connectedRouter = user.connectedRouterId ? routerMap.get(user.connectedRouterId) : null;
          if (!connectedRouter) return null;

          const routerStatus = connectedRouter.status;
          let lineColor = 'stroke-gray-500';
          if(routerStatus === 'UNHEALTHY') lineColor = 'stroke-yellow-500/50';
          if(routerStatus === 'DOWN') lineColor = 'stroke-red-500/50';

          return (
            <line
              key={user.id}
              x1={`${user.location.x}%`}
              y1={`${user.location.y}%`}
              x2={`${connectedRouter.location.x}%`}
              y2={`${connectedRouter.location.y}%`}
              className={`transition-all duration-500 ${lineColor}`}
              strokeWidth="1"
              strokeDasharray={routerStatus !== 'UP' ? '4 2' : 'none'}
            />
          );
        })}
      </svg>
      
      {routers.map(router => {
        const colors = STATUS_COLORS[router.status];
        const loadPercentage = router.maxCapacity > 0 ? (router.currentLoad / router.maxCapacity) * 100 : 0;
        const pulseAnimation = router.status !== 'UP' ? 'animate-pulse' : '';
        const packetDrops = (router.parameters['Packet Drops / Errors'] as number) || 0;
        const isSelected = selectedRouterId === router.id;
        
        return (
          <div key={router.id} className="absolute transform -translate-x-1/2 -translate-y-1/2" style={{ left: `${router.location.x}%`, top: `${router.location.y}%` }}>
            <div
              onClick={() => onRouterSelect(router.id)}
              className={`w-24 h-24 rounded-full flex flex-col items-center justify-center border-2 transition-all duration-300 shadow-lg cursor-pointer ${colors.bg} ${colors.border} ${colors.shadow} ${pulseAnimation} ${isSelected ? 'ring-4 ring-offset-2 ring-offset-gray-800/50 ring-cyan-400 scale-110' : ''}`}
            >
              <div className="font-bold text-sm">{router.id}</div>
              <div className={`text-[10px] font-semibold ${colors.text}`}>{router.status}</div>
               
              {(router.status === 'UNHEALTHY' || router.status === 'DOWN') && packetDrops > 10 && (
                  <div className="text-xs text-red-400 mt-1 flex items-center gap-1" title="Packet Drops / Errors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      <span>{packetDrops}</span>
                  </div>
              )}

               <div className="absolute bottom-2 w-3/4 h-1 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 transition-all duration-300" style={{width: `${loadPercentage}%`}}></div>
              </div>
            </div>
          </div>
        );
      })}

      {users.map(user => (
         <div
            key={user.id}
            className="absolute w-3 h-3 bg-green-400 rounded-full transform -translate-x-1/2 -translate-y-1/2 border border-green-200 transition-all duration-500"
            style={{ left: `${user.location.x}%`, top: `${user.location.y}%` }}
            title={`User ${user.id}`}
        />
      ))}
    </div>
  );
};
