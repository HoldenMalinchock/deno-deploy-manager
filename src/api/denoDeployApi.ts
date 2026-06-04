export interface App {
  id: string;
  slug: string;
  layers: unknown[];
  updated_at: string;
  created_at: string;
}

export class DenoDeployAPI {
  private baseUrl = 'https://api.deno.com/v2';

  constructor(private token: string, private orgUsername?: string) {}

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

  async getApps(): Promise<App[]> {
    try {
      const apps = await this.fetch<App[]>('/apps');
      return apps;
    } catch (error) {
      console.error('Error fetching apps:', error);
      return [];
    }
  }

  async getApp(appId: string): Promise<App> {
    return this.fetch<App>(`/apps/${appId}`);
  }

  async getAppUrl(appSlug: string): Promise<string> {
    if (!this.orgUsername) {
      throw new Error('Organization username not configured');
    }
    return `https://console.deno.com/${this.orgUsername}/${appSlug}`;
  }
}
