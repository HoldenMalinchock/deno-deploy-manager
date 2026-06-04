import * as vscode from 'vscode';

const TOKEN_STORAGE_KEY = 'denoDeployToken';
const ORG_USERNAME_STORAGE_KEY = 'denoDeployOrgUsername';

export class CredentialsManager {
  constructor(private secretStorage: vscode.SecretStorage) {}

  async getToken(): Promise<string | undefined> {
    return await this.secretStorage.get(TOKEN_STORAGE_KEY);
  }

  async setToken(token: string): Promise<void> {
    await this.secretStorage.store(TOKEN_STORAGE_KEY, token);
  }

  async deleteToken(): Promise<void> {
    await this.secretStorage.delete(TOKEN_STORAGE_KEY);
  }

  async hasToken(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }

  async getOrgUsername(): Promise<string | undefined> {
    return await this.secretStorage.get(ORG_USERNAME_STORAGE_KEY);
  }

  async setOrgUsername(username: string): Promise<void> {
    await this.secretStorage.store(ORG_USERNAME_STORAGE_KEY, username);
  }

  async deleteOrgUsername(): Promise<void> {
    await this.secretStorage.delete(ORG_USERNAME_STORAGE_KEY);
  }

  async hasOrgUsername(): Promise<boolean> {
    const username = await this.getOrgUsername();
    return !!username;
  }
}
