# Newtral Studio

Newtral Studio is an internal tool designed to help the Newtral team create on-brand content and professional PDF documents efficiently. It combines AI-powered drafting with a structured document builder.

## Features

### 1. Secure Access
- **Domain Restriction**: Access is limited to users with `@newtral.io` email addresses.
- **Password Protection**: Requires a secure password for entry.
- **Session Management**: Simple session handling with auto-logout capability.

### 2. AI Content Assistant
- **Team-Specific Tools**: Tailored prompts for Product, Sales, Marketing, and HR teams.
- **Dual Modes**:
    -   **AI Generate**: Create drafts using Google's Gemini model, aligned with Newtral's brand voice.
    -   **Manual Entry**: Write content directly for full control.
- **Usage Limits**: Standard users are limited to 10 AI generations per day. Admin users (`anuraag@newtral.io`) have unlimited access.

### 3. Document Creator
- **A4 PDF Generation**: specialized CSS ensures pixel-perfect A4 print output.
- **Brand Compliance**: Enforces Newtral's typography, colors, and layout standards.
- **Dynamic Templates**: Pre-built templates for Release Notes, Case Studies, and more.
- **Visual Assets**: Drag-and-drop image support with automatic grayscale options.

## Tech Stack
- **Frontend**: React + Vite
- **Styling**: Tailwind CSS + Vanilla CSS (for print precision)
- **Icons**: Lucide React
- **AI**: Google Gemini API

## Setup Instructions

1.  **Prerequisites**: Ensure you have Node.js (v16+) installed.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Environment Variables**:
    -   The API key is currently embedded for the demo. For production, move `apiKey` in `src/components/ContentEditor.jsx` to a `.env` file (`VITE_GEMINI_API_KEY`).
4.  **Run Locally**:
    ```bash
    npm run dev
    ```
    Access the app at `http://localhost:5173`.

## Deployment

To build the project for production:

```bash
npm run build
```

The output will be in the `dist` folder, ready to be deployed to any static host (Vercel, Netlify, AWS S3, etc.).

## Handoff Notes

-   **Print Styles**: The print layout relies heavily on `src/index.css`. Any changes to the document structure should be tested against the PDF output.
-   **Usage Tracking**: Currently uses `localStorage` for simplicity. For a robust solution, migrate this to a backend database.
