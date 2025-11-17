
import React, { useState, useEffect, useCallback } from 'react';
import { AgentMessage, AgentState, Location, MigrationPlan, Router, User } from './types';
import { INITIAL_ROUTERS, INITIAL_USERS } from './constants';
import { NetworkVisualizer } from './components/NetworkVisualizer';
import { RouterStatusTable } from './components/RouterStatus';
import { UserConnectionStatus } from './components/UserConnectionStatus';
import { AgentPanel } from './components/AgentPanel';
import { ZapIcon } from './components/icons';
import { SliderPanel } from './components/SliderPanel';

const calculateDistance = (loc1: Location, loc2: Location): number => {
    return Math.sqrt(Math.pow(loc1.x - loc2.x, 2) + Math.pow(loc1.y - loc2.y, 2));
};

const OVERLOAD_THRESHOLD = 0.8; // 80%

const App: React.FC = () => {
    const [routers, setRouters] = useState<Router[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [agentState, setAgentState] = useState<AgentState>(AgentState.IDLE);
    const [agentLog, setAgentLog] = useState<AgentMessage[]>([]);
    const [faultyRouterId, setFaultyRouterId] = useState<string | null>(null);
    const [migrationPlan, setMigrationPlan] = useState<MigrationPlan | null>(null);
    const [selectedRouter, setSelectedRouter] = useState<Router | null>(null);


    const addAgentLog = useCallback((text: string, type: AgentMessage['type'] = 'INFO') => {
        setAgentLog(prev => [...prev, { id: Date.now() + Math.random(), text, type }]);
    }, []);
    
    // Initialize state
    useEffect(() => {
        const routersWithLoad = INITIAL_ROUTERS.map(r => ({ ...r, currentLoad: 0 }));
        const usersWithConnections = [...INITIAL_USERS];

        usersWithConnections.forEach(user => {
            const router = routersWithLoad.find(r => r.id === user.connectedRouterId);
            if (router) {
                router.currentLoad += 1;
            }
        });
        
        const routersWithCalculatedParams = routersWithLoad.map(r => ({
            ...r,
            parameters: {
                ...r.parameters,
                'Bandwidth Utilization (%)': r.maxCapacity > 0 ? Math.round((r.currentLoad / r.maxCapacity) * 100) : 0,
            }
        }));

        setRouters(routersWithCalculatedParams);
        setUsers(usersWithConnections);
        addAgentLog("Digital Twin initialized. Network is stable.", "SUCCESS");
    }, [addAgentLog]);
    
    // New AI Agent simulation function
    const callGeminiAgent = (faultyId: string, currentUsers: User[], currentRouters: Router[]): Promise<{ plan: MigrationPlan; explanationLogs: string[] }> => {
        return new Promise(resolve => {
            const run = async () => {
                await new Promise(r => setTimeout(r, 500));
                addAgentLog("Initializing Gemini agent for migration analysis.", 'AI_THOUGHT');
                
                await new Promise(r => setTimeout(r, 1000));
                addAgentLog(`Objective: Relocate users from faulty router ${faultyId} with minimal disruption and optimal load balancing.`, 'AI_THOUGHT');

                const tempLoads = new Map<string, number>(currentRouters.map(r => [r.id, r.currentLoad]));
                const affectedUsers = currentUsers.filter(u => u.connectedRouterId === faultyId);
                const healthyRouters = currentRouters.filter(r => r.status === 'UP' && r.id !== faultyId);
                const plan: MigrationPlan = new Map();
                const explanationLogs: string[] = [];

                await new Promise(r => setTimeout(r, 1000));
                addAgentLog(`Chain of Thought 1: Identified ${affectedUsers.length} affected users. Healthy routers available: ${healthyRouters.map(r => r.id).join(', ')}.`, 'AI_THOUGHT');
                
                await new Promise(r => setTimeout(r, 1500));
                addAgentLog("Chain of Thought 2: Iterating through each user. Evaluating candidate routers based on a cost function: cost = distance * (1 + (load/capacity)^2). This penalizes routers that are becoming too full.", 'AI_THOUGHT');

                affectedUsers.forEach(user => {
                    let bestCandidate: Router | null = null;
                    let minCost = Infinity;

                    const candidates = healthyRouters.filter(r => (tempLoads.get(r.id) || 0) + 1 <= r.maxCapacity);

                    if (candidates.length === 0) {
                        plan.set(user.id, null);
                        explanationLogs.push(`WARNING: No suitable router with capacity for User ${user.id}. Service may be degraded.`);
                        return;
                    }

                    candidates.forEach(candidate => {
                        const distance = calculateDistance(user.location, candidate.location);
                        const newLoad = (tempLoads.get(candidate.id) || 0) + 1;
                        const cost = distance * (1 + Math.pow(newLoad / candidate.maxCapacity, 2));

                        if (cost < minCost) {
                            minCost = cost;
                            bestCandidate = candidate;
                        }
                    });

                    if (bestCandidate) {
                        plan.set(user.id, bestCandidate.id);
                        tempLoads.set(bestCandidate.id, (tempLoads.get(bestCandidate.id) || 0) + 1);

                        if (healthyRouters.length > 0) {
                            const closestRouter = [...healthyRouters].sort((a, b) => calculateDistance(user.location, a.location) - calculateDistance(user.location, b.location))[0];
                            if (closestRouter.id !== bestCandidate.id) {
                                explanationLogs.push(`Note: User ${user.id} moved to ${bestCandidate.id} (not closest router ${closestRouter.id}) to better balance network load.`);
                            }
                        }
                    }
                });

                await new Promise(r => setTimeout(r, 1000));
                addAgentLog("Chain of Thought 3: Plan finalized. All users have been assigned a new router or marked for disconnection if no capacity is available.", 'AI_THOUGHT');
                
                resolve({ plan, explanationLogs });
            };
            
            run();
        });
    };

    const runMigrationAnalysis = useCallback(async (faultyId: string) => {
        setAgentState(AgentState.ANALYZING_FAULT);
        setFaultyRouterId(faultyId);
        
        addAgentLog(`Analyzing fault on ${faultyId}. Invoking Gemini agent...`, "INFO");

        const { plan, explanationLogs } = await callGeminiAgent(faultyId, users, routers);

        setMigrationPlan(plan);
        addAgentLog(`Agent analysis complete. Found optimized migration plan for ${plan.size} users.`, "INFO");
        explanationLogs.forEach(log => addAgentLog(log, 'INFO'));
        
        addAgentLog("Migration plan calculated. Awaiting user consent to optimize network.", "PROPOSAL");
        setAgentState(AgentState.AWAITING_MIGRATION_CONSENT);

    }, [addAgentLog, users, routers]);
    
    const runFinalRebalance = useCallback(() => {
        setAgentState(AgentState.REBALANCING);
        addAgentLog("All faults resolved. Rebalancing network to optimal state...", "ACTION");
        
        setTimeout(() => {
            setUsers(currentUsers => {
                const rebalancedUsers = currentUsers.map(u => ({...u, connectedRouterId: u.originalRouterId}));
                const rebalancedRouters = INITIAL_ROUTERS.map(r => ({ ...r, currentLoad: 0 }));

                rebalancedUsers.forEach(user => {
                    const router = rebalancedRouters.find(r => r.id === user.connectedRouterId);
                    if (router) router.currentLoad += 1;
                });
                
                const routersWithCalculatedParams = rebalancedRouters.map(r => ({
                    ...r,
                    parameters: {
                        ...r.parameters,
                        'Bandwidth Utilization (%)': r.maxCapacity > 0 ? Math.round((r.currentLoad / r.maxCapacity) * 100) : 0,
                    }
                }));

                setRouters(routersWithCalculatedParams);
                return rebalancedUsers;
            });
            
            addAgentLog("Network rebalanced and stabilized.", "SUCCESS");
            setAgentState(AgentState.STABILIZED);
        }, 2000);
    }, [addAgentLog]);

    // Agent's main control loop
    useEffect(() => {
        if (agentState === AgentState.IDLE) {
            // Priority 1: Handle unhealthy routers
            const unhealthyRouters = routers.filter(r => r.status === 'UNHEALTHY');
            if (unhealthyRouters.length > 0) {
                 if (unhealthyRouters.length > 1) {
                    addAgentLog(`Multiple faults detected: ${unhealthyRouters.map(r => r.id).join(', ')}.`, 'WARNING');
                } else {
                    addAgentLog(`Fault detected on Router ${unhealthyRouters[0].id}. Initializing troubleshooting mode.`, 'WARNING');
                }

                const prioritizedFaults = unhealthyRouters.sort((a, b) => {
                    const usersA = users.filter(u => u.connectedRouterId === a.id).length;
                    const usersB = users.filter(u => u.connectedRouterId === b.id).length;
                    return usersB - usersA;
                });
                
                const nextFault = prioritizedFaults[0];
                
                if (unhealthyRouters.length > 1) {
                    addAgentLog(`Prioritizing fault on ${nextFault.id} due to higher user impact.`, 'INFO');
                }
                runMigrationAnalysis(nextFault.id);
                return;
            }

            // Priority 3: Rebalance back to original state if all is well
            const isMigrated = users.some(u => u.connectedRouterId !== u.originalRouterId);
            if (isMigrated) {
                runFinalRebalance();
            }
        } else if (agentState === AgentState.STABILIZED) {
            const timer = setTimeout(() => {
                addAgentLog("System ready. Awaiting next command.", "INFO");
                setAgentState(AgentState.IDLE);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [agentState, routers, users, runMigrationAnalysis, runFinalRebalance, addAgentLog]);
    
    const handleInjectFault = (routerId: string) => {
        setRouters(prev => prev.map(r => {
            if (r.id === routerId) {
                const dynamicPacketDrops = Math.floor(Math.random() * (150 - 50 + 1) + 50);
                return {
                    ...r,
                    status: 'UNHEALTHY',
                    parameters: {
                        ...r.parameters,
                        'Packet Drops / Errors': dynamicPacketDrops,
                        'Fault Code': 'LC-ERR-001',
                    }
                };
            }
            return r;
        }));
        addAgentLog(`Fault manually injected into Router ${routerId}.`, "WARNING");
    };

    const applyMigration = () => {
        if (agentState !== AgentState.AWAITING_MIGRATION_CONSENT || !migrationPlan) return;
        setAgentState(AgentState.MIGRATING_USERS);
        addAgentLog("Consent received. Applying temporary user migration plan...", "ACTION");

        setTimeout(() => {
             setUsers(prevUsers => {
                const migratedUsers = prevUsers.map(user => {
                    if (migrationPlan.has(user.id)) {
                        return { ...user, connectedRouterId: migrationPlan.get(user.id) || null };
                    }
                    return user;
                });
                
                setRouters(prevRouters => {
                    const newRouters = prevRouters.map(r => ({ ...r, currentLoad: 0 }));
                    migratedUsers.forEach(user => {
                        if (user.connectedRouterId) {
                            const router = newRouters.find(r => r.id === user.connectedRouterId);
                            if (router) router.currentLoad += 1;
                        }
                    });
                     // Mark the faulty router as DOWN after migration.
                    const routersWithDownStatus = newRouters.map(r => r.id === faultyRouterId ? { ...r, status: 'DOWN' } : r);
                    
                    const routersWithCalculatedParams = routersWithDownStatus.map((r): Router => ({
                        ...r,
                        parameters: {
                            ...r.parameters,
                            'Bandwidth Utilization (%)': r.maxCapacity > 0 ? Math.round((r.currentLoad / r.maxCapacity) * 100) : 0,
                        }
                    }));
                    return routersWithCalculatedParams;
                });

                return migratedUsers;
            });
            addAgentLog(`Successfully migrated ${migrationPlan.size} users. Network is temporarily stabilized.`, "SUCCESS");
            proposeRouterFix();
        }, 1500);
    };
    
    const proposeRouterFix = () => {
         const timeouts: ReturnType<typeof setTimeout>[] = [];
         timeouts.push(setTimeout(() => addAgentLog("Querying RAG knowledge base for known issues...", "INFO"), 1000));
         timeouts.push(setTimeout(() => addAgentLog("RAG Search Complete: Found similar incidents related to faulty line cards.", "INFO"), 2500));
         timeouts.push(setTimeout(() => {
            addAgentLog(`Proposed Fix for ${faultyRouterId}: Reboot line card. Awaiting consent.`, "PROPOSAL");
            setAgentState(AgentState.AWAITING_FIX_CONSENT);
        }, 3500));
         return () => timeouts.forEach(clearTimeout);
    };

    const applyRouterFix = () => {
        if (agentState !== AgentState.AWAITING_FIX_CONSENT || !faultyRouterId) return;
        setAgentState(AgentState.FIXING_ROUTER);

        const timeouts: ReturnType<typeof setTimeout>[] = [];
        const fixedRouterId = faultyRouterId; // Capture for use in timeouts
        
        timeouts.push(setTimeout(() => addAgentLog("Consent received. Applying fix...", "ACTION"), 0));
        timeouts.push(setTimeout(() => addAgentLog(`Performing repair procedures on Router ${fixedRouterId}...`, "ACTION"), 1000));
        
        timeouts.push(setTimeout(() => {
            addAgentLog(`Router ${fixedRouterId} repair complete. Status is now UP.`, "SUCCESS");
            
            setRouters(currentRouters => {
                const initialRouterState = INITIAL_ROUTERS.find(r => r.id === fixedRouterId);
                // FIX: Removed explicit type annotations that were causing type inference issues.
                return currentRouters.map(r => {
                    if (r.id === fixedRouterId) {
                        const initialParams = initialRouterState ? initialRouterState.parameters : {};
                        return {
                            ...r,
                            status: 'UP',
                            parameters: {
                                ...initialParams,
                                'Bandwidth Utilization (%)': 0,
                            }
                        };
                    }
                    return r;
                });
            });
            
            setFaultyRouterId(null);
            setMigrationPlan(null);
            setAgentState(AgentState.IDLE);

        }, 3000));
        
        return () => timeouts.forEach(clearTimeout);
    };

    const handleSelectRouter = (routerId: string) => {
        const router = routers.find(r => r.id === routerId);
        setSelectedRouter(router || null);
    };

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8 bg-gray-900 font-sans">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8 text-center">
                    <div className="flex justify-center items-center gap-4">
                        <ZapIcon className="w-10 h-10 text-cyan-400"/>
                        <h1 className="text-4xl font-bold tracking-tight text-white">Digital Twin Network Failover</h1>
                    </div>
                    <p className="mt-2 text-lg text-gray-400">
                        A simulation of fault injection, intelligent agent troubleshooting, and automated network recovery.
                    </p>
                </header>

                <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <NetworkVisualizer 
                          routers={routers} 
                          users={users} 
                          onRouterSelect={handleSelectRouter}
                          selectedRouterId={selectedRouter?.id || null}
                        />
                        <RouterStatusTable routers={routers} onInjectFault={handleInjectFault} />
                        <UserConnectionStatus users={users} />
                    </div>
                    <div className="lg:col-span-1 space-y-6">
                        <AgentPanel 
                            log={agentLog} 
                            agentState={agentState} 
                            onApplyMigration={applyMigration}
                            onApplyFix={applyRouterFix} 
                            faultyRouterId={faultyRouterId}
                            migrationPlan={migrationPlan}
                        />
                    </div>
                </main>
                 <footer className="text-center mt-8 text-gray-500 text-sm">
                    <p>Architecture: Digital Twin Graph, Telemetry Ingestion, Failover Detection, Troubleshooting Agent, RAG System, Fix Executor, UI Dashboard.</p>
                </footer>
            </div>
            <SliderPanel router={selectedRouter} onClose={() => setSelectedRouter(null)} />
        </div>
    );
};

export default App;
