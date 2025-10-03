import { API_CONFIG } from '@/utils/constants';
import type { Instance, CreateInstanceRequest, InstanceMetrics } from '@/utils/types';

const API_BASE = API_CONFIG.base_url;

export class InstancesAPI {
  private static async request<T>(
    endpoint: string,
    token: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}/api/v1${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  static async getInstances(token: string): Promise<Instance[]> {
    return this.request('/instances', token);
  }

  static async getInstance(token: string, instanceId: string): Promise<Instance> {
    return this.request(`/instances/${instanceId}`, token);
  }

  static async createInstance(token: string, data: CreateInstanceRequest): Promise<Instance> {
    return this.request('/instances', token, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async startInstance(token: string, instanceId: string): Promise<Instance> {
    return this.request(`/instances/${instanceId}/start`, token, {
      method: 'POST',
    });
  }

  static async stopInstance(token: string, instanceId: string): Promise<Instance> {
    return this.request(`/instances/${instanceId}/stop`, token, {
      method: 'POST',
    });
  }

  static async restartInstance(token: string, instanceId: string): Promise<Instance> {
    return this.request(`/instances/${instanceId}/restart`, token, {
      method: 'POST',
    });
  }

  static async deleteInstance(token: string, instanceId: string): Promise<void> {
    return this.request(`/instances/${instanceId}`, token, {
      method: 'DELETE',
    });
  }

  static async getInstanceMetrics(token: string, instanceId: string): Promise<InstanceMetrics[]> {
    return this.request(`/instances/${instanceId}/metrics`, token);
  }

  static async getInstanceLogs(token: string, instanceId: string): Promise<string[]> {
    return this.request(`/instances/${instanceId}/logs`, token);
  }
}