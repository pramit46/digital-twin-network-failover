
import React from 'react';
import { Router } from '../types';

const InfoRow: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div className="flex justify-between items-center text-sm py-2 border-b border-gray-700/50">
    <span className="text-gray-400">{label}</span>
    <span className="font-mono text-gray-200 text-right">{value}</span>
  </div>
);

export const SliderPanel: React.FC<{ router: Router | null; onClose: () => void }> = ({ router, onClose }) => {
  const isVisible = !!router;

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden={!isVisible}
      ></div>

      {/* Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-900/80 backdrop-blur-md border-l border-gray-700 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="slider-title"
        aria-hidden={!isVisible}
      >
        {router && (
          <div className="flex flex-col h-full">
            <header className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
              <h2 id="slider-title" className="text-2xl font-bold text-cyan-300">{router.id} Details</h2>
              <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors" aria-label="Close panel">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="overflow-y-auto p-4 space-y-6">
              <section aria-labelledby="router-info-heading">
                <h3 id="router-info-heading" className="text-lg font-semibold text-gray-200 mb-2">Router Info</h3>
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <InfoRow label="Hostname" value={router.hostname} />
                  <InfoRow label="Model" value={router.model} />
                  <InfoRow label="Serial Number" value={router.serialNumber} />
                  <InfoRow label="Firmware Version" value={router.firmwareVersion} />
                  <InfoRow label="Management IP" value={router.managementIp} />
                  <InfoRow label="MAC Address" value={router.macAddress} />
                </div>
              </section>

              <section aria-labelledby="interfaces-heading">
                <h3 id="interfaces-heading" className="text-lg font-semibold text-gray-200 mb-2">Interfaces</h3>
                <div className="space-y-3">
                  {router.interfaces.map((iface, index) => (
                    <div key={iface.name} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50" aria-labelledby={`interface-name-${index}`}>
                      <p id={`interface-name-${index}`} className="font-bold text-cyan-400 font-mono">{iface.name}</p>
                      <div className="mt-2 text-xs">
                        <InfoRow label="Status" value={iface.status} />
                        <InfoRow label="Speed" value={iface.speed} />
                        <InfoRow label="Duplex" value={iface.duplex} />
                        <InfoRow label="IP / Subnet" value={iface.ipAddressSubnet} />
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-semibold text-gray-300 mb-1">Statistics</p>
                        <div className="bg-gray-900/50 p-2 rounded text-xs space-y-1">
                          <InfoRow label="Packets In" value={(iface.statistics.packetsIn || 0).toLocaleString()} />
                          <InfoRow label="Packets Out" value={(iface.statistics.packetsOut || 0).toLocaleString()} />
                          <InfoRow label="Drops / Errors" value={(router.parameters['Packet Drops / Errors'] as number || iface.statistics.dropsErrors).toLocaleString()} />
                        </div>
                      </div>
                       <div className="mt-3">
                            <p className="text-sm font-semibold text-gray-300 mb-1">Utilization</p>
                            <div className="flex items-center gap-2">
                                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden" aria-label={`Bandwidth utilization is ${iface.utilizationPercent}%`}>
                                    <div 
                                        className="h-full bg-green-500 rounded-full" 
                                        style={{width: `${router.parameters['Bandwidth Utilization (%)'] as number || iface.utilizationPercent}%`}}
                                        role="progressbar"
                                        aria-valuenow={iface.utilizationPercent}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                    ></div>
                                </div>
                                <span className="text-xs font-mono text-gray-300 w-10 text-right">{router.parameters['Bandwidth Utilization (%)'] as number || iface.utilizationPercent}%</span>
                            </div>
                        </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
