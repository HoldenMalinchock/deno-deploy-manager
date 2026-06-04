interface Organization {
  id: string;
  name: string;
}

interface Deployment {
  id: string;
  status: string;
  createdAt: string;
}

interface Deployment_ {
  id: string;
  status: string;
  createdAt: string;
}

export interface App {
  id: string;
  name: string;
  organizationId: string;
  deploymentId: string | null;
  createdAt: string;
  updatedAt: string;
  lastDeployment?: Deployment;
  status?: string;
}

export class DenoDeployAPI {
  private baseUrl = 'https://api.deno.com/v1';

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
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }

  async getOrganizations(): Promise<Organization[]> {
    return this.fetch<Organization[]>('/organizations');
  }

  async getApps(organizationId: string): Promise<App[]> {
    const response = await this.fetch<{
      deployments: App[];
    }>(`/organizations/${organizationId}/deployments`);

    // Enhance apps with deployment status
    return response.deployments.map(app => ({
      ...app,
      status: app.status || 'pending',
    }));
  }

  async getDeploymentStatus(organizationId: string, deploymentId: string): Promise<Deployment> {
    return this.fetch<Deployment>(
      `/organizations/${organizationId}/deployments/${deploymentId}`
    );
  }

  async getAppUrl(organizationId: string, appId: string): Promise<string> {
    return `https://dash.deno.com/organizations/${organizationId}/deployments/${appId}`;
  }
}
