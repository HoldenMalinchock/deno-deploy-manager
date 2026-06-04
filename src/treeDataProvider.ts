import * as vscode from 'vscode';
import { DenoDeployAPI, App, Organization } from './api/denoDeployApi';

export class DenoDeployTreeDataProvider implements vscode.TreeDataProvider<TreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<TreeItem | undefined | null | void> =
    new vscode.EventEmitter<TreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<TreeItem | undefined | null | void> =
    this._onDidChangeTreeData.event;

  private api: DenoDeployAPI;
  private organizations: Organization[] = [];
  private appsMap: Map<string, App[]> = new Map();

  constructor(private token: string) {
    this.api = new DenoDeployAPI(token);
  }

  refresh(): void {
    this.organizations = [];
    this.appsMap.clear();
    this._onDidChangeTreeData.fire(null);
  }

  getTreeItem(element: TreeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: TreeItem): Promise<TreeItem[]> {
    if (!element) {
      // Root level: organizations
      return this.getOrganizations();
    }

    if (element.contextValue === 'organization') {
      // Organization level: apps
      return this.getAppsForOrganization(element.id);
    }

    return [];
  }

  private async getOrganizations(): Promise<TreeItem[]> {
    try {
      this.organizations = await this.api.getOrganizations();
      return this.organizations.map(org =>
        new OrgTreeItem(org.id, org.name, vscode.TreeItemCollapsibleState.Collapsed)
      );
    } catch (error) {
      console.error('Error fetching organizations:', error);
      return [
        new ErrorTreeItem(
          'Failed to load organizations. Check your auth token.'
        ),
      ];
    }
  }

  private async getAppsForOrganization(orgId: string): Promise<TreeItem[]> {
    try {
      if (!this.appsMap.has(orgId)) {
        const apps = await this.api.getApps(orgId);
        this.appsMap.set(orgId, apps);
      }

      const apps = this.appsMap.get(orgId) || [];
      return apps.map(
        app =>
          new AppTreeItem(
            app.id,
            app.name,
            app.status || 'unknown',
            app.updatedAt,
            orgId,
            vscode.TreeItemCollapsibleState.None
          )
      );
    } catch (error) {
      console.error('Error fetching apps:', error);
      return [new ErrorTreeItem('Failed to load apps')];
    }
  }
}

export class TreeItem extends vscode.TreeItem {
  constructor(
    public id: string,
    label: string,
    public contextValue: string,
    collapsibleState: vscode.TreeItemCollapsibleState = vscode.TreeItemCollapsibleState.None
  ) {
    super(label, collapsibleState);
  }
}

class OrgTreeItem extends TreeItem {
  constructor(id: string, label: string, collapsibleState: vscode.TreeItemCollapsibleState) {
    super(id, label, 'organization', collapsibleState);
    this.iconPath = new vscode.ThemeIcon('organization');
  }
}

class AppTreeItem extends TreeItem {
  constructor(
    id: string,
    label: string,
    private status: string,
    private lastUpdated: string,
    private orgId: string,
    collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(id, label, 'app', collapsibleState);

    const statusIcons: Record<string, string> = {
      'success': '✓',
      'failure': '✕',
      'pending': '◌',
      'running': '⚡',
      'unknown': '?',
    };

    const statusIcon = statusIcons[this.status] || '?';

    this.description = `${statusIcon} ${this.status}`;
    this.tooltip = `Status: ${this.status}\nLast updated: ${new Date(lastUpdated).toLocaleString()}`;

    const iconMap: Record<string, string> = {
      'success': 'pass',
      'failure': 'error',
      'pending': 'clock',
      'running': 'sync',
      'unknown': 'question',
    };

    this.iconPath = new vscode.ThemeIcon(iconMap[this.status] || 'question');

    this.command = {
      title: 'Open in Browser',
      command: 'deno-deploy-manager.openInBrowser',
      arguments: [orgId, id],
    };
  }
}

class ErrorTreeItem extends TreeItem {
  constructor(message: string) {
    super('error', message, 'error');
    this.iconPath = new vscode.ThemeIcon('error');
  }
}
