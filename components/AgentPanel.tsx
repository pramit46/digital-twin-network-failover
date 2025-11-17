
import React, { useEffect, useRef } from 'react';
import { AgentMessage, AgentState, MigrationPlan } from '../types';
import { CheckCircleIcon, InfoIcon, WrenchIcon, AlertTriangleIcon, ZapIcon, BrainCircuitIcon } from './icons';

interface AgentPanelProps {
  log: AgentMessage[];
  agentState: AgentState;
  onApplyMigration: () => void;
  onApplyFix: () => void;
  faultyRouterId: string | null;
  migrationPlan: MigrationPlan | null;
}

const getIconForType = (type: AgentMessage['type']) => {
    switch(type) {
        case 'INFO': return <InfoIcon className="w-5 h-5 text-blue-400" />;
        case 'ACTION': return <ZapIcon className="w-5 h-5 text-cyan-400" />;
        case 'SUCCESS': return <CheckCircleIcon className="w-5 h-5 text-green-400" />;
        case 'WARNING': return <AlertTriangleIcon className="w-5 h-5 text-yellow-400" />;
        case 'PROPOSAL': return <WrenchIcon className="w-5 h-5 text-purple-400" />;
        case 'AI_THOUGHT': return <BrainCircuitIcon className="w-5 h-5 text-indigo-400" />;
        default: return <InfoIcon className="w-5 h-5 text-gray-400" />;
    }
}

export const AgentPanel: React.FC<AgentPanelProps> = ({ 
    log, 
    agentState, 
    onApplyMigration, 
    onApplyFix, 
    faultyRouterId, 
    migrationPlan
 }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [log]);

  return (
    <>
      {/* Log Panel */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-4 flex flex-col backdrop-blur-sm h-[500px]">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">Network Agent Workflow</h2>
        <div ref={scrollRef} className="flex-grow bg-gray-900/50 p-2 rounded-md border border-gray-700/50 overflow-y-auto">
          <ul className="space-y-2 text-sm">
            {log.map((message) => (
              <li key={message.id} className="flex items-start gap-3">
                  <div className="flex-shrink-0 pt-0.5">{getIconForType(message.type)}</div>
                  <span className="text-gray-300">{message.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Panel: Migration Consent */}
      {agentState === AgentState.AWAITING_MIGRATION_CONSENT && (
        <div className="bg-blue-900/30 border border-blue-500 rounded-lg p-4 animate-fade-in">
            <h3 className="text-lg font-semibold text-blue-300 mb-2">Step 1: Propose Network Optimization</h3>
            <p className="text-sm text-blue-200 mb-3">To maintain service quality, the agent recommends temporarily migrating users from the unhealthy router {faultyRouterId}. Your consent is required to proceed.</p>
            <div className="text-sm bg-gray-900 p-2 rounded">
                <p><strong>- Action:</strong> Temporarily migrate {migrationPlan?.size || 0} users to healthy routers.</p>
                <p><strong>- Goal:</strong> Ensure service continuity and stabilize network before repair.</p>
            </div>
             <button
            onClick={onApplyMigration}
            className="w-full mt-4 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-500 transition-colors flex items-center justify-center gap-2"
            >
                <ZapIcon className="w-5 h-5"/>
                Consent and Optimize Network
            </button>
        </div>
      )}

      {/* Action Panel: Fix Consent */}
      {agentState === AgentState.AWAITING_FIX_CONSENT && (
        <div className="bg-purple-900/30 border border-purple-500 rounded-lg p-4 animate-fade-in">
            <h3 className="text-lg font-semibold text-purple-300 mb-2">Step 2: Propose Router Repair</h3>
            <p className="text-sm text-purple-200 mb-3">The network is now temporarily stable. The agent has identified the root cause and is ready to repair router {faultyRouterId}.</p>
            <div className="text-sm bg-gray-900 p-2 rounded">
                <p><strong>- Root Cause (RAG):</strong> Faulty line card on Router {faultyRouterId} causing packet loss.</p>
                <p><strong>- Action:</strong> Remotely reboot line card and re-calibrate interface.</p>
            </div>
             <button
            onClick={onApplyFix}
            className="w-full mt-4 px-4 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-500 transition-colors flex items-center justify-center gap-2"
            >
                <WrenchIcon className="w-5 h-5"/>
                Consent and Apply Fix
            </button>
        </div>
      )}
    </>
  );
};