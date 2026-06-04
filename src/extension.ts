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
  const initializeTreeView = async (token: string, orgUsername: string) => {
    if (!treeDataProvider) {
      treeDataProvider = new DenoDeployTreeDataProvider(token, orgUsername);

      const treeView = vscode.window.createTreeView('denoDeployExplorer', {
        treeDataProvider,
        showCollapseAll: true,
      });

      context.subscriptions.push(treeView);
      console.log('Deno Deploy tree view initialized');
    }
  };

  // Check if token and org username exist
  const token = await credentialsManager.getToken();
  const orgUsername = await credentialsManager.getOrgUsername();
  const isAuthenticated = !!token && !!orgUsername;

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

          // Prompt for org username if not set
          const currentOrgUsername = await credentialsManager.getOrgUsername();
          if (!currentOrgUsername) {
            await vscode.commands.executeCommand('deno-deploy-manager.setOrgUsername');
          } else {
            // Initialize tree view and refresh
            await initializeTreeView(token, currentOrgUsername);
            await vscode.commands.executeCommand('setContext', 'denoDeployAuthenticated', true);
            await vscode.commands.executeCommand('deno-deploy-manager.refresh');
          }
        } catch (error) {
          vscode.window.showErrorMessage(
            'Failed to validate token. Please check your token and try again.'
          );
        }
      }
    }
  );

  const setOrgUsernameCommand = vscode.commands.registerCommand(
    'deno-deploy-manager.setOrgUsername',
    async () => {
      const orgUsername = await vscode.window.showInputBox({
        prompt: 'Enter your Deno Deploy organization username',
        ignoreFocusOut: true,
      });

      if (orgUsername) {
        await credentialsManager.setOrgUsername(orgUsername);
        vscode.window.showInformationMessage('Organization username saved successfully!');

        const token = await credentialsManager.getToken();
        if (token) {
          // Initialize tree view and refresh
          await initializeTreeView(token, orgUsername);
          await vscode.commands.executeCommand('setContext', 'denoDeployAuthenticated', true);
          await vscode.commands.executeCommand('deno-deploy-manager.refresh');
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
    async (appSlug: string) => {
      try {
        const token = await credentialsManager.getToken();
        const orgUsername = await credentialsManager.getOrgUsername();
        if (!token || !orgUsername) {
          vscode.window.showErrorMessage('Authentication not configured');
          return;
        }

        const api = new DenoDeployAPI(token, orgUsername);
        const url = await api.getAppUrl(appSlug);
        vscode.env.openExternal(vscode.Uri.parse(url));
      } catch (error) {
        vscode.window.showErrorMessage('Failed to open app in browser');
      }
    }
  );

  context.subscriptions.push(setTokenCommand, setOrgUsernameCommand, refreshCommand, openInBrowserCommand);

  // Initialize tree view if fully authenticated
  if (isAuthenticated && token && orgUsername) {
    await initializeTreeView(token, orgUsername);
    vscode.window.showInformationMessage('Deno Deploy Manager ready! Your apps are shown in the sidebar.');
  } else if (token && !orgUsername) {
    // Token is set but org username is not
    const response = await vscode.window.showInformationMessage(
      'Deno Deploy Manager: Please set your organization username',
      'Set Username'
    );

    if (response === 'Set Username') {
      await vscode.commands.executeCommand('deno-deploy-manager.setOrgUsername');
    }
  } else {
    // Token is not set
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
