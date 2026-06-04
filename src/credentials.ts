import * as vscode from 'vscode';

const STORAGE_KEY = 'denoDeployToken';

export class CredentialsManager {
  constructor(private secretStorage: vscode.SecretStorage) {}

  async getToken(): Promise<string | undefined> {
    return await this.secretStorage.get(STORAGE_KEY);
  }

  async setToken(token: string): Promise<void> {
    await this.secretStorage.store(STORAGE_KEY, token);
  }

  async deleteToken(): Promise<void> {
    await this.secretStorage.delete(STORAGE_KEY);
  }

  async hasToken(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }
}
