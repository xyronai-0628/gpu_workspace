import { API_CONFIG } from '@/utils/constants';
import type { Template } from '@/utils/types';

const API_BASE = API_CONFIG.base_url;

export class TemplatesAPI {
  private static async request<T>(
    endpoint: string,
    token?: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}/api/v1${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
      headers,
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  static async getTemplates(token?: string): Promise<Template[]> {
    return this.request('/templates', token);
  }

  static async getTemplate(templateId: string, token?: string): Promise<Template> {
    return this.request(`/templates/${templateId}`, token);
  }

  static async getTemplatesByCategory(category: string, token?: string): Promise<Template[]> {
    return this.request(`/templates?category=${category}`, token);
  }

  static async createTemplate(token: string, template: Omit<Template, 'id' | 'created_at'>): Promise<Template> {
    return this.request('/templates', token, {
      method: 'POST',
      body: JSON.stringify(template),
    });
  }

  static async updateTemplate(token: string, templateId: string, updates: Partial<Template>): Promise<Template> {
    return this.request(`/templates/${templateId}`, token, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  static async deleteTemplate(token: string, templateId: string): Promise<void> {
    return this.request(`/templates/${templateId}`, token, {
      method: 'DELETE',
    });
  }

  static async getPopularTemplates(token?: string): Promise<Template[]> {
    return this.request('/templates/popular', token);
  }

  static async searchTemplates(query: string, token?: string): Promise<Template[]> {
    return this.request(`/templates/search?q=${encodeURIComponent(query)}`, token);
  }
}