/**
 * LegalLens API Client
 * Handles all communication with the FastAPI backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface Evidence {
    text: string;
    used_ocr: boolean;
    limited: boolean;
    names: string[];
    dates: string[];
    amounts: string[];
}

export interface Situation {
    situation: string;
    language: string;
    evidence: { filename: string; notes: string }[];
}

export interface Guidance {
    summary: string;
    limited_library: boolean;
    laws: {
        source: number;
        act: string;
        section: string;
        title: string | null;
        excerpt: string | null;
        url: string | null;
        relevance: string;
    }[];
    options: string[];
    steps: { action: string; contact: string; documents: string; timing: string }[];
}

export const documentKinds = ["Complaint", "Legal notice", "Letter", "Bail application", "Criminal complaint", "FIR quashing petition", "Vakalatnama"] as const;
export interface DraftDetails {
    kind: typeof documentKinds[number];
    recipient: string;
    goal: string;
}

export interface ChatRequest {
    message: string;
    act_filter?: string;
    top_k?: number;
    language?: string;
}

export interface Citation {
    index: number;
    act_name: string;
    section_number: string;
    title: string | null;
    content_snippet: string;
}

export interface ChatResponse {
    answer: string;
    citations: Citation[];
    query_intent: string;
    is_relevant: boolean;
}

export interface HealthResponse {
    status: string;
    database: string;
    embedding_model: string;
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const headers = new Headers(options.headers);
        if (typeof options.body === "string") headers.set("Content-Type", "application/json");
        const response = await fetch(url, { ...options, headers });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(typeof error.detail === "string" ? error.detail : `Request failed (${response.status}). Please check your input.`);
        }

        return response.json();
    }

    analyzeEvidence(file: File) {
        const body = new FormData();
        body.append("file", file);
        return this.request<Evidence>("/api/case/evidence", { method: "POST", body });
    }

    guidance(situation: Situation) {
        return this.request<Guidance>("/api/case/guidance", {
            method: "POST", body: JSON.stringify(situation),
        });
    }

    draft(request: Situation & DraftDetails) {
        return this.request<{ text: string }>("/api/case/draft", {
            method: "POST", body: JSON.stringify(request),
        });
    }

    async getHealth(): Promise<HealthResponse> {
        return this.request<HealthResponse>("/health");
    }

    /**
     * Send chat message and get RAG response
     */
    async chat(request: ChatRequest): Promise<ChatResponse> {
        return this.request<ChatResponse>("/api/chat/", {
            method: "POST",
            body: JSON.stringify(request),
        });
    }

    /**
     * Check if API is available
     */
    async isAvailable(): Promise<boolean> {
        try {
            await this.getHealth();
            return true;
        } catch {
            return false;
        }
    }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for custom instances
export default ApiClient;
