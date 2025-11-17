import React from 'react';
import { Router } from '../types';
import { BarChartIcon } from './icons';

const STRESS_THRESHOLD = 0.75;

export const NetworkAnalystPanel: React.FC<{ routers: Router[] }> = ({ routers }) => {
  const stressedRouters = routers.filter(r => r.status === 'UP' && r.currentLoad / r.maxCapacity > STRESS_THRESHOLD);
  const downRouters = routers.filter(r => r.status === 'DOWN' || r.status === 'UNHEALTHY');

  let healthSummary = 'The network is operating within normal parameters.';
  if (downRouters.length > 0) {
    healthSummary = `The network is in a critical state due to a router outage (${downRouters.map(r => r.id).join(', ')}) and ${stressedRouters.length} router(s) operating under significant stress, impacting overall service availability and capacity.`;
  } else if (stressedRouters.length > 0) {
    healthSummary = `The network is operating under significant stress, impacting overall service availability and capacity.`;
  }

  return (
    <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-4 backdrop-blur-sm">
      <h2 className="text-xl font-bold mb-4 text-cyan-300 flex items-center gap-2">
        <BarChartIcon className="w-6 h-6" />
        AI Network Analyst
      </h2>
      <div className="space-y-4 text-gray-300 text-sm pr-2">
        <p>Here's an analysis of the current router network state:</p>
        <div className="text-sm space-y-3">
            <p><strong className="text-cyan-400">1. Overall Health Summary:</strong> {healthSummary}</p>
            
            {stressedRouters.length > 0 && (
            <div>
                <p className="text-cyan-400 font-semibold">2. Routers Under Stress:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                {stressedRouters.map(r => {
                    const loadPercent = ((r.currentLoad / r.maxCapacity) * 100).toFixed(0);
                    return (
                    <li key={r.id}>
                        <strong>{r.id}:</strong> Operating at {loadPercent}% of its max capacity ({r.currentLoad}/{r.maxCapacity}), exceeding the {(STRESS_THRESHOLD * 100)}% stress threshold.
                    </li>
                    );
                })}
                </ul>
            </div>
            )}
            
            {stressedRouters.length > 0 && (
            <div>
                <p className="text-cyan-400 font-semibold">3. Load Balancing Suggestions:</p>
                <p>To alleviate the load on {stressedRouters.map(r => r.id).join(', ')}, the AI agent may propose reassigning users to routers with more available capacity. Monitor the Agent Workflow panel for actionable proposals.</p>
            </div>
            )}
        </div>
      </div>
    </div>
  );
};
