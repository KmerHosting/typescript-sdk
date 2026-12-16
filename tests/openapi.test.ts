import { expect, test } from "bun:test";
import { operations } from "../src/index";

const METHODS = ["get", "post", "put", "patch", "delete"];

test("the operation table matches the published OpenAPI document", async () => {
  const document = await Bun.file(new URL("../openapi/openapi.json", import.meta.url)).json() as { paths: Record<string, Record<string, { operationId?: string }>> };
  const inSpec = Object.entries(document.paths)
    .flatMap(([path, methods]) => Object.entries(methods).filter(([method]) => METHODS.includes(method)).map(([method, spec]) => `${method.toUpperCase()} ${path} ${spec.operationId}`))
    .sort();
  const inTable = operations().map((op) => `${op.method} ${op.path} ${op.id}`).sort();
  expect(inTable).toEqual(inSpec);
});

test("every typed method of the client is an operation of the API", async () => {
  const source = await Bun.file(new URL("../src/client.ts", import.meta.url)).text();
  const paths = new Set(operations().map((op) => `${op.method} ${op.path.replace(/\{[^}]+\}/g, "{}")}`));
  const typed = [...source.matchAll(/this\.(?:request|mutate)\("(GET|POST|PUT|PATCH|DELETE)", [`"]([^`"]+)[`"]/g)]
    .map(([, method, path]) => `${method} ${path!.replace(/\$\{[^}]+\}/g, "{}")}`);
  expect(typed.length).toBeGreaterThan(40);
  for (const call of typed) expect(paths.has(call), call).toBe(true);
});
