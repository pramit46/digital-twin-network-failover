export type RouterStatus = 'UP' | 'DOWN' | 'UNHEALTHY';

export interface Location {
  x: number;
  y: number;
}

export interface RouterInterface {
  name: string;
  status: 'Up' | 'Down';
  speed: string;
  duplex: 'Full' | 'Half';
  ipAddressSubnet: string;
  statistics: {
    packetsIn: number;
    packetsOut: number;
    dropsErrors: number;
  };
  utilizationPercent: number;
}

export interface Router {
  id: string;
  status: RouterStatus;
  maxCapacity: number;
  currentLoad: number;
  location: Location;
  parameters: Record<string, string | number>;
  hostname: string;
  model: string;
  serialNumber: string;
  firmwareVersion: string;
  managementIp: string;
  macAddress: string;
  interfaces: RouterInterface[];
}

export interface User {
  id: string;
  connectedRouterId: string | null;
  location: Location;
  originalRouterId: string;
}

export interface AgentMessage {
  id: number;
  text: string;
  type: 'INFO' | 'ACTION' | 'SUCCESS' | 'WARNING' | 'PROPOSAL' | 'AI_THOUGHT';
}

export enum AgentState {
  IDLE,
  ANALYZING_FAULT,
  AWAITING_MIGRATION_CONSENT,
  MIGRATING_USERS,
  AWAITING_FIX_CONSENT,
  FIXING_ROUTER,
  REBALANCING,
  STABILIZED,
}

export type MigrationPlan = Map<string, string | null>;