import { defineConfig } from "orval";

// Django serves every route under /api/{lang}/, while the browser client
// already sits on /bff/ru (src/api/index.ts). Drop that prefix and its `lang`
// param, plus the `api_` drf-yasg puts on every operationId.
const PREFIX = "/api/{lang}";
const METHODS = ["get", "post", "put", "patch", "delete"] as const;

const isLangParam = (param: object): boolean =>
  "in" in param && param.in === "path" && "name" in param && param.name === "lang";

const withoutLang = <T extends { parameters?: object[] }>(node: T): T =>
  node.parameters ? { ...node, parameters: node.parameters.filter((param) => !isLangParam(param)) } : node;

export default defineConfig({
  "community-api": {
    input: {
      target: "https://motion.kassi.space/api/docs/?format=openapi",
      // Login/refresh go through Server Actions so tokens stay in httpOnly cookies.
      filters: { mode: "exclude", tags: ["Auth"] },
      override: {
        transformer: (spec) => {
          const paths = Object.fromEntries(
            Object.entries(spec.paths ?? {}).map(([path, item]) => {
              const next = withoutLang(item);
              for (const method of METHODS) {
                const operation = next[method];
                if (!operation) continue;
                next[method] = withoutLang({ ...operation, operationId: operation.operationId?.replace(/^api_/, "") });
              }
              return [path.replace(PREFIX, ""), next];
            }),
          );
          return { ...spec, paths };
        },
      },
    },
    output: {
      mode: "tags-split",
      target: "./src/api/generated/endpoints",
      schemas: "./src/api/generated/models",
      client: "react-query",
      httpClient: "axios",
      clean: true,
      override: {
        mutator: {
          path: "./src/api/index.ts",
          name: "customInstance",
        },
      },
    },
  },
});
