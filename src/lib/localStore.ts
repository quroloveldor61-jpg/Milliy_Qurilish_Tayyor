import {
  mockWorkers,
  mockMaterials,
  mockVehicles,
  type WorkerItem,
  type MaterialItem,
  type VehicleItem,
} from "@/data/mockData";

export interface LocalUser {
  uid: string;
  email: string;
  full_name: string;
  phone: string;
  role: "customer" | "worker" | "seller" | "driver" | "admin";
  avatar_url: string;
}

export interface LocalConversation {
  id: string;
  participants: string[];
  participant_one: string;
  participant_two: string;
  other_name: string;
  updated_at: string;
}

export interface LocalMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface JobApplication {
  id: string;
  full_name: string;
  phone: string;
  region: string;
  skill: string;
  experience: string;
  status: "new" | "reviewed";
  created_at: string;
}

const KEYS = {
  AUTH_USER: "mq_auth_user",
  REGISTERED_USERS: "mq_registered_users",
  CUSTOM_WORKERS: "mq_custom_workers",
  CUSTOM_MATERIALS: "mq_custom_materials",
  CUSTOM_VEHICLES: "mq_custom_vehicles",
  CONVERSATIONS: "mq_conversations",
  MESSAGES: "mq_messages",
  JOB_APPLICATIONS: "mq_job_applications",
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

// --- DEMO AUTH ---
export const DEMO_ACCOUNTS: Record<"customer" | "worker" | "admin", LocalUser> = {
  customer: {
    uid: "demo-customer-01",
    email: "alisher@milliyqurilish.uz",
    full_name: "Alisher Karimov",
    phone: "+998 90 111 22 33",
    role: "customer",
    avatar_url: "",
  },
  worker: {
    uid: "demo-worker-01",
    email: "rustam@milliyqurilish.uz",
    full_name: "Rustam Toshmatov",
    phone: "+998 91 444 55 66",
    role: "worker",
    avatar_url: "",
  },
  admin: {
    uid: "demo-admin-01",
    email: "monitoring@milliyqurilish.uz",
    full_name: "Vazirlik Nazorati",
    phone: "+998 71 200 00 01",
    role: "admin",
    avatar_url: "",
  },
};

export function getSavedUser(): LocalUser | null {
  return readJSON<LocalUser | null>(KEYS.AUTH_USER, null);
}

export function saveCurrentUser(user: LocalUser | null): void {
  if (!user) {
    localStorage.removeItem(KEYS.AUTH_USER);
  } else {
    writeJSON(KEYS.AUTH_USER, user);
  }
}

export function registerLocalUser(input: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: LocalUser["role"];
}): LocalUser {
  const users = readJSON<(LocalUser & { password: string })[]>(KEYS.REGISTERED_USERS, []);
  const newUser: LocalUser & { password: string } = {
    uid: `local-${Date.now()}`,
    email: input.email.trim().toLowerCase(),
    password: input.password,
    full_name: input.fullName.trim(),
    phone: input.phone.trim(),
    role: input.role,
    avatar_url: "",
  };
  users.push(newUser);
  writeJSON(KEYS.REGISTERED_USERS, users);
  const { password: _, ...publicUser } = newUser;
  saveCurrentUser(publicUser);
  return publicUser;
}

export function loginLocalUser(email: string, password: string): LocalUser {
  const normalized = email.trim().toLowerCase();
  const users = readJSON<(LocalUser & { password: string })[]>(KEYS.REGISTERED_USERS, []);
  const found = users.find((u) => u.email === normalized && u.password === password);
  if (found) {
    const { password: _, ...publicUser } = found;
    saveCurrentUser(publicUser);
    return publicUser;
  }
  // Allow seamless demo login with any valid email/password for presentations
  const fallbackUser: LocalUser = {
    uid: `local-${normalized.replace(/[^a-z0-9]/g, "")}`,
    email: normalized,
    full_name: normalized.split("@")[0].replace(/[._]/g, " "),
    phone: "+998 90 500 10 20",
    role: "customer",
    avatar_url: "",
  };
  saveCurrentUser(fallbackUser);
  return fallbackUser;
}

// --- CATALOG LISTINGS (mockData + user-added) ---
export function getAllWorkers(): WorkerItem[] {
  const custom = readJSON<WorkerItem[]>(KEYS.CUSTOM_WORKERS, []);
  return [...custom, ...mockWorkers];
}

export function addCustomWorker(worker: Omit<WorkerItem, "id" | "userId" | "verified" | "completedJobs" | "rating" | "reviews">): WorkerItem {
  const custom = readJSON<WorkerItem[]>(KEYS.CUSTOM_WORKERS, []);
  const created: WorkerItem = {
    ...worker,
    id: Date.now(),
    userId: `custom-worker-${Date.now()}`,
    verified: true,
    completedJobs: 1,
    rating: 5.0,
    reviews: 1,
  };
  writeJSON(KEYS.CUSTOM_WORKERS, [created, ...custom]);
  return created;
}

export function getAllMaterials(): MaterialItem[] {
  const custom = readJSON<MaterialItem[]>(KEYS.CUSTOM_MATERIALS, []);
  return [...custom, ...mockMaterials];
}

export function addCustomMaterial(mat: Omit<MaterialItem, "id" | "sellerId" | "verified">): MaterialItem {
  const custom = readJSON<MaterialItem[]>(KEYS.CUSTOM_MATERIALS, []);
  const created: MaterialItem = {
    ...mat,
    id: Date.now(),
    sellerId: `custom-seller-${Date.now()}`,
    verified: true,
  };
  writeJSON(KEYS.CUSTOM_MATERIALS, [created, ...custom]);
  return created;
}

