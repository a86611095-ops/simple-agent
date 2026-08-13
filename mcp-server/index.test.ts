import test from "node:test";
import assert from "node:assert/strict";

import { handleHealthRequest } from "./index.ts";

test("GET /health returns status ok", () => {
  const responses: { statusCode?: number; headers?: Record<string, string>; body?: string } = {};

  const res = {
    writeHead(statusCode: number, headers?: Record<string, string>) {
      responses.statusCode = statusCode;
      responses.headers = headers ?? {};
    },
    end(body?: string) {
      responses.body = body ?? "";
    },
  };

  handleHealthRequest({ method: "GET", url: "/health" }, res);

  assert.equal(responses.statusCode, 200);
  assert.deepEqual(JSON.parse(responses.body ?? "{}"), { status: "ok" });
});
