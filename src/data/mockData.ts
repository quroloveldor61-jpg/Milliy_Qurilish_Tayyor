export interface WorkerService {
  name: string;
  price: number;
  unit: string;
}

export interface WorkerItem {
  id: number;
  userId: string;
  name: string;
  phone: string;
  verified: boolean;
  completedJobs: number;
  skill: string;
  skills: string[];
  price: number;
  rating: number;
  reviews: number;
  location: string;
  description: string;
  customDescription?: string;
  services: WorkerService[];
}

export interface MaterialItem {
  id: number;
  name: string;
  customName?: string;
  price: number;
  unit: string;
  description: string;
  customDescription?: string;
  sellerId: string;
  sellerName: string;
  phone: string;
  verified: boolean;
  location: string;
}

export interface VehicleItem {
  id: number;
  name: string;
  customName?: string;
  type: string;
  price: number;
  unit: string;
  description: string;
  customDescription?: string;
  driverId: string;
  driverName: string;
  phone: string;
  verified: boolean;
  location: string;
}

export const UZ_REGIONS = [
  "tashkent",
  "samarkand",
  "bukhara",
  "khorezm",
  "fergana",
  "andijan",
  "namangan",
  "kashkadarya",
  "nukus",
] as const;

export const mockWorkers: WorkerItem[] = [
  {
    id: 1,
    userId: "worker-001",
    name: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    verified: true,
    completedJobs: 142,
    skill: "workers.builder",
    skills: ["workers.builder", "workers.renovation", "workers.tiling"],
    price: 120000,
    rating: 4.9,
    reviews: 64,
    location: "location.tashkent",
    description: "worker.desc.1",
    services: [
      { name: "workers.generalBuilding", price: 120000, unit: "unit.sumPerHr" },
      { name: "workers.tiling", price: 95000, unit: "unit.sumPerM2" },
      { name: "workers.renovation", price: 0, unit: "unit.negotiable" },
      { name: "workers.plastering", price: 65000, unit: "unit.sumPerM2" },
    ],
  },
  {
    id: 2,
    userId: "worker-002",
    name: "Rustam Karimov",
    phone: "+998 91 540 22 18",
    verified: true,
    completedJobs: 98,
    skill: "workers.builder",
    skills: ["workers.builder", "workers.welder"],
    price: 100000,
    rating: 4.7,
    reviews: 41,
    location: "location.samarkand",
    description: "worker.desc.2",
    services: [
      { name: "workers.generalBuilding", price: 100000, unit: "unit.sumPerHr" },
      { name: "workers.welder", price: 130000, unit: "unit.sumPerM" },
    ],
  },
  {
    id: 3,
    userId: "worker-003",
    name: "Javohir Tursunov",
    phone: "+998 93 771 09 34",
    verified: true,
    completedJobs: 176,
    skill: "workers.electrician",
    skills: ["workers.electrician"],
    price: 130000,
    rating: 4.9,
    reviews: 73,
    location: "location.tashkent",
    description: "worker.desc.3",
    services: [
      { name: "workers.electrician", price: 130000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 4,
    userId: "worker-004",
    name: "Sardor Yusupov",
    phone: "+998 94 612 88 05",
    verified: true,
    completedJobs: 84,
    skill: "workers.plumber",
    skills: ["workers.plumber"],
    price: 110000,
    rating: 4.8,
    reviews: 35,
    location: "location.bukhara",
    description: "worker.desc.4",
    services: [
      { name: "workers.plumber", price: 110000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 5,
    userId: "worker-005",
    name: "Dilshod Mamatov",
    phone: "+998 97 305 14 90",
    verified: true,
    completedJobs: 115,
    skill: "workers.welder",
    skills: ["workers.welder"],
    price: 150000,
    rating: 4.8,
    reviews: 29,
    location: "location.tashkent",
    description: "worker.desc.5",
    services: [
      { name: "workers.welder", price: 150000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 6,
    userId: "worker-006",
    name: "Farkhod Umarov",
    phone: "+998 99 418 76 21",
    verified: true,
    completedJobs: 210,
    skill: "workers.handyman",
    skills: ["workers.handyman", "workers.renovation"],
    price: 80000,
    rating: 4.6,
    reviews: 89,
    location: "location.nukus",
    description: "worker.desc.6",
    services: [
      { name: "workers.handyman", price: 80000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 7,
    userId: "worker-007",
    name: "Bahromjon Alimov",
    phone: "+998 90 832 11 45",
    verified: true,
    completedJobs: 129,
    skill: "workers.electrician",
    skills: ["workers.electrician"],
    price: 115000,
    rating: 4.8,
    reviews: 44,
    location: "location.fergana",
    description: "worker.desc.7",
    services: [
      { name: "workers.electrician", price: 115000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 8,
    userId: "worker-008",
    name: "Otabek Masharipov",
    phone: "+998 91 990 33 72",
    verified: true,
    completedJobs: 77,
    skill: "workers.plumber",
    skills: ["workers.plumber"],
    price: 95000,
    rating: 4.7,
    reviews: 26,
    location: "location.khorezm",
    description: "worker.desc.8",
    services: [
      { name: "workers.plumber", price: 95000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 9,
    userId: "worker-009",
    name: "Shuhratbek Qodirov",
    phone: "+998 93 204 56 80",
    verified: true,
    completedJobs: 134,
    skill: "workers.welder",
    skills: ["workers.welder", "workers.builder"],
    price: 140000,
    rating: 4.9,
    reviews: 51,
    location: "location.andijan",
    description: "worker.desc.9",
    services: [
      { name: "workers.welder", price: 140000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 10,
    userId: "worker-010",
    name: "Akmaljon Sobirov",
    phone: "+998 94 510 67 19",
    verified: true,
    completedJobs: 92,
    skill: "workers.handyman",
    skills: ["workers.handyman", "workers.plastering"],
    price: 85000,
    rating: 4.7,
    reviews: 38,
    location: "location.namangan",
    description: "worker.desc.10",
    services: [
      { name: "workers.plastering", price: 60000, unit: "unit.sumPerM2" },
      { name: "workers.handyman", price: 85000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 11,
    userId: "worker-011",
    name: "Bobur Xolmatov",
    phone: "+998 97 701 44 12",
    verified: true,
    completedJobs: 108,
    skill: "workers.builder",
    skills: ["workers.builder", "workers.renovation"],
    price: 105000,
    rating: 4.8,
    reviews: 33,
    location: "location.kashkadarya",
    description: "worker.desc.11",
    services: [
      { name: "workers.generalBuilding", price: 105000, unit: "unit.sumPerHr" },
    ],
  },
  {
    id: 12,
    userId: "worker-012",
    name: "Timur Abdullayev",
    phone: "+998 99 882 15 03",
    verified: true,
    completedJobs: 156,
    skill: "workers.others",
    skills: ["workers.tiling", "workers.renovation", "workers.others"],
    price: 125000,
    rating: 4.9,
    reviews: 62,
    location: "location.tashkent",
    description: "worker.desc.12",
    services: [
      { name: "workers.tiling", price: 90000, unit: "unit.sumPerM2" },
      { name: "workers.renovation", price: 125000, unit: "unit.sumPerHr" },
    ],
  },
];

export const mockMaterials: MaterialItem[] = [
  {
    id: 1,
    name: "material.bricks",
    price: 1400,
    unit: "unit.sumPerPiece",
    description: "material.bricks.desc",
    sellerId: "seller-001",
    sellerName: "Toshkent G'isht Zavodi",
    phone: "+998 71 200 11 22",
    verified: true,
    location: "location.tashkent",
  },
  {
    id: 2,
    name: "material.cement",
    price: 42000,
    unit: "unit.sumPerBag",
    description: "material.cement.desc",
    sellerId: "seller-002",
    sellerName: "Samarqand Sement Savdo",
    phone: "+998 66 233 44 55",
    verified: true,
    location: "location.samarkand",
  },
  {
    id: 3,
    name: "material.sand",
    price: 180000,
    unit: "unit.sumPerTon",
    description: "material.sand.desc",
    sellerId: "seller-003",
    sellerName: "Chirchiq Karyer Markazi",
    phone: "+998 90 950 30 40",
    verified: true,
    location: "location.tashkent",
  },
  {
    id: 4,
    name: "material.gravel",
    price: 210000,
    unit: "unit.sumPerTon",
    description: "material.gravel.desc",
    sellerId: "seller-004",
    sellerName: "Buxoro Qurilish Bazasi",
    phone: "+998 65 224 70 80",
    verified: true,
    location: "location.bukhara",
  },
  {
    id: 5,
    name: "material.rebar",
    price: 14500,
    unit: "unit.sumPerM",
    description: "material.rebar.desc",
    sellerId: "seller-005",
    sellerName: "Bekobod Metall Savdo",
    phone: "+998 93 111 88 99",
    verified: true,
    location: "location.fergana",
  },
  {
    id: 6,
    name: "material.plywood",
    price: 295000,
    unit: "unit.sumPerSheet",
    description: "material.plywood.desc",
    sellerId: "seller-006",
    sellerName: "Milliy Yog'och va Fanera",
    phone: "+998 97 440 20 10",
    verified: true,
    location: "location.khorezm",
  },
];

export const mockVehicles: VehicleItem[] = [
  {
    id: 1,
    name: "vehicle.cargoTruck",
    type: "vehicle.type.truck",
    price: 650000,
    unit: "unit.sumPerDay",
    description: "vehicle.cargoTruck.desc",
    driverId: "driver-001",
    driverName: "Olimjon Avtotrans",
    phone: "+998 90 321 55 01",
    verified: true,
    location: "location.tashkent",
  },
  {
    id: 2,
    name: "vehicle.towerCrane",
    type: "vehicle.type.crane",
    price: 2400000,
    unit: "unit.sumPerDay",
    description: "vehicle.towerCrane.desc",
    driverId: "driver-002",
    driverName: "Samarqand Kran Servis",
    phone: "+998 91 555 22 09",
    verified: true,
    location: "location.samarkand",
  },
  {
    id: 3,
    name: "vehicle.excavator",
    type: "vehicle.type.heavy",
    price: 1800000,
    unit: "unit.sumPerDay",
    description: "vehicle.excavator.desc",
    driverId: "driver-003",
    driverName: "Toshkent Maxsus Texnika",
    phone: "+998 93 800 41 20",
    verified: true,
    location: "location.tashkent",
  },
  {
    id: 4,
    name: "vehicle.concreteMixer",
    type: "vehicle.type.truck",
    price: 1100000,
    unit: "unit.sumPerDay",
    description: "vehicle.concreteMixer.desc",
    driverId: "driver-004",
    driverName: "Buxoro Beton Logistika",
    phone: "+998 94 312 66 77",
    verified: true,
    location: "location.bukhara",
  },
  {
    id: 5,
    name: "vehicle.bulldozer",
    type: "vehicle.type.heavy",
    price: 2100000,
    unit: "unit.sumPerDay",
    description: "vehicle.bulldozer.desc",
    driverId: "driver-005",
    driverName: "Nukus Qurilish Texnika",
    phone: "+998 99 670 19 88",
    verified: true,
    location: "location.nukus",
  },
  {
    id: 6,
    name: "vehicle.dumpTruck",
    type: "vehicle.type.truck",
    price: 900000,
    unit: "unit.sumPerDay",
    description: "vehicle.dumpTruck.desc",
    driverId: "driver-006",
    driverName: "Vodiy Samosval Parki",
    phone: "+998 97 220 94 31",
    verified: true,
    location: "location.andijan",
  },
];
