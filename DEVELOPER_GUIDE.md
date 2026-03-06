# AI Cold Email Agent - Developer Guide

Welcome to the codebase for the AI Cold Email Agent! This document explains how the code is structured, what technologies are used, and how data flows through the application. 

## Tech Stack Overview
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS v4 + Custom CSS Variables (`globals.css`)
- **Icons**: Lucide React
- **CSV Parsing**: PapaParse
- **AI Integration**: Google Gemini (`@google/genai`)
- **Email Sending**: Nodemailer

---

## Directory Structure
Here is where you can find the core pieces of logic:

```text
mailapp/
├── src/
│   ├── app/
│   │   ├── page.tsx               # Entry point (Main Landing Page)
│   │   ├── layout.tsx             # Global HTML layout and metadata
│   │   ├── globals.css            # Tailwind configuration and custom design tokens
│   │   └── api/
│   │       ├── generate/          # Backend API: Calls Google Gemini AI
│   │       │   └── route.ts
│   │       └── send/              # Backend API: Sends emails via Nodemailer
│   │           └── route.ts
│   ├── components/
│   │   ├── AppHome.tsx            # Main state container bridging Upload & Dashboard
│   │   ├── CsvUploader.tsx        # Drag & drop component; parses CSV to JSON
│   │   └── Dashboard.tsx          # Main UI to view contacts, edit AI emails, and hit "Send"
│   └── lib/
│       └── utils.ts               # Helper functions (e.g., merging Tailwind classes)
```

---

## Key Components Explained

### 1. `src/components/CsvUploader.tsx` (Data Ingestion)
This is the drag-and-drop zone. 
- **What it does:** It takes a raw `.csv` file uploaded by the user and reads it using the `papaparse` library.
- **The Magic:** Instead of just giving back a flat list of columns, it contains a custom `findValue` function. This function maps messy CSV column headers (like `Company Name for Emails`, `First Name`, `Contact.first_name`) into a strict, deeply nested JSON structure (`CsvContact`).
- **Flow:** Once parsed successfully, it calls the `onUploadSuccess` prop to pass the formatted JSON data up to the parent `AppHome` component.

### 2. `src/components/AppHome.tsx` (The Brain Route)
This component acts as the Traffic Controller.
- **What it does:** It holds the `contacts` array in React state. 
- **Flow:** When the app first loads, `contacts` is empty, so it shows the `CsvUploader`. Once the uploader finishes and passes data up, `AppHome` hides the uploader and reveals the `Dashboard`, passing the parsed contacts down as a prop.

### 3. `src/components/Dashboard.tsx` (The UI Engine)
This is where the user spends most of their time.
- **What it does:** It displays a sidebar list of all parsed contacts. When you click a contact, the main panel shows their details.
- **AI Generation (`handleGenerate`):** When you click "Generate Strategy", this component makes a `POST` request to our local backend at `/api/generate`, sending the selected prospect's Name, Title, and Company data.
- **Sending (`handleSend`):** When you click "Send Campaign", it takes the Subject and Body you generated (or manually edited) and makes a `POST` request to `/api/send`.

### 4. `src/app/api/generate/route.ts` (The AI Backend)
This is a serverless Next.js API route that runs on the backend securely (so your API keys are hidden).
- **What it does:** It receives the prospect data from the Dashboard. It injects this data into a massive **System Prompt** designed with Sam McKenna's "Show Me You Know Me" cold email constraints.
- **The Model:** It calls the `gemini-2.5-flash` Google model. We enforce it to return a pure JSON string containing a `subject` and `body`.
- **Flow:** It parses the AI's JSON string and returns it safely to the frontend Dashboard component.

### 5. `src/app/api/send/route.ts` (The Email Backend)
Another secure serverless API route.
- **What it does:** It uses `nodemailer` to connect to your configured Gmail account behind the scenes.
- **Security:** It reads your `SMTP_USER` and `SMTP_PASS` from the hidden `.env.local` file.
- **Flow:** It receives the target email, subject line, and HTML body from the Frontend Dashboard, packages it up, logs into Gmail using your App Password, and sends the email on your behalf.

---

## How Data Flows (The Lifecycle)
1. **User interaction:** Drops CSV -> `CsvUploader` parses it into JSON.
2. **State update:** JSON is stored in `AppHome` -> `Dashboard` renders the list.
3. **AI Request:** User clicks Generate -> `Dashboard` sends JSON to `/api/generate`.
4. **AI Generation:** `/api/generate` talks to Google Gemini -> Returns customized email text.
5. **Review:** User views email text in the `Dashboard` textarea and edits if needed.
6. **Send Request:** User clicks Send -> `Dashboard` sends the finalized Subject + Body + Target Email to `/api/send`.
7. **Delivery:** `/api/send` connects to Gmail via Nodemailer and dispatches the email to the prospect's inbox.
