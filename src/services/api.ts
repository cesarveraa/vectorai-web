// Typed API client for FastAPI backend

// IMPORTANT:
// For production, set VITE_API_BASE_URL = "https://vectorai-kcfn.onrender.com/api/v1"
// For local dev, set it to "http://localhost:8000/api/v1"
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://vectorai-kcfn.onrender.com/api/v1";

const API_KEY =
  import.meta.env.VITE_API_KEY || "super_super_secret_please_change_me";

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
  avg_first_checkin: string | null;
}

// 🔹 Headers helpers
const getJsonHeaders = () => ({
  "X-API-Key": API_KEY,
  "Content-Type": "application/json",
});

const getMultipartHeaders = () => ({
  "X-API-Key": API_KEY,
});

// 🔹 Health check
export const healthApi = {
  async check(): Promise<{ ok: boolean }> {
    // Health está en la raíz, sin /api/v1
    const base =
      import.meta.env.VITE_HEALTH_BASE_URL ||
      "https://vectorai-kcfn.onrender.com";
    const res = await fetch(`${base}/health`);
    if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
    return res.json();
  },
};

// 🔹 Clients API
export const clientsApi = {
  async list(limit = 100): Promise<ClientOut[]> {
    const res = await fetch(`${API_BASE_URL}/clients?limit=${limit}`, {
      headers: getJsonHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to fetch clients: ${res.statusText}`);
    return res.json();
  },

  async get(clientId: string): Promise<ClientOut> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
      headers: getJsonHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to fetch client: ${res.statusText}`);
    return res.json();
  },

  async create(client: Client): Promise<ClientOut> {
    const res = await fetch(`${API_BASE_URL}/clients`, {
      method: "POST",
      headers: getJsonHeaders(),
      body: JSON.stringify(client),
    });
    if (!res.ok) throw new Error(`Failed to create client: ${res.statusText}`);
    return res.json();
  },

  async update(clientId: string, updates: Partial<Client>): Promise<ClientOut> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
      method: "PATCH",
      headers: getJsonHeaders(),
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error(`Failed to update client: ${res.statusText}`);
    return res.json();
  },

  async delete(clientId: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
      method: "DELETE",
      headers: getJsonHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to delete client: ${res.statusText}`);
  },

  async enrollFaceVector(clientId: string, vector: number[]): Promise<any> {
    const res = await fetch(
      `${API_BASE_URL}/clients/${clientId}/face-vectors`,
      {
        method: "POST",
        headers: getJsonHeaders(),
        body: JSON.stringify({ vector }),
      }
    );
    if (!res.ok)
      throw new Error(`Failed to enroll face vector: ${res.statusText}`);
    return res.json();
  },

  async enrollFaceImage(
    clientId: string,
    file: File
  ): Promise<{ ok: boolean; embedding_dim: number }> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(
      `${API_BASE_URL}/clients/${clientId}/face-image`,
      {
        method: "POST",
        headers: getMultipartHeaders(),
        body: formData,
      }
    );
    if (!res.ok)
      throw new Error(`Failed to enroll face image: ${res.statusText}`);
    return res.json();
  },
};

// 🔹 Detection API
export const detectionApi = {
  async detectImage(file: File, threshold?: number): Promise<DetectResult> {
    const formData = new FormData();
    formData.append("file", file);

    const url = threshold
      ? `${API_BASE_URL}/detect/image/?threshold=${threshold}`
      : `${API_BASE_URL}/detect/image/`;

    const res = await fetch(url, {
      method: "POST",
      headers: getMultipartHeaders(),
      body: formData,
    });
    if (!res.ok) throw new Error(`Failed to detect image: ${res.statusText}`);
    return res.json();
  },

  async detectVector(
    vector: number[],
    threshold?: number
  ): Promise<DetectResult> {
    const body: any = { vector };
    if (threshold !== undefined) body.threshold = threshold;

    const res = await fetch(`${API_BASE_URL}/detect/vector/`, {
      method: "POST",
      headers: getJsonHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Failed to detect vector: ${res.statusText}`);
    return res.json();
  },
};

// 🔹 Reports API
export const reportsApi = {
  async lateArrivals(day: string, cutoff: string): Promise<LateReport> {
    const res = await fetch(
      `${API_BASE_URL}/reports/late?day=${encodeURIComponent(
        day
      )}&cutoff=${encodeURIComponent(cutoff)}`,
      {
        headers: getJsonHeaders(),
      }
    );
    if (!res.ok) throw new Error(`Failed to fetch late report: ${res.statusText}`);
    return res.json();
  },

  async dailySummary(day: string): Promise<DailySummary> {
    const res = await fetch(
      `${API_BASE_URL}/reports/daily?day=${encodeURIComponent(day)}`,
      {
        headers: getJsonHeaders(),
      }
    );
    if (!res.ok)
      throw new Error(`Failed to fetch daily summary: ${res.statusText}`);
    return res.json();
  },
};
