# Deno Deploy Manager

A VS Code extension to manage your Deno Deploy organizations, apps, and deployments directly from your editor. Built with Deno and targeting Deno Deploy v2 API.

## Features

- 🔐 **Secure Authentication**: Safely store your Deno Deploy API token in VS Code's credential storage
- 📦 **Organization Management**: View all your organizations in the sidebar
- 🚀 **App Overview**: See all apps within each organization with their deployment status
- 📊 **Status Indicators**: Visual status indicators for each app (success, failure, pending, running)
- 🔗 **Quick Links**: Open apps directly in console.deno.com

## Installation

1. Clone this repository
2. Install [Deno](https://deno.land) (v1.30+)
3. Press `F5` in VS Code to open the extension development host

## Usage

### Setting Your Authentication Token

1. Run the command `Deno Deploy: Set Authentication Token`
2. Paste your Deno Deploy API token when prompted
3. The extension will validate the token and display your organizations and apps

### Viewing Your Apps

Once authenticated, your organizations and apps will appear in the "Deno Deploy" sidebar panel. Click on an organization to expand and see all apps within it.

### Viewing App Details

Each app shows:
- **Name**: The app's name
- **Status**: Current deployment status (success, failure, pending, running)
- **Last Updated**: When the app was last updated

### Opening Apps in Browser

Click on any app to open it directly in console.deno.com.

## Getting Your API Token

1. Go to [console.deno.com](https://console.deno.com)
2. Navigate to your organization settings
3. Create a new API token in the API Tokens section
4. Copy the token and use it in the extension

## Development

### Prerequisites

- Deno 1.30+
- VS Code 1.90+

### Build

```bash
deno task bundle
```

### Watch Mode (Auto-rebuild on file changes)

```bash
deno task bundle-watch
```

### Type Check

```bash
deno task check
```

### Lint

```bash
deno task lint
```

### Format Code

```bash
deno task fmt
```

### Run Extension

Press `F5` in VS Code to launch the extension development host.

## API Documentation

This extension uses the [Deno Deploy v2 API](https://api.deno.com/v2/docs) to interact with your deployments.

## License

MIT
