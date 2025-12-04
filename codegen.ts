import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
	schema: "server/src/generated/schema.generated.graphqls",
	documents: ["app/documents/**/*.ts"],
	generates: {
		"./app/gql/": {
			preset: "client",
			config: {
				useTypeImports: true,
			},
		},
	},
	hooks: {
		afterAllFileWrite: ["npm run format"],
	},
};

export default config;
