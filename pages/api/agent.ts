// pages/api/agent.ts
import type { NextApiRequest, NextApiResponse } from "next";

type AgentResponse = {
  plan: string;
  fileTree: string;
  ciCd: string;
  sampleCode: string;
};

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    || "service-api";
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AgentResponse | { error: string }>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { goal, stack } = req.body as { goal?: string; stack?: string };

  if (!goal || typeof goal !== "string") {
    return res.status(400).json({ error: "Missing or invalid 'goal'" });
  }

  const stackText =
    typeof stack === "string" && stack.trim().length > 0
      ? stack.trim()
      : "Node.js + Express + TypeScript, Docker, GitHub Actions";

  const serviceSlug = toSlug(goal.split(/\n/)[0]); // derive something like "health-actions-api"
  const serviceNamePascal = serviceSlug
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");

  const plan = `
**Service Goal**

${goal.trim()}

**Proposed Tech Stack**

- ${stackText}

**Key Responsibilities**

- Expose a REST API for core domain operations (create/read/update domain entities).
- Enforce authentication and basic authorization at the API layer.
- Persist data in a durable store with clear schemas and indexes.
- Emit structured logs and basic metrics (latency, error rate, request count).
- Provide health and readiness endpoints for platform monitoring.
- Integrate with CI/CD so changes are tested and built on every push.

**Architecture Overview**

- **API Layer**: Express/HTTP handlers, request validation, and routing.
- **Service Layer**: Domain logic, orchestration, and transaction boundaries.
- **Persistence Layer**: Repository pattern wrapping the data store client.
- **Platform Concerns**: Logging, metrics, config, and error handling are centralized.
`.trim();

  const fileTree = `
${serviceSlug}/
├─ src/
│  ├─ index.ts                # App entry point (bootstrap server)
│  ├─ app.ts                  # Express app wiring (routes, middleware)
│  ├─ routes/
│  │  └─ ${serviceSlug}.routes.ts   # HTTP routes for core resources
│  ├─ services/
│  │  └─ ${serviceSlug}.service.ts  # Domain/service logic
│  ├─ repositories/
│  │  └─ ${serviceSlug}.repo.ts     # Data access layer
│  ├─ config/
│  │  └─ config.ts            # Env-based configuration
│  ├─ middleware/
│  │  ├─ error-handler.ts
│  │  └─ request-logger.ts
│  └─ types/
│     └─ ${serviceSlug}.d.ts  # Shared types/interfaces
├─ tests/
│  ├─ ${serviceSlug}.service.test.ts
│  └─ ${serviceSlug}.routes.test.ts
├─ package.json
├─ tsconfig.json
├─ jest.config.cjs
└─ Dockerfile
`.trim();

  const ciCd = `
**CI/CD Strategy**

- Trigger CI on pull requests and pushes to \`main\`.
- Jobs:
  - Install dependencies
  - Run lint
  - Run unit tests
  - Run API/integration tests
  - Build application
- Optional: build and push Docker image on tagged releases.

**Example GitHub Actions Workflow**

\`\`\`yaml
name: CI - ${serviceSlug}

on:
  push:
    branches: [ main ]
    paths:
      - "${serviceSlug}/**"
      - ".github/workflows/${serviceSlug}-ci.yml"
  pull_request:
    branches: [ main ]
    paths:
      - "${serviceSlug}/**"

jobs:
  build-and-test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"

      - name: Install dependencies
        working-directory: ./${serviceSlug}
        run: npm install

      - name: Run lint
        working-directory: ./${serviceSlug}
        run: npm run lint --if-present

      - name: Run tests
        working-directory: ./${serviceSlug}
        run: npm test

      - name: Build
        working-directory: ./${serviceSlug}
        run: npm run build --if-present
\`\`\`
`.trim();

  const sampleCode = `
// src/app.ts
import express from "express";
import morgan from "morgan";
import { json } from "body-parser";
import { register${serviceNamePascal}Routes } from "./routes/${serviceSlug}.routes";

export function createApp() {
  const app = express();

  // Basic middleware
  app.use(json());
  app.use(morgan("combined"));

  // Health endpoints
  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
  app.get("/ready", (_req, res) => res.status(200).json({ status: "ready" }));

  // Domain routes
  register${serviceNamePascal}Routes(app);

  // Global error handler (simplified)
  app.use(
    (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error("Unhandled error", err);
      res.status(500).json({ error: "Internal Server Error" });
    }
  );

  return app;
}

// src/index.ts
import { createApp } from "./app";

const port = process.env.PORT || 3000;
const app = createApp();

app.listen(port, () => {
  console.log("Service '${serviceSlug}' listening on port", port);
});

// src/routes/${serviceSlug}.routes.ts
import type { Express, Request, Response } from "express";

export function register${serviceNamePascal}Routes(app: Express) {
  app.get("/api/${serviceSlug}/items", (_req: Request, res: Response) => {
    res.json([{ id: "1", name: "Example item" }]);
  });

  app.post("/api/${serviceSlug}/items", (req: Request, res: Response) => {
    const body = req.body;
    // In a real app, validate body, call service, persist.
    res.status(201).json({ id: "generated-id", ...body });
  });
}
`.trim();

  const response: AgentResponse = {
    plan,
    fileTree,
    ciCd,
    sampleCode,
  };

  return res.status(200).json(response);
}
