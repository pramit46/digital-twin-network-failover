import React from 'react';
import { Router, RouterStatus } from '../types';
import { AlertTriangleIcon, CheckCircleIcon, ZapIcon } from './icons';

interface RouterStatusProps {
  routers: Router[];
  onInjectFault: (routerId: string) => void;
}

const STATUS_INFO: Record<RouterStatus, { color: string; icon: React.ReactElement }> = {
  UP: { color: 'text-green-400', icon: <CheckCircleIcon className="w-5 h-5" /> },
  DOWN: { color: 'text-red-400', icon: <AlertTriangleIcon className="w-5 h-5" /> },
  UNHEALTHY: { color: 'text-yellow-400', icon: <AlertTriangleIcon className="w-5 h-5" /> },
};

export const RouterStatusTable: React.FC<RouterStatusProps> = ({ routers, onInjectFault }) => {
  return (
    <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-4 backdrop-blur-sm">
      <h2 className="text-xl font-bold mb-4 text-cyan-300">Router Status</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-600 text-gray-400">
              <th className="p-2">ID</th>
              <th className="p-2">Status</th>
              <th className="p-2">Load/Capacity</th>
              <th className="p-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {routers.map(router => {
              const info = STATUS_INFO[router.status];
              const loadPercentage = router.maxCapacity > 0 ? (router.currentLoad / router.maxCapacity) * 100 : 0;

              return (
                <tr key={router.id} className="border-b border-gray-700 last:border-0 hover:bg-gray-700/30">
                  <td className="p-2 font-mono">
                    <span>{router.id}</span>
                  </td>
                  <td className={`p-2 font-semibold flex items-center gap-2 ${info.color}`}>
                    <div className="flex items-center gap-2">
                      {info.icon}
                      <span>{router.status}</span>
                    </div>
                  </td>
                  <td className="p-2">
                    <div className="flex items-center gap-2">
                        <span>{router.currentLoad} / {router.maxCapacity}</span>
                        <div className="w-20 h-2 bg-gray-600 rounded-full">
                            <div className="h-full bg-cyan-500 rounded-full" style={{width: `${loadPercentage}%`}}></div>
                        </div>
                    </div>
                  </td>
                  <td className="p-2 text-right">
                    <button
                      onClick={() => onInjectFault(router.id)}
                      disabled={router.status !== 'UP'}
                      className="px-3 py-1 text-sm bg-yellow-600 text-white rounded-md hover:bg-yellow-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center gap-1 justify-center"
                    >
                      <AlertTriangleIcon className="w-4 h-4" />
                      Inject Fault
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};