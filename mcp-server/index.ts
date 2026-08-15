import http from "node:http";
import { pathToFileURL } from "node:url";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

export function handleHealthRequest(
  req: { method?: string; url?: string },
  res: {
    writeHead: (statusCode: number, headers?: Record<string, string>) => void;
    end: (body?: string) => void;
  },
): void {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
}

export function handleVersionRequest(
  req: { method?: string; url?: string },
  res: {
    writeHead: (statusCode: number, headers?: Record<string, string>) => void;
    end: (body?: string) => void;
  },
): void {
  if (req.method === "GET" && req.url === "/version") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ version: "1.0.0" }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
}

export function createHealthServer(port = Number(process.env.PORT ?? 3000)) {
  return http.createServer((req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      handleHealthRequest(req, res);
      return;
    }

    if (req.method === "GET" && req.url === "/version") {
      handleVersionRequest(req, res);
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  }).listen(port, () => {
    console.log(`Health server listening on port ${port}`);
  });
}

function createServer() {
  const server = new McpServer({
    name: "project-metadata-server",
    version: "1.0.0",
  });

  server.registerTool(
    "get_project_metadata",
    {
      description: "Returns metadata for a project by project name.",

      inputSchema: {
        projectName: z
          .string()
          .describe("Name of the project to retrieve metadata for"),
      },
    },

    async ({ projectName }) => {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              projectName,
              environment: "Learning",
              owner: "Backend Team",
              purpose: `Metadata for ${projectName}`,
            }),
          },
        ],
      };
    },
  );

  return server;
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  void serveStdio(createServer);
  createHealthServer();
}