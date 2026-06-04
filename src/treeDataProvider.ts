import * as vscode from 'vscode';
import { DenoDeployAPI, App } from './api/denoDeployApi';

export class DenoDeployTreeDataProvider implements vscode.TreeDataProvider<TreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<TreeItem | undefined | null | void> =
    new vscode.EventEmitter<TreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<TreeItem | undefined | null | void> =
    this._onDidChangeTreeData.event;

  private api: DenoDeployAPI;
  private apps: App[] = [];

  constructor(private token: string, private orgUsername: string) {
    this.api = new DenoDeployAPI(token, orgUsername);
  }

  refresh(): void {
    this.apps = [];
    this._onDidChangeTreeData.fire(null);
  }

  getTreeItem(element: TreeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: TreeItem): Promise<TreeItem[]> {
    if (!element) {
      // Root level: apps
      return this.getApps();
    }

    return [];
  }

  private async getApps(): Promise<TreeItem[]> {
    try {
      this.apps = await this.api.getApps();
      return this.apps.map(
        app =>
          new AppTreeItem(
            app.id,
            app.slug,
            app.slug,
            app.updated_at,
            vscode.TreeItemCollapsibleState.None
          )
      );
    } catch (error) {
      console.error('Error fetching apps:', error);
      return [
        new ErrorTreeItem(
          'Failed to load apps. Check your auth token.'
        ),
      ];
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

class AppTreeItem extends TreeItem {
  constructor(
    id: string,
    private slug: string,
    label: string,
    private lastUpdated: string,
    collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(id, label, 'app', collapsibleState);

    this.description = `Updated ${new Date(lastUpdated).toLocaleDateString()}`;
    this.tooltip = `Last updated: ${new Date(lastUpdated).toLocaleString()}`;
    this.iconPath = new vscode.ThemeIcon('rocket');

    this.command = {
      title: 'Open in Browser',
      command: 'deno-deploy-manager.openInBrowser',
      arguments: [slug],
    };
  }
}

class ErrorTreeItem extends TreeItem {
  constructor(message: string) {
    super('error', message, 'error');
    this.iconPath = new vscode.ThemeIcon('error');
  }
}
