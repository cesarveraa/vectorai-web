// Typed API client for FastAPI backend

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://vectorai-kcfn.onrender.com";
const API_KEY = import.meta.env.VITE_API_KEY || "";

// Types
export interface Client {
  id: string;
  name: string;
  meta?: Record<string, any>;
}

export interface ClientOut extends Client {
  created_at?: string;
  updated_at?: string;
}

export interface DetectResult {
  matched: boolean;
  client_id?: string;
  score?: number;
  message: string;
}

export interface LateArrival {
  client_id: string;
  name: string;
  area: string;
  arrival_time: string;
  delay_minutes: number;
}

export interface LateReport {
  date: string;
  cutoff: string;
  total_late: number;
  late: LateArrival[];
}

export interface DailySummary {
  date: string;
  total_events: number;
  unique_people: number;
  avg_first_checkin: string;
}

// Helper to add headers
const getHeaders = () => ({
  "x-api-key": API_KEY,
  "Content-Type": "application/json",
});

const getHeadersMultipart = () => ({
  "x-api-key": API_KEY,
});

// Clients API
export const clientsApi = {
  async list(limit = 100): Promise<ClientOut[]> {
    const res = await fetch(`${API_BASE_URL}/clients/?limit=${limit}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to fetch clients: ${res.statusText}`);
    return res.json();
  },

  async get(clientId: string): Promise<ClientOut> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to fetch client: ${res.statusText}`);
    return res.json();
  },

  async create(client: Client): Promise<ClientOut> {
    const res = await fetch(`${API_BASE_URL}/clients/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(client),
    });
    if (!res.ok) throw new Error(`Failed to create client: ${res.statusText}`);
    return res.json();
  },

  async update(clientId: string, updates: Partial<Client>): Promise<ClientOut> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error(`Failed to update client: ${res.statusText}`);
    return res.json();
  },

  async delete(clientId: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to delete client: ${res.statusText}`);
  },

  async enrollFaceVector(clientId: string, vector: number[]): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}/face-vectors`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ vector }),
    });
    if (!res.ok) throw new Error(`Failed to enroll face vector: ${res.statusText}`);
    return res.json();
  },

  async enrollFaceImage(clientId: string, file: File): Promise<{ ok: boolean; embedding_dim: number }> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_BASE_URL}/clients/${clientId}/face-image`, {
      method: "POST",
      headers: getHeadersMultipart(),
      body: formData,
    });
    if (!res.ok) throw new Error(`Failed to enroll face image: ${res.statusText}`);
    return res.json();
  },
};

// Detection API
export const detectionApi = {
  async detectImage(file: File, threshold?: number): Promise<DetectResult> {
    const formData = new FormData();
    formData.append("file", file);

    const url = threshold
      ? `${API_BASE_URL}/detect/image/?threshold=${threshold}`
      : `${API_BASE_URL}/detect/image/`;

    const res = await fetch(url, {
      method: "POST",
      headers: getHeadersMultipart(),
      body: formData,
    });
    if (!res.ok) throw new Error(`Failed to detect image: ${res.statusText}`);
    return res.json();
  },

  async detectVector(vector: number[], threshold?: number): Promise<DetectResult> {
    const res = await fetch(`${API_BASE_URL}/detect/vector/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ vector, threshold }),
    });
    if (!res.ok) throw new Error(`Failed to detect vector: ${res.statusText}`);
    return res.json();
  },
};

// Reports API
export const reportsApi = {
  async lateArrivals(day: string, cutoff: string): Promise<LateReport> {
    const res = await fetch(`${API_BASE_URL}/reports/late?day=${day}&cutoff=${cutoff}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to fetch late report: ${res.statusText}`);
    return res.json();
  },

  async dailySummary(day: string): Promise<DailySummary> {
    const res = await fetch(`${API_BASE_URL}/reports/daily?day=${day}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to fetch daily summary: ${res.statusText}`);
    return res.json();
  },
};
