
import { Router, User, RouterInterface } from './types';

const createInterface = (name: string, ip: string, drops: number, utilization: number): RouterInterface => ({
  name,
  status: 'Up',
  speed: '10G',
  duplex: 'Full',
  ipAddressSubnet: `${ip}/24`,
  statistics: {
    packetsIn: Math.floor(Math.random() * 1000000),
    packetsOut: Math.floor(Math.random() * 800000),
    dropsErrors: drops,
  },
  utilizationPercent: utilization,
});


export const INITIAL_ROUTERS: Router[] = [
  { 
    id: 'R1', status: 'UP', maxCapacity: 5, currentLoad: 0, location: { x: 20, y: 20 }, 
    parameters: { 'Packet Drops / Errors': 2, 'Bandwidth Utilization (%)': 0 },
    hostname: 'edge-router-01.dc-a.net',
    model: 'Cisco ASR 9000',
    serialNumber: 'SN-R1-A9K-001',
    firmwareVersion: '7.3.1',
    managementIp: '10.0.1.1',
    macAddress: '00:1A:2B:3C:4D:E1',
    interfaces: [
      createInterface('Gi0/0/0/1', '192.168.1.1', 2, 0),
      createInterface('Gi0/0/0/2', '192.168.2.1', 0, 0),
    ],
  },
  { 
    id: 'R2', status: 'UP', maxCapacity: 5, currentLoad: 0, location: { x: 80, y: 20 }, 
    parameters: { 'Packet Drops / Errors': 3, 'Bandwidth Utilization (%)': 0 },
    hostname: 'edge-router-02.dc-a.net',
    model: 'Juniper MX204',
    serialNumber: 'SN-R2-MX204-002',
    firmwareVersion: '20.4R1',
    managementIp: '10.0.1.2',
    macAddress: '00:1A:2B:3C:4D:E2',
    interfaces: [
      createInterface('et-0/0/0', '192.168.3.1', 3, 0),
      createInterface('et-0/0/1', '192.168.4.1', 0, 0),
    ],
  },
  { 
    id: 'R3', status: 'UP', maxCapacity: 5, currentLoad: 0, location: { x: 20, y: 80 }, 
    parameters: { 'Packet Drops / Errors': 1, 'Bandwidth Utilization (%)': 0 },
    hostname: 'core-router-01.dc-b.net',
    model: 'Cisco ASR 9000',
    serialNumber: 'SN-R3-A9K-003',
    firmwareVersion: '7.3.1',
    managementIp: '10.0.2.1',
    macAddress: '00:1A:2B:3C:4D:E3',
    interfaces: [
      createInterface('Gi0/1/0/1', '172.16.1.1', 1, 0),
      createInterface('Gi0/1/0/2', '172.16.2.1', 0, 0),
    ],
  },
  { 
    id: 'R4', status: 'UP', maxCapacity: 5, currentLoad: 0, location: { x: 80, y: 80 }, 
    parameters: { 'Packet Drops / Errors': 4, 'Bandwidth Utilization (%)': 0 },
    hostname: 'core-router-02.dc-b.net',
    model: 'Juniper MX204',
    serialNumber: 'SN-R4-MX204-004',
    firmwareVersion: '20.4R1',
    managementIp: '10.0.2.2',
    macAddress: '00:1A:2B:3C:4D:E4',
    interfaces: [
      createInterface('et-1/0/0', '172.16.3.1', 4, 0),
      createInterface('et-1/0/1', '172.16.4.1', 0, 0),
    ],
  },
];

export const INITIAL_USERS: User[] = [
  // Users for R1 - Load 5
  { id: 'U1', connectedRouterId: 'R1', originalRouterId: 'R1', location: { x: 15, y: 15 } },
  { id: 'U2', connectedRouterId: 'R1', originalRouterId: 'R1', location: { x: 25, y: 15 } },
  { id: 'U3', connectedRouterId: 'R1', originalRouterId: 'R1', location: { x: 18, y: 28 } },
  { id: 'U4', connectedRouterId: 'R1', originalRouterId: 'R1', location: { x: 28, y: 25 } },
  { id: 'U5', connectedRouterId: 'R1', originalRouterId: 'R1', location: { x: 22, y: 12 } },

  // Users for R2 - Load 2
  { id: 'U6', connectedRouterId: 'R2', originalRouterId: 'R2', location: { x: 75, y: 15 } },
  { id: 'U7', connectedRouterId: 'R2', originalRouterId: 'R2', location: { x: 85, y: 15 } },
  
  // Users for R3 - Load 3
  { id: 'U11', connectedRouterId: 'R3', originalRouterId: 'R3', location: { x: 15, y: 75 } },
  { id: 'U12', connectedRouterId: 'R3', originalRouterId: 'R3', location: { x: 25, y: 75 } },
  { id: 'U13', connectedRouterId: 'R3', originalRouterId: 'R3', location: { x: 18, y: 88 } },
  
  // Users for R4 - Load 2
  { id: 'U16', connectedRouterId: 'R4', originalRouterId: 'R4', location: { x: 75, y: 75 } },
  { id: 'U17', connectedRouterId: 'R4', originalRouterId: 'R4', location: { x: 85, y: 75 } },
];