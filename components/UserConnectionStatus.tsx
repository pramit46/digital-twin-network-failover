import React from 'react';
import { User } from '../types';

interface UserConnectionStatusProps {
  users: User[];
}

export const UserConnectionStatus: React.FC<UserConnectionStatusProps> = ({ users }) => {
  return (
    <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-4 backdrop-blur-sm">
      <h2 className="text-xl font-bold mb-4 text-cyan-300">User Connection Details</h2>
      <div className="overflow-y-auto h-64">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-600 text-gray-400 sticky top-0 bg-gray-800/50">
              <th className="p-2">User ID</th>
              <th className="p-2">Original Router</th>
              <th className="p-2">Current Router</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => {
              const isMigrated = user.connectedRouterId !== user.originalRouterId;
              const isDisconnected = user.connectedRouterId === null;
              
              let statusText = 'Connected';
              let statusColor = 'text-green-400';
              if (isMigrated) {
                statusText = 'Migrated';
                statusColor = 'text-yellow-400';
              }
              if (isDisconnected) {
                statusText = 'Offline';
                statusColor = 'text-red-400';
              }

              return (
                <tr key={user.id} className="border-b border-gray-700 last:border-0 hover:bg-gray-700/30 text-sm">
                  <td className="p-2 font-mono">{user.id}</td>
                  <td className="p-2 font-mono">{user.originalRouterId}</td>
                  <td className="p-2 font-mono">{user.connectedRouterId || 'N/A'}</td>
                  <td className={`p-2 font-semibold flex items-center gap-2 ${statusColor}`}>
                    <span className={`w-2 h-2 rounded-full ${statusColor.replace('text-', 'bg-')}`}></span>
                    <span>{statusText}</span>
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