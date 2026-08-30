# AI Decision Flow Builder

An interactive, visual workflow automation platform that combines **Next.js**, **React Flow**, **OpenRouter AI**, and **Inngest** to execute robust, branching logic steps driven by large language models.

---

## 📸 Project Screenshots

### 1. Interactive Visual Canvas & Event Console

_Users can create decision nodes, write custom prompts, link conditional branches (YES/NO), and monitor real-time event logs._
![AI Decision Flow Canvas](./assets/AI-Decision-Flow.png)

### 2. Inngest App Synchronization

_The Inngest local development server auto-detecting and syncing application endpoints._
![Synced Apps](./assets/Synced-Apps.png)

### 3. Function Registry

_The registered background workflow handler listening for workflow triggers._
![Functions](./assets/Functions.png)

### 4. Reliable Execution Traces & Outputs

_Detailed debugging view showcasing step timelines, input/output logs, and condition paths evaluated by the AI._
![Inngest Dev Server Execution Trace](./assets/Ingest-Dev-Server.png)

---

## 🚀 Key Features

- **Visual Graph Interface:** Powered by React Flow to support node creation, custom branching handles, edge styling, state saving (`localStorage`), and JSON exporting.
- **Reliable Background Execution:** Orchestrated entirely via **Inngest**, ensuring durable function retries, step isolation, and event-driven architecture.
- **Deterministic AI Logic:** Integrates with **OpenRouter AI** to turn complex natural language prompts into binary decision gates (`YES` / `NO`), driving downstream routing.
- **Live Monitoring Console:** Features a real-time terminal event log on the frontend canvas and an explicit diagnostic suite inside the Inngest Dev Dashboard.

---

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Workflow Orchestration:** Inngest SDK (`v4`)
- **Visual Graph Engine:** @xyflow/react
- **AI Provider:** OpenAI SDK configured via OpenRouter API
- **Styling:** Tailwind CSS

---

## ⚙️ Getting Started Locally

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/ai-decision-flow.git](https://github.com/your-username/ai-decision-flow.git)
   cd ai-decision-flow
   ```

## Install dependencies:

```bash
npm install
```

## Configure Environment Variables:

Create a `.env.local` file in the root directory and add your OpenRouter configuration:

```bash
OPENROUTER_API_KEY=your_openrouter_api_key_here
INNGEST_DEV=1
```

## Run the Development Environment:

Terminal 1 (Next.js App):

```bash
npm run dev
```

Terminal 2 (Inngest Dev Server):

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

## Access the Apps:

- Frontend Canvas: Navigate to `http://localhost:3000`

- Inngest Dashboard: Navigate to `http://localhost:8288`
