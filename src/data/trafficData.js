// Centralized AI simulation data for the traffic management system

export const INTERSECTIONS = [
  { id: 'INT-001', name: 'Main St & 5th Ave', lat: 40.7128, lng: -74.006, zone: 'Downtown', priority: 'high' },
  { id: 'INT-002', name: 'Broadway & Park Row', lat: 40.7135, lng: -74.008, zone: 'Downtown', priority: 'high' },
  { id: 'INT-003', name: 'Market St & 3rd Blvd', lat: 40.7142, lng: -74.003, zone: 'Midtown', priority: 'medium' },
  { id: 'INT-004', name: 'Oak Ave & Riverside Dr', lat: 40.715, lng: -73.998, zone: 'Midtown', priority: 'medium' },
  { id: 'INT-005', name: 'Harbor Blvd & Coast Rd', lat: 40.716, lng: -73.995, zone: 'Harbor', priority: 'low' },
  { id: 'INT-006', name: 'University Ave & Campus Ln', lat: 40.717, lng: -74.012, zone: 'North', priority: 'medium' },
  { id: 'INT-007', name: 'Central Park Gate & E. Dr', lat: 40.718, lng: -74.015, zone: 'North', priority: 'low' },
  { id: 'INT-008', name: 'Airport Rd & Terminal Blvd', lat: 40.712, lng: -73.99, zone: 'East', priority: 'high' },
  { id: 'INT-009', name: 'Industrial Park & Ring Rd', lat: 40.711, lng: -74.02, zone: 'West', priority: 'medium' },
  { id: 'INT-010', name: 'Hospital Blvd & Civic Ave', lat: 40.713, lng: -74.018, zone: 'West', priority: 'high' },
  { id: 'INT-011', name: 'Shopping Center & Retail Rd', lat: 40.714, lng: -73.992, zone: 'East', priority: 'medium' },
  { id: 'INT-012', name: 'Suburb Lane & Quiet Blvd', lat: 40.72, lng: -73.985, zone: 'South', priority: 'low' },
];

export const INCIDENT_TYPES = [
  { type: 'accident', label: 'Road Accident', icon: '💥', color: 'red' },
  { type: 'construction', label: 'Road Work', icon: '🚧', color: 'amber' },
  { type: 'flooding', label: 'Road Flooding', icon: '🌊', color: 'cyan' },
  { type: 'breakdown', label: 'Vehicle Breakdown', icon: '🚗', color: 'amber' },
  { type: 'emergency', label: 'Emergency Response', icon: '🚨', color: 'red' },
  { type: 'event', label: 'Civic Event', icon: '🎉', color: 'purple' },
];

export const ROUTES = [
  { id: 'R-01', name: 'Downtown Corridor', from: 'Central Station', to: 'Airport', distance: '12.4 km', avgTime: '18 min', status: 'clear' },
  { id: 'R-02', name: 'Harbor Express', from: 'Harbor Blvd', to: 'Industrial Park', distance: '8.7 km', avgTime: '31 min', status: 'congested' },
  { id: 'R-03', name: 'Northern Ring', from: 'University Ave', to: 'Central Park', distance: '6.2 km', avgTime: '14 min', status: 'clear' },
  { id: 'R-04', name: 'Riverside Route', from: 'Oakdale', to: 'Riverside Dr', distance: '9.8 km', avgTime: '22 min', status: 'moderate' },
  { id: 'R-05', name: 'Airport Connector', from: 'Airport Rd', to: 'Downtown', distance: '15.1 km', avgTime: '26 min', status: 'clear' },
  { id: 'R-06', name: 'East-West Bypass', from: 'Shopping Center', to: 'Industrial Park', distance: '11.3 km', avgTime: '38 min', status: 'congested' },
];

export const EMERGENCY_VEHICLES = [
  { id: 'AMB-01', type: 'Ambulance', from: 'City Hospital', to: 'INT-003', eta: '4 min', corridor: ['INT-010','INT-003'] },
  { id: 'FIRE-02', type: 'Fire Truck', from: 'Fire Station 7', to: 'INT-006', eta: '7 min', corridor: ['INT-009','INT-006'] },
];

export const AI_RECOMMENDATIONS = [
  { id: 1, priority: 'high', title: 'Optimize INT-002 cycle time', detail: 'Predicted 23% congestion increase in 15 min. Extend green phase to 85s on Broadway northbound.', confidence: 94 },
  { id: 2, priority: 'medium', title: 'Reroute Harbor Blvd traffic', detail: 'Accident on R-02 causing +12 min delays. Suggest diverting via Northern Ring.', confidence: 88 },
  { id: 3, priority: 'low', title: 'Predictive signal pre-emption', detail: 'Airport inbound surge expected at 18:30. Pre-configure Airport Rd corridor.', confidence: 79 },
];

// Generate traffic flow data
export function generateFlowData(hours = 24) {
  const labels = [];
  const data = [];
  const now = new Date();
  for (let i = hours - 1; i >= 0; i--) {
    const h = new Date(now.getTime() - i * 3600000);
    const hour = h.getHours();
    labels.push(hour + ':00');
    let base = 1200;
    if (hour >= 7 && hour <= 9) base = 4200 + Math.random() * 800;
    else if (hour >= 17 && hour <= 19) base = 4800 + Math.random() * 900;
    else if (hour >= 12 && hour <= 14) base = 2800 + Math.random() * 400;
    else if (hour >= 23 || hour <= 5) base = 400 + Math.random() * 200;
    else base = 1800 + Math.random() * 500;
    data.push(Math.round(base));
  }
  return labels.map((t, i) => ({ time: t, vehicles: data[i], baseline: Math.round(data[i] * 0.85) }));
}

export function generateWeeklyData() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({
    day,
    avgFlow: Math.round(2000 + Math.random() * 3000),
    incidents: Math.round(Math.random() * 12),
    avgDelay: Math.round(5 + Math.random() * 25),
  }));
}

export function generateIntersectionVehicles() {
  return INTERSECTIONS.map(int => ({
    ...int,
    vehicles: Math.round(50 + Math.random() * 450),
    congestion: Math.random(),
    phase: ['green', 'amber', 'red'][Math.floor(Math.random() * 3)],
    cycleTime: Math.round(30 + Math.random() * 120),
    aiOptimized: Math.random() > 0.3,
  }));
}

export function generateIncidents() {
  const incidents = [
    { id: 'INC-2401', type: 'accident', location: 'Main St & 5th Ave', time: '08:32', severity: 'high', status: 'active', responders: 3 },
    { id: 'INC-2402', type: 'construction', location: 'Harbor Blvd', time: '07:00', severity: 'medium', status: 'active', responders: 5 },
    { id: 'INC-2403', type: 'breakdown', location: 'Airport Rd km 3.4', time: '09:15', severity: 'low', status: 'resolving', responders: 1 },
    { id: 'INC-2404', type: 'flooding', location: 'Riverside Dr S', time: '06:45', severity: 'high', status: 'active', responders: 4 },
    { id: 'INC-2405', type: 'event', location: 'Civic Plaza', time: '10:00', severity: 'low', status: 'planned', responders: 6 },
    { id: 'INC-2406', type: 'emergency', location: 'Broadway & Park Row', time: '09:52', severity: 'high', status: 'active', responders: 2 },
  ];
  return incidents;
}
