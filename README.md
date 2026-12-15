# Bhardwaj Brothers Tech Hub (`bbthdabhra.web.app`)

Official website, 3D interactive studio showcase, and Firebase-powered owner dashboard for **Bhardwaj Brothers Tech Hub** in **Dabhra, Chhattisgarh**.

## Running & Building in VS Code (Vite)

1. Open this folder in **VS Code** (`File -> Open Folder...`).
2. Open the VS Code integrated terminal (`Ctrl + \``) and install dependencies first:
   ```bash
   npm install
   ```
3. Start the local Vite dev server:
   ```bash
   npm run dev
   ```
4. Build the production bundle into `dist/`:
   ```bash
   npm run build
   ```
5. Preview the production build locally:
   ```bash
   npm run preview
   ```

## Deploying to Firebase (`bbthdabhra.web.app`)

1. Install the Firebase CLI if needed:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. Select your Firebase project (`bbthdabhra`):
   ```bash
   firebase use bbthdabhra
   ```
3. Build and deploy hosting + Firestore rules:
   ```bash
   npm run build
   firebase deploy --only hosting,firestore:rules
   ```
