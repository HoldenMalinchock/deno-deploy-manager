export interface Organization {
  id: string;
  name: string;
}

export interface Deployment {
  id: string;
  status: 'success' | 'failure' | 'pending' | 'running';
  createdAt: string;
  updatedAt: string;
}

export interface App {
  id: string;
  name: string;
  organizationId: string;
  status: 'success' | 'failure' | 'pending' | 'running' | 'unknown';
  createdAt: string;
  updatedAt: string;
  lastDeploymentId?: string;
  lastDeployment?: Deployment;
  url?: string;
}

export class DenoDeployAPI {
  private baseUrl = 'https://api.deno.com/v2';

  constructor(private token: string) {}

  private async fetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`API Error: ${response.status} ${response.statusText}`, errorBody);
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }

  async getOrganizations(): Promise<Organization[]> {
    const response = await this.fetch<{
      organizations: Organization[];
    }>('/organizations');
    return response.organizations;
  }

  async getApps(organizationId: string): Promise<App[]> {
    try {
      const response = await this.fetch<{
        apps: App[];
      }>(`/organizations/${organizationId}/apps`);

      // Enhance apps with status
      return response.apps.map(app => ({
        ...app,
        status: app.status || 'unknown',
      }));
    } catch (error) {
      console.error('Error fetching apps:', error);
      return [];
    }
  }

  async getApp(organizationId: string, appId: string): Promise<App> {
    return this.fetch<App>(`/organizations/${organizationId}/apps/${appId}`);
  }

  async getDeploymentStatus(organizationId: string, deploymentId: string): Promise<Deployment> {
    return this.fetch<Deployment>(
      `/organizations/${organizationId}/deployments/${deploymentId}`
    );
  }

  async getAppUrl(organizationId: string, appId: string): Promise<string> {
    return `https://console.deno.com/organizations/${organizationId}/apps/${appId}`;
  }
}
