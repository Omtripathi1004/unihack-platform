import {
  CatalogMetrics, EnrichedProduct, StructuredTransformResponse,
  SimilarityResult, AnomalyFlag,
  User, CrossReferenceItem, UnitConversionRequest, UnitConversionResponse,
  PunchoutGenerateRequest, PunchoutGenerateResponse, ComplianceAuditItem,
  PredictionRequest, PredictionResponse, BatchPredictionItem
} from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export const api = {
  // Metrics
  async getMetrics(): Promise<CatalogMetrics> {
    const res = await fetch(`${API_BASE}/api/metrics`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch catalog metrics');
    return res.json();
  },

  // Products
  async getProducts(params?: { category?: string; status?: string; search?: string }): Promise<EnrichedProduct[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.append('category', params.category);
    if (params?.status && params.status !== 'all') query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    
    const url = `${API_BASE}/api/products${query.toString() ? `?${query.toString()}` : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  async getProduct(id: string): Promise<EnrichedProduct> {
    const res = await fetch(`${API_BASE}/api/products/${id}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch product details');
    return res.json();
  },

  async updateProduct(id: string, updates: Partial<EnrichedProduct>): Promise<EnrichedProduct> {
    const res = await fetch(`${API_BASE}/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update product');
    return res.json();
  },

  async deleteProduct(id: string): Promise<{ message: string; id: string }> {
    const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete product');
    return res.json();
  },

  async resetSeeds(): Promise<{ message: string; total: number }> {
    const res = await fetch(`${API_BASE}/api/reset-seeds`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset seeds');
    return res.json();
  },

  // B2B Master Data & Cross-Reference Engine
  async getB2BCrossReferences(query?: string): Promise<CrossReferenceItem[]> {
    const q = query ? `?query=${encodeURIComponent(query)}` : '';
    const res = await fetch(`${API_BASE}/api/b2b/cross-references${q}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch B2B cross-references');
    return res.json();
  },

  async addB2BCrossReference(item: Partial<CrossReferenceItem>): Promise<CrossReferenceItem> {
    const res = await fetch(`${API_BASE}/api/b2b/cross-references`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to add B2B cross-reference');
    return res.json();
  },

  async normalizeSpecUnit(req: UnitConversionRequest): Promise<UnitConversionResponse> {
    const res = await fetch(`${API_BASE}/api/b2b/normalize-spec`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error('Failed to normalize spec unit');
    return res.json();
  },

  async generatePunchoutCart(req: PunchoutGenerateRequest): Promise<PunchoutGenerateResponse> {
    const res = await fetch(`${API_BASE}/api/b2b/punchout/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error('Failed to generate PunchOut cart');
    return res.json();
  },

  async getB2BComplianceAudit(): Promise<ComplianceAuditItem[]> {
    const res = await fetch(`${API_BASE}/api/b2b/compliance-audit`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch compliance audit');
    return res.json();
  },

  // Structured Transformer
  async transformStructured(req: {
    input_text: string;
    schema_type: string;
    custom_schema_prompt?: string;
    confidence_threshold?: number;
    strict_validation?: boolean;
  }): Promise<StructuredTransformResponse> {
    const res = await fetch(`${API_BASE}/api/transform/structured`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Transformation error' }));
      throw new Error(err.detail || 'Failed to transform data');
    }
    return res.json();
  },

  async getSchemas(): Promise<{ schemas: Array<{ id: string; name: string; icon: string; description: string }> }> {
    const res = await fetch(`${API_BASE}/api/schemas`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch schemas');
    return res.json();
  },

  // Intelligence
  async getDuplicates(): Promise<SimilarityResult[]> {
    const res = await fetch(`${API_BASE}/api/intelligence/duplicates`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch duplicates');
    return res.json();
  },

  async getAnomalies(): Promise<AnomalyFlag[]> {
    const res = await fetch(`${API_BASE}/api/intelligence/anomalies`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch anomalies');
    return res.json();
  },

  async fixAnomaly(productId: string, anomalyType: string): Promise<{ success: boolean; message: string; updated_product?: EnrichedProduct }> {
    const res = await fetch(`${API_BASE}/api/intelligence/fix-anomaly`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId, anomaly_type: anomalyType }),
    });
    if (!res.ok) throw new Error('Failed to auto-fix anomaly');
    return res.json();
  },

  async searchCatalog(query: string): Promise<{ query: string; results: any[] }> {
    const res = await fetch(`${API_BASE}/api/intelligence/search?q=${encodeURIComponent(query)}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to search catalog');
    return res.json();
  },

  async generateSynthetic(count: number = 5, category?: string): Promise<EnrichedProduct[]> {
    const res = await fetch(`${API_BASE}/api/tools/generate-synthetic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count, category }),
    });
    if (!res.ok) throw new Error('Failed to generate synthetic data');
    return res.json();
  },

  async dispatchWebhook(payload: { target_url: string; event_type?: string; secret_key?: string }): Promise<any> {
    const res = await fetch(`${API_BASE}/api/intelligence/webhook-dispatch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to dispatch webhook');
    return res.json();
  },

  // Auth
  async login(credentials: { email: string; password: string }): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Invalid credentials' }));
      throw new Error(err.detail || 'Login failed');
    }
    const data = await res.json();
    if (typeof window !== 'undefined' && data.token) {
      localStorage.setItem('omnidata_auth_token', data.token);
      localStorage.setItem('omnidata_user', JSON.stringify(data.user));
    }
    return data;
  },

  async register(payload: { email: string; password: string; name: string; role?: string }): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(err.detail || 'Registration failed');
    }
    const data = await res.json();
    if (typeof window !== 'undefined' && data.token) {
      localStorage.setItem('omnidata_auth_token', data.token);
      localStorage.setItem('omnidata_user', JSON.stringify(data.user));
    }
    return data;
  },

  async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('omnidata_auth_token');
      localStorage.removeItem('omnidata_user');
    }
  },

  async getCurrentUser(): Promise<User | null> {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem('omnidata_auth_token');
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/api/auth/me`, { headers, cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  },

  // Single & Batch Enrichment
  async enrichSingle(raw: any): Promise<EnrichedProduct> {
    const res = await fetch(`${API_BASE}/api/enrich/single`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(raw),
    });
    if (!res.ok) throw new Error('Failed to enrich product');
    return res.json();
  },

  async enrichBatch(products: any[]): Promise<any> {
    const res = await fetch(`${API_BASE}/api/enrich/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products, auto_normalize_units: true, generate_seo: true, confidence_threshold: 0.7 }),
    });
    if (!res.ok) throw new Error('Batch enrichment failed');
    return res.json();
  },

  // LightGBM Prediction Methods
  async predictSingle(req: PredictionRequest): Promise<PredictionResponse> {
    const res = await fetch(`${API_BASE}/api/predict/single`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error('Failed to run LightGBM prediction');
    return res.json();
  },

  async predictCatalogBatch(): Promise<{ predictions: BatchPredictionItem[] }> {
    const res = await fetch(`${API_BASE}/api/predict/batch-catalog`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to run batch predictions');
    return res.json();
  },

  async getModelInfo(): Promise<any> {
    const res = await fetch(`${API_BASE}/api/predict/model-info`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch model info');
    return res.json();
  },

  // AI Copilot
  async queryCopilot(req: { query: string; context?: Record<string, any> }): Promise<any> {
    const res = await fetch(`${API_BASE}/api/copilot/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error('Failed to query AI Copilot');
    return res.json();
  },

  // UniHack 2026 Hackathon Arena
  async getHackathonChallenges(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/api/hackathon/challenges`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch hackathon challenges');
    return res.json();
  },

  async getHackathonLeaderboard(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/api/hackathon/leaderboard`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch hackathon leaderboard');
    return res.json();
  },

  async evaluateHackathonSubmission(req: { challenge_id: string; model_name?: string; custom_input_text?: string }): Promise<any> {
    const res = await fetch(`${API_BASE}/api/hackathon/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error('Failed to evaluate hackathon challenge');
    return res.json();
  },

  // Platform Events & Telemetry
  async getPlatformEvents(params?: { limit?: number; event_type?: string; severity?: string }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.limit) q.append('limit', params.limit.toString());
    if (params?.event_type && params.event_type !== 'all') q.append('event_type', params.event_type);
    if (params?.severity && params.severity !== 'all') q.append('severity', params.severity);

    const url = `${API_BASE}/api/events${q.toString() ? `?${q.toString()}` : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch platform events');
    return res.json();
  },

  async clearPlatformEvents(): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/api/events/clear`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to clear events');
    return res.json();
  },

  // 3D Digital Twin Spec
  async getDigitalTwinSpec(productId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/api/3d/digital-twin/${productId}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch 3D digital twin');
    return res.json();
  }
};

