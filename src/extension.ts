import * as vscode from 'vscode';
import { CredentialsManager } from './credentials';
import { DenoDeployTreeDataProvider } from './treeDataProvider';
import { DenoDeployAPI } from './api/denoDeployApi';

let credentialsManager: CredentialsManager;
let treeDataProvider: DenoDeployTreeDataProvider | undefined;

export async function activate(context: vscode.ExtensionContext) {
  console.log('Deno Deploy Manager: activating...');

  credentialsManager = new CredentialsManager(context.secrets);

  // Helper function to initialize tree view
  const initializeTreeView = async (token: string) => {
    if (!treeDataProvider) {
      treeDataProvider = new DenoDeployTreeDataProvider(token);

      const treeView = vscode.window.createTreeView('denoDeployExplorer', {
        treeDataProvider,
        showCollapseAll: true,
      });

      context.subscriptions.push(treeView);
      console.log('Deno Deploy tree view initialized');
    }
  };

  // Check if token exists
  const token = await credentialsManager.getToken();
  const isAuthenticated = !!token;

  // Set context for conditional UI
  await vscode.commands.executeCommand('setContext', 'denoDeployAuthenticated', isAuthenticated);

  // Register commands
  const setTokenCommand = vscode.commands.registerCommand(
    'deno-deploy-manager.setToken',
    async () => {
      const token = await vscode.window.showInputBox({
        prompt: 'Enter your Deno Deploy API token',
        password: true,
        ignoreFocusOut: true,
      });

      if (token) {
        try {
          // Validate token by making a simple API call
          const api = new DenoDeployAPI(token);
          await api.getApps();

          await credentialsManager.setToken(token);
          vscode.window.showInformationMessage('Deno Deploy token saved successfully!');

          // Initialize tree view if not already done
          await initializeTreeView(token);

          // Update authentication context and refresh
          await vscode.commands.executeCommand('setContext', 'denoDeployAuthenticated', true);
          await vscode.commands.executeCommand('deno-deploy-manager.refresh');
        } catch (error) {
          vscode.window.showErrorMessage(
            'Failed to validate token. Please check your token and try again.'
          );
        }
      }
    }
  );

  const refreshCommand = vscode.commands.registerCommand(
    'deno-deploy-manager.refresh',
    async () => {
      if (treeDataProvider) {
        treeDataProvider.refresh();
      }
    }
  );

  const openInBrowserCommand = vscode.commands.registerCommand(
    'deno-deploy-manager.openInBrowser',
    async (appId: string) => {
      try {
        const token = await credentialsManager.getToken();
        if (!token) {
          vscode.window.showErrorMessage('No authentication token found');
          return;
        }

        const api = new DenoDeployAPI(token);
        const url = await api.getAppUrl(appId);
        vscode.env.openExternal(vscode.Uri.parse(url));
      } catch (error) {
        vscode.window.showErrorMessage('Failed to open app in browser');
      }
    }
  );

  context.subscriptions.push(setTokenCommand, refreshCommand, openInBrowserCommand);

  // Initialize tree view if authenticated
  if (isAuthenticated && token) {
    await initializeTreeView(token);
    vscode.window.showInformationMessage('Deno Deploy Manager ready! Your apps are shown in the sidebar.');
  } else {
    // Show prompt to set token
    const response = await vscode.window.showInformationMessage(
      'Deno Deploy Manager: Please set your authentication token',
      'Set Token'
    );

    if (response === 'Set Token') {
      await vscode.commands.executeCommand('deno-deploy-manager.setToken');
    }
  }
}

export function deactivate() {
  console.log('Deno Deploy Manager: deactivating...');
}