export function getAllVehicles(): VehicleItem[] {
  const custom = readJSON<VehicleItem[]>(KEYS.CUSTOM_VEHICLES, []);
  return [...custom, ...mockVehicles];
}

export function addCustomVehicle(veh: Omit<VehicleItem, "id" | "driverId" | "verified">): VehicleItem {
  const custom = readJSON<VehicleItem[]>(KEYS.CUSTOM_VEHICLES, []);
  const created: VehicleItem = {
    ...veh,
    id: Date.now(),
    driverId: `custom-driver-${Date.now()}`,
    verified: true,
  };
  writeJSON(KEYS.CUSTOM_VEHICLES, [created, ...custom]);
  return created;
}

// Lookup real counterpart name by ID (fixes "Foydalanuvchi" bug in Chat)
export function resolveEntityName(entityId: string): string | null {
  const worker = getAllWorkers().find((w) => w.userId === entityId);
  if (worker) return worker.name;
  const mat = getAllMaterials().find((m) => m.sellerId === entityId);
  if (mat) return mat.sellerName;
  const veh = getAllVehicles().find((v) => v.driverId === entityId);
  if (veh) return veh.driverName;
  return null;
}

// --- LOCAL CHAT ---
export function getLocalConversations(userId: string): LocalConversation[] {
  const all = readJSON<LocalConversation[]>(KEYS.CONVERSATIONS, []);
  return all
    .filter((c) => c.participants.includes(userId))
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export function getAllConversationsCount(): number {
  return readJSON<LocalConversation[]>(KEYS.CONVERSATIONS, []).length;
}

export function upsertLocalConversation(
  userId: string,
  otherUserId: string,
  otherName?: string
): LocalConversation {
  const all = readJSON<LocalConversation[]>(KEYS.CONVERSATIONS, []);
  const convId = [userId, otherUserId].sort().join("_");
  const existing = all.find((c) => c.id === convId);
  const resolvedName = otherName || resolveEntityName(otherUserId) || "Hamkor";

  if (existing) {
    existing.updated_at = new Date().toISOString();
    if (resolvedName && existing.other_name === "Hamkor") {
      existing.other_name = resolvedName;
    }
    writeJSON(KEYS.CONVERSATIONS, all);
    return existing;
  }

  const created: LocalConversation = {
    id: convId,
    participants: [userId, otherUserId],
    participant_one: userId,
    participant_two: otherUserId,
    other_name: resolvedName,
    updated_at: new Date().toISOString(),
  };
  writeJSON(KEYS.CONVERSATIONS, [created, ...all]);
  return created;
}

export function getLocalMessages(conversationId: string): LocalMessage[] {
  const all = readJSON<LocalMessage[]>(KEYS.MESSAGES, []);
  return all
    .filter((m) => m.conversation_id === conversationId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export function addLocalMessage(
  conversationId: string,
  senderId: string,
  content: string
): LocalMessage {
  const all = readJSON<LocalMessage[]>(KEYS.MESSAGES, []);
  const msg: LocalMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conversation_id: conversationId,
    sender_id: senderId,
    content,
    created_at: new Date().toISOString(),
  };
  writeJSON(KEYS.MESSAGES, [...all, msg]);

  // Update conversation timestamp
  const convs = readJSON<LocalConversation[]>(KEYS.CONVERSATIONS, []);
  const target = convs.find((c) => c.id === conversationId);
  if (target) {
    target.updated_at = msg.created_at;
    writeJSON(KEYS.CONVERSATIONS, convs);
  }
  return msg;
}

// --- JOB APPLICATIONS ---
const SEED_APPLICATIONS: JobApplication[] = [
  {
    id: "seed-app-1",
    full_name: "Sanjarbek Niyozov",
    phone: "+998 90 412 33 10",
    region: "tashkent",
    skill: "builder",
    experience: "7 yil turar-joy qurilishi va g'isht terish tajribasi",
    status: "reviewed",
    created_at: "2026-12-15T09:20:00.000Z",
  },
  {
    id: "seed-app-2",
    full_name: "Umidjon Ergashev",
    phone: "+998 91 703 88 24",
    region: "samarkand",
    skill: "electrician",
    experience: "5 yil elektr montaj va sanoat shitlari bo'yicha",
    status: "reviewed",
    created_at: "2026-12-15T14:05:00.000Z",
  },
  {
    id: "seed-app-3",
    full_name: "Murodjon Ismoilov",
    phone: "+998 93 290 15 47",
    region: "fergana",
    skill: "driver",
    experience: "BCDE toifa, HOWO samosval va avtokran boshqaruvi",
    status: "new",
    created_at: "2026-12-16T07:40:00.000Z",
  },
];

export function getJobApplications(): JobApplication[] {
  const custom = readJSON<JobApplication[]>(KEYS.JOB_APPLICATIONS, []);
  return [...custom, ...SEED_APPLICATIONS];
}

export function addJobApplication(app: Omit<JobApplication, "id" | "status" | "created_at">): JobApplication {
  const custom = readJSON<JobApplication[]>(KEYS.JOB_APPLICATIONS, []);
  const created: JobApplication = {
    ...app,
    id: `app-${Date.now()}`,
    status: "new",
    created_at: new Date().toISOString(),
  };
  writeJSON(KEYS.JOB_APPLICATIONS, [created, ...custom]);
  return created;
}
