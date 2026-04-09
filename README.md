<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/190f1fd3-225d-4f10-8713-deb134028d8b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deployment

A GitHub Action workflow has been configured to automatically build and deploy this app to **GitHub Pages** upon any push to the `main` branch. 

## Git Configuration

The `.gitignore` has been updated to confidently exclude:
- Cache & logs: `node_modules`, `dist`, `logs/`, `*.log`
- Editor artifacts: `.vscode/`, `.idea`, `*.suo`
- Private vars: `.env*`
