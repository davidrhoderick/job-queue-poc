This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
```
app/
  components/
    CreateQualificationForm.tsx
    FinalReview.tsx
    UpdateAnswersForm.tsx
    UpdateLocations.tsx
  documents/
    CreateQualification.mutation.ts
    Quote.mutation.ts
    Reset.mutation.ts
    SubmissionStatus.query.ts
    UpdateAnswers.mutation.ts
    UpdateLocations.mutation.ts
  gql/
    fragment-masking.ts
    gql.ts
    graphql.ts
    index.ts
  routes/
    home.tsx
  app.css
  root.tsx
  routes.ts
public/
  favicon.ico
server/
  src/
    generated/
      resolvers.generated.ts
      schema.generated.graphqls
      typeDefs.generated.ts
      types.generated.ts
    lib/
      build-job-id.ts
      job-status.ts
      submissions-queue.ts
      submissions-worker.ts
    schema/
      base/
        schema.graphql
      submissionQueue/
        resolvers/
          Mutation/
            createQualification.ts
            quote.ts
            reset.ts
            updateAnswers.ts
            updateLocations.ts
          Query/
            submissionStatus.ts
          CoverageLocation.ts
          Data.ts
          OperationStatus.ts
          PolicyPeriod.ts
          PrimaryInsured.ts
          QuestionAnswer.ts
          SubmissionStatus.ts
          UserError.ts
        schema.graphql
    server.ts
  codegen.ts
  package.json
  tsconfig.json
.dockerignore
.gitignore
biome.json
codegen.ts
Dockerfile
package.json
react-router.config.ts
README.md
tsconfig.json
vite.config.ts
```

# Files

## File: app/documents/CreateQualification.mutation.ts
````typescript
import { graphql } from "~/gql";

export const CREATE_QUALIFICATION = graphql(`
  mutation CreateQualification($input: CreateQualificationInput!) {
    createQualification(input: $input) {
      id
      status
    }
  }
`);
````

## File: app/documents/Quote.mutation.ts
````typescript
import { graphql } from "~/gql";

export const QUOTE = graphql(`
  mutation Quote($input: QuoteInput!) {
    quote(input: $input) {
      id
      status
    }
  }
`);
````

## File: app/documents/Reset.mutation.ts
````typescript
import { graphql } from "../gql";

export const RESET = graphql(`
  mutation Reset($transactionId: String) {
    reset(transactionId: $transactionId)
  }
`);
````

## File: app/documents/SubmissionStatus.query.ts
````typescript
import { graphql } from "~/gql";

export const SUBMISSION_STATUS = graphql(`
  query SubmissionStatus($id: String!) {
    submissionStatus(id: $id) {
      id
      status
      type
      data {
        transactionId
        primaryInsured {
          firstName
          lastName
          fein
        }
        questionAnswers {
          questionId
          answer
        }
        coverageLocations {
          state
          streetAddress1
          streetAddress2
          city
          zipCode
        }
        agencyId
        premium
      }
      errors {
        message
        path
      }
    }
  }
`);
````

## File: app/documents/UpdateAnswers.mutation.ts
````typescript
import { graphql } from "~/gql";

export const UPDATE_ANSWERS = graphql(`
  mutation UpdateAnswers($input: UpdateAnswersInput!) {
    updateAnswers(input: $input) {
      id
      status
    }
  }
`);
````

## File: app/documents/UpdateLocations.mutation.ts
````typescript
import { graphql } from "~/gql";

export const UPDATE_LOCATIONS = graphql(`
  mutation UpdateLocations($input: UpdateLocationsInput!) {
    updateLocations(input: $input) {
      id
      status
    }
  }
`);
````

## File: app/routes.ts
````typescript
import { type RouteConfig, index } from "@react-router/dev/routes";

export default [index("routes/home.tsx")] satisfies RouteConfig;
````

## File: server/src/lib/job-status.ts
````typescript
import { Job } from "bullmq";
import { SubmissionStatus } from "../generated/types.generated";
import { submissionsQueue } from "./submissions-queue";

const nameToType = (name?: Job["name"]): SubmissionStatus["type"] =>
	name
		? ({
				createQualification: "CREATE_QUALIFICATION",
				quote: "QUOTE",
				updateAnswers: "UPDATE_ANSWERS",
				updateLocations: "UPDATE_LOCATIONS",
			}[name] as SubmissionStatus["type"])
		: "UNKNOWN";

export async function jobStatus(id: Job["id"]): Promise<SubmissionStatus> {
	if (!id)
		return {
			id: "undefined",
			type: "UNKNOWN",
			status: "NOT_FOUND" as SubmissionStatus["status"],
		};

	const job = await Job.fromId(submissionsQueue, id);
	const type = nameToType(job?.name);

	if (!job)
		return {
			id,
			type,
			status: "NOT_FOUND" as SubmissionStatus["status"],
		};

	const state = await job.getState();

	const base = { type, id };

	// eslint-disable-next-line default-case
	switch (state) {
		case "waiting":
			return { ...base, status: "QUEUED" as SubmissionStatus["status"] };
		case "active":
			return { ...base, status: "IN_PROGRESS" as SubmissionStatus["status"] };
		case "completed":
			return {
				...base,
				status: "SUCCESS" as SubmissionStatus["status"],
				data: job.returnvalue,
			};
		case "failed":
			return {
				...base,
				status: "FAIL" as SubmissionStatus["status"],
				errors: [
					{
						message: job.failedReason,
					},
				],
			};
	}

	return { ...base, status: "UNKNOWN" as SubmissionStatus["status"] };
}
````

## File: server/src/schema/base/schema.graphql
````graphql
type Query
type Mutation
````

## File: server/src/schema/submissionQueue/resolvers/Mutation/createQualification.ts
````typescript
import type { MutationResolvers } from "./../../../../generated/types.generated";
import { submissionsQueue } from "../../../../lib/submissions-queue";
import crypto from "node:crypto";
import { jobStatus } from "../../../../lib/job-status";
import { buildJobId } from "../../../../lib/build-job-id";

export const createQualification: NonNullable<
	MutationResolvers["createQualification"]
> = async (_parent, { input }, _ctx) => {
	const { transactionId, firstName, lastName, fein, agencyId } = input;

	const payload = {
		primaryInsured: { firstName, lastName, fein },
		agencyId,
		transactionId,
	};

	const name = "createQualification";
	const jobId = buildJobId(
		transactionId ?? crypto.randomUUID(),
		name,
		payload,
		/*dedupe*/ true,
	);

	const job = await submissionsQueue.add(name, payload, { jobId });
	return jobStatus(job.id);
};
````

## File: server/src/schema/submissionQueue/resolvers/Mutation/quote.ts
````typescript
import { buildJobId } from "../../../../lib/build-job-id";
import { jobStatus } from "../../../../lib/job-status";
import { submissionsQueue } from "../../../../lib/submissions-queue";
import type { MutationResolvers } from "./../../../../generated/types.generated";
export const quote: NonNullable<MutationResolvers["quote"]> = async (
	_parent,
	{ input },
	_ctx,
) => {
	const { transactionId } = input;
	if (!transactionId) throw new Error("transactionId is required");

	const payload = { transactionId };
	const name = "quote";
	const jobId = buildJobId(transactionId, name, payload, true);

	const job = await submissionsQueue.add(name, payload, { jobId });
	return jobStatus(job.id);
};
````

## File: server/src/schema/submissionQueue/resolvers/Mutation/reset.ts
````typescript
import { resetFakePolicyPeriod } from "../../../../lib/submissions-worker";
import type { MutationResolvers } from "./../../../../generated/types.generated";
export const reset: NonNullable<MutationResolvers["reset"]> = async (
	_parent,
	_arg,
	_ctx,
) => {
	try {
		resetFakePolicyPeriod();
		return true;
	} catch (error) {
		console.error(error);
		return false;
	}
};
````

## File: server/src/schema/submissionQueue/resolvers/Mutation/updateAnswers.ts
````typescript
import { buildJobId } from "../../../../lib/build-job-id";
import { jobStatus } from "../../../../lib/job-status";
import { submissionsQueue } from "../../../../lib/submissions-queue";
import type { MutationResolvers } from "./../../../../generated/types.generated";
export const updateAnswers: NonNullable<
	MutationResolvers["updateAnswers"]
> = async (_parent, { input }, _ctx) => {
	const { transactionId, questionAnswers = [] } = input;
	if (!transactionId) throw new Error("transactionId is required");

	const payload = {
		transactionId,
		questionAnswers,
	};

	const name = "updateAnswers";
	const jobId = buildJobId(transactionId, name, payload, true);

	const job = await submissionsQueue.add(name, payload, { jobId });
	return jobStatus(job.id);
};
````

## File: server/src/schema/submissionQueue/resolvers/Mutation/updateLocations.ts
````typescript
import { buildJobId } from "../../../../lib/build-job-id";
import { jobStatus } from "../../../../lib/job-status";
import { submissionsQueue } from "../../../../lib/submissions-queue";
import type { MutationResolvers } from "./../../../../generated/types.generated";
export const updateLocations: NonNullable<
	MutationResolvers["updateLocations"]
> = async (_parent, { input }, _ctx) => {
	const { transactionId, coverageLocations = [] } = input;
	if (!transactionId) throw new Error("transactionId is required");

	const payload = {
		transactionId,
		coverageLocations,
	};

	const name = "updateLocations";
	const jobId = buildJobId(transactionId, name, payload, true);

	const job = await submissionsQueue.add(name, payload, { jobId });
	return jobStatus(job.id);
};
````

## File: server/src/schema/submissionQueue/resolvers/Query/submissionStatus.ts
````typescript
import type { QueryResolvers } from "./../../../../generated/types.generated";
import { jobStatus } from "../../../../lib/job-status";
export const submissionStatus: NonNullable<
	QueryResolvers["submissionStatus"]
> = async (_parent, { id }, _ctx) => {
	return jobStatus(id);
};
````

## File: server/src/schema/submissionQueue/resolvers/CoverageLocation.ts
````typescript
import type { CoverageLocationResolvers } from "./../../../generated/types.generated";
export const CoverageLocation: CoverageLocationResolvers = {
	/* Implement CoverageLocation resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/Data.ts
````typescript
import type { DataResolvers } from "./../../types.generated";
export const Data: DataResolvers = {
	/* Implement Data resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/OperationStatus.ts
````typescript
import type { OperationStatusResolvers } from "./../../types.generated";
export const OperationStatus: OperationStatusResolvers = {
	/* Implement OperationStatus resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/PolicyPeriod.ts
````typescript
import type { PolicyPeriodResolvers } from "./../../../generated/types.generated";
export const PolicyPeriod: PolicyPeriodResolvers = {
	/* Implement PolicyPeriod resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/PrimaryInsured.ts
````typescript
import type { PrimaryInsuredResolvers } from "./../../../generated/types.generated";
export const PrimaryInsured: PrimaryInsuredResolvers = {
	/* Implement PrimaryInsured resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/QuestionAnswer.ts
````typescript
import type { QuestionAnswerResolvers } from "./../../../generated/types.generated";
export const QuestionAnswer: QuestionAnswerResolvers = {
	/* Implement QuestionAnswer resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/SubmissionStatus.ts
````typescript
import type { SubmissionStatusResolvers } from "./../../../generated/types.generated";
export const SubmissionStatus: SubmissionStatusResolvers = {
	/* Implement SubmissionStatus resolver logic here */
};
````

## File: server/src/schema/submissionQueue/resolvers/UserError.ts
````typescript
import type { UserErrorResolvers } from "./../../types.generated";
export const UserError: UserErrorResolvers = {
	/* Implement UserError resolver logic here */
};
````

## File: .dockerignore
````
.react-router
build
node_modules
README.md
````

## File: .gitignore
````
.DS_Store
.env
/node_modules/

# React Router
/.react-router/
/build/
````

## File: biome.json
````json
{
	"$schema": "https://biomejs.dev/schemas/2.2.7/schema.json",
	"vcs": {
		"enabled": false,
		"clientKind": "git",
		"useIgnoreFile": false
	},
	"files": {
		"ignoreUnknown": false
	},
	"formatter": {
		"enabled": true,
		"indentStyle": "tab"
	},
	"linter": {
		"enabled": true,
		"rules": {
			"recommended": true,
			"style": {
				"useImportType": "off"
			},
			"correctness": {
				"useUniqueElementIds": "off"
			}
		}
	},
	"javascript": {
		"formatter": {
			"quoteStyle": "double"
		}
	},
	"assist": {
		"enabled": true,
		"actions": {
			"source": {
				"organizeImports": "off"
			}
		}
	}
}
````

## File: Dockerfile
````dockerfile
FROM node:20-alpine AS development-dependencies-env
COPY . /app
WORKDIR /app
RUN npm ci

FROM node:20-alpine AS production-dependencies-env
COPY ./package.json package-lock.json /app/
WORKDIR /app
RUN npm ci --omit=dev

FROM node:20-alpine AS build-env
COPY . /app/
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
RUN npm run build

FROM node:20-alpine
COPY ./package.json package-lock.json /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
WORKDIR /app
CMD ["npm", "run", "start"]
````

## File: app/components/UpdateAnswersForm.tsx
````typescript
import { useMutation } from "@apollo/client/react";
import type { Dispatch, SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { UPDATE_ANSWERS } from "~/documents/UpdateAnswers.mutation";

export default function UpdateAnswersForm({
	setId,
	transactionId,
}: Readonly<{
	setId: Dispatch<SetStateAction<undefined | string>>;
	transactionId?: string;
}>) {
	const [updateAnswers] = useMutation(UPDATE_ANSWERS, {
		onCompleted(data) {
			setId(data.updateAnswers.id);
		},
	});

	type FormValues = {
		transactionId: string;
		q1: "YES" | "NO";
		q2: "YES" | "NO";
	};

	const { register, handleSubmit } = useForm<FormValues>({
		defaultValues: { transactionId: transactionId ?? "" },
	});

	return (
		<div className="max-w-2xl ml-4 p-4">
			<h2 className="text-xl font-semibold mb-2">Update Answers</h2>
			<form
				className="grid grid-cols-1 gap-4"
				onSubmit={handleSubmit((data) =>
					updateAnswers({
						variables: {
							input: {
								transactionId: data.transactionId,
								questionAnswers: [
									{ questionId: "PRIOR_CLAIMS", answer: data.q1 },
									{ questionId: "HAZARDOUS_OPS", answer: data.q2 },
								],
							},
						},
					}),
				)}
			>
				<input
					type="hidden"
					id="transactionId"
					{...register("transactionId")}
				/>

				<fieldset className="flex flex-col gap-2">
					<legend className="text-sm font-medium">
						Any prior claims in the last 3 years?
					</legend>
					<div className="flex items-center gap-4">
						<label className="inline-flex items-center gap-2">
							<input type="radio" value="YES" {...register("q1")} />
							<span>Yes</span>
						</label>
						<label className="inline-flex items-center gap-2">
							<input type="radio" value="NO" {...register("q1")} />
							<span>No</span>
						</label>
					</div>
				</fieldset>

				<fieldset className="flex flex-col gap-2">
					<legend className="text-sm font-medium">
						Any hazardous operations?
					</legend>
					<div className="flex items-center gap-4">
						<label className="inline-flex items-center gap-2">
							<input type="radio" value="YES" {...register("q2")} />
							<span>Yes</span>
						</label>
						<label className="inline-flex items-center gap-2">
							<input type="radio" value="NO" {...register("q2")} />
							<span>No</span>
						</label>
					</div>
				</fieldset>

				<div>
					<button
						type="submit"
						className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
					>
						Submit
					</button>
				</div>
			</form>
		</div>
	);
}
````

## File: app/components/UpdateLocations.tsx
````typescript
import { useMutation } from "@apollo/client/react";
import type { Dispatch, SetStateAction } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { UPDATE_LOCATIONS } from "~/documents/UpdateLocations.mutation";

export default function UpdateLocationsForm({
	setId,
	transactionId,
}: Readonly<{
	setId: Dispatch<SetStateAction<undefined | string>>;
	transactionId: string;
}>) {
	const [updateLocations] = useMutation(UPDATE_LOCATIONS, {
		onCompleted(data) {
			setId(data.updateLocations.id);
		},
	});

	type FormValues = {
		transactionId: string;
		coverageLocations: Array<{
			state: string;
			streetAddress1?: string;
			streetAddress2?: string;
			city?: string;
			zipCode?: string;
		}>;
	};

	const { register, handleSubmit, control } = useForm<FormValues>({
		defaultValues: {
			transactionId,
			coverageLocations: [
				{
					state: "",
					streetAddress1: "",
					streetAddress2: "",
					city: "",
					zipCode: "",
				},
			],
		},
	});

	const { fields, append, remove } = useFieldArray({
		control,
		name: "coverageLocations",
	});

	return (
		<div className="max-w-3xl ml-4 p-4">
			<h2 className="text-xl font-semibold mb-2">Update Locations</h2>
			<form
				className="grid grid-cols-1 gap-4"
				onSubmit={handleSubmit((data) =>
					updateLocations({
						variables: {
							input: {
								transactionId: data.transactionId,
								coverageLocations: data.coverageLocations,
							},
						},
					}),
				)}
			>
				<input type="hidden" {...register("transactionId")} />

				{fields.map((field, index) => (
					<div
						key={field.id}
						className="rounded border border-gray-200 p-4 space-y-3"
					>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="flex flex-col">
								<label
									className="text-sm font-medium"
									htmlFor={`state-${index}`}
								>
									State
								</label>
								<input
									id={`state-${index}`}
									className="mt-1 rounded border border-gray-300 px-3 py-2"
									{...register(`coverageLocations.${index}.state` as const)}
								/>
							</div>
							<div className="flex flex-col">
								<label
									className="text-sm font-medium"
									htmlFor={`city-${index}`}
								>
									City
								</label>
								<input
									id={`city-${index}`}
									className="mt-1 rounded border border-gray-300 px-3 py-2"
									{...register(`coverageLocations.${index}.city` as const)}
								/>
							</div>
							<div className="flex flex-col">
								<label className="text-sm font-medium" htmlFor={`zip-${index}`}>
									Zip Code
								</label>
								<input
									id={`zip-${index}`}
									className="mt-1 rounded border border-gray-300 px-3 py-2"
									{...register(`coverageLocations.${index}.zipCode` as const)}
								/>
							</div>
							<div className="flex flex-col">
								<label
									className="text-sm font-medium"
									htmlFor={`addr1-${index}`}
								>
									Street Address 1
								</label>
								<input
									id={`addr1-${index}`}
									className="mt-1 rounded border border-gray-300 px-3 py-2"
									{...register(
										`coverageLocations.${index}.streetAddress1` as const,
									)}
								/>
							</div>
							<div className="flex flex-col">
								<label
									className="text-sm font-medium"
									htmlFor={`addr2-${index}`}
								>
									Street Address 2
								</label>
								<input
									id={`addr2-${index}`}
									className="mt-1 rounded border border-gray-300 px-3 py-2"
									{...register(
										`coverageLocations.${index}.streetAddress2` as const,
									)}
								/>
							</div>
						</div>
						<div className="flex justify-end">
							<button
								type="button"
								className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
								onClick={() => remove(index)}
							>
								Remove Location
							</button>
						</div>
					</div>
				))}

				<div className="flex gap-3">
					<button
						type="button"
						className="rounded bg-gray-200 px-3 py-2 hover:bg-gray-300"
						onClick={() =>
							append({
								state: "",
								streetAddress1: "",
								streetAddress2: "",
								city: "",
								zipCode: "",
							})
						}
					>
						Add Location
					</button>
					<button
						type="submit"
						className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
					>
						Submit
					</button>
				</div>
			</form>
		</div>
	);
}
````

## File: app/gql/fragment-masking.ts
````typescript
/* eslint-disable */
import type {
	ResultOf,
	DocumentTypeDecoration,
	TypedDocumentNode,
} from "@graphql-typed-document-node/core";
import type { FragmentDefinitionNode } from "graphql";
import type { Incremental } from "./graphql";

export type FragmentType<
	TDocumentType extends DocumentTypeDecoration<any, any>,
> = TDocumentType extends DocumentTypeDecoration<infer TType, any>
	? [TType] extends [{ " $fragmentName"?: infer TKey }]
		? TKey extends string
			? { " $fragmentRefs"?: { [key in TKey]: TType } }
			: never
		: never
	: never;

// return non-nullable if `fragmentType` is non-nullable
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType: FragmentType<DocumentTypeDecoration<TType, any>>,
): TType;
// return nullable if `fragmentType` is undefined
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType: FragmentType<DocumentTypeDecoration<TType, any>> | undefined,
): TType | undefined;
// return nullable if `fragmentType` is nullable
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType: FragmentType<DocumentTypeDecoration<TType, any>> | null,
): TType | null;
// return nullable if `fragmentType` is nullable or undefined
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType:
		| FragmentType<DocumentTypeDecoration<TType, any>>
		| null
		| undefined,
): TType | null | undefined;
// return array of non-nullable if `fragmentType` is array of non-nullable
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType: Array<FragmentType<DocumentTypeDecoration<TType, any>>>,
): Array<TType>;
// return array of nullable if `fragmentType` is array of nullable
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType:
		| Array<FragmentType<DocumentTypeDecoration<TType, any>>>
		| null
		| undefined,
): Array<TType> | null | undefined;
// return readonly array of non-nullable if `fragmentType` is array of non-nullable
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType: ReadonlyArray<FragmentType<DocumentTypeDecoration<TType, any>>>,
): ReadonlyArray<TType>;
// return readonly array of nullable if `fragmentType` is array of nullable
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType:
		| ReadonlyArray<FragmentType<DocumentTypeDecoration<TType, any>>>
		| null
		| undefined,
): ReadonlyArray<TType> | null | undefined;
export function useFragment<TType>(
	_documentNode: DocumentTypeDecoration<TType, any>,
	fragmentType:
		| FragmentType<DocumentTypeDecoration<TType, any>>
		| Array<FragmentType<DocumentTypeDecoration<TType, any>>>
		| ReadonlyArray<FragmentType<DocumentTypeDecoration<TType, any>>>
		| null
		| undefined,
): TType | Array<TType> | ReadonlyArray<TType> | null | undefined {
	return fragmentType as any;
}

export function makeFragmentData<
	F extends DocumentTypeDecoration<any, any>,
	FT extends ResultOf<F>,
>(data: FT, _fragment: F): FragmentType<F> {
	return data as FragmentType<F>;
}
export function isFragmentReady<TQuery, TFrag>(
	queryNode: DocumentTypeDecoration<TQuery, any>,
	fragmentNode: TypedDocumentNode<TFrag>,
	data:
		| FragmentType<TypedDocumentNode<Incremental<TFrag>, any>>
		| null
		| undefined,
): data is FragmentType<typeof fragmentNode> {
	const deferredFields = (
		queryNode as {
			__meta__?: { deferredFields: Record<string, (keyof TFrag)[]> };
		}
	).__meta__?.deferredFields;

	if (!deferredFields) return true;

	const fragDef = fragmentNode.definitions[0] as
		| FragmentDefinitionNode
		| undefined;
	const fragName = fragDef?.name?.value;

	const fields = (fragName && deferredFields[fragName]) || [];
	return fields.length > 0 && fields.every((field) => data && field in data);
}
````

## File: app/gql/index.ts
````typescript
export * from "./fragment-masking";
export * from "./gql";
````

## File: server/src/lib/build-job-id.ts
````typescript
import crypto from "node:crypto";

export const safePart = (s: string) => s.replace(/[:]/g, "-"); // sanitize just in case

export const buildJobId = (
	transactionId: string,
	name: string,
	payload?: unknown,
	dedupe = true,
) => {
	const base = `${safePart(transactionId)}__${safePart(name)}`;
	if (!dedupe) return `${base}__${crypto.randomUUID()}`;
	const h = crypto
		.createHash("sha1")
		.update(JSON.stringify(payload ?? ""))
		.digest("hex");
	return `${base}__${h}`;
};
````

## File: server/src/schema/submissionQueue/schema.graphql
````graphql
extend type Query {
	submissionStatus(id: String!): SubmissionStatus!
}

extend type Mutation {
	createQualification(input: CreateQualificationInput!): SubmissionStatus!
	updateAnswers(input: UpdateAnswersInput!): SubmissionStatus!
	updateLocations(input: UpdateLocationsInput!): SubmissionStatus!
	quote(input: QuoteInput!): SubmissionStatus!
	reset(transactionId: String): Boolean!
}

input CreateQualificationInput {
	transactionId: String
	firstName: String!
	lastName: String!
	fein: String!
	agencyId: String!
}

input UpdateAnswersInput {
	transactionId: String!
	questionAnswers: [QuestionAnswerInput]
}

input QuestionAnswerInput {
	questionId: String!
	answer: String!
}

input UpdateLocationsInput {
	transactionId: String!
	coverageLocations: [CoverageLocationInput]
}

input CoverageLocationInput {
	state: String!
	streetAddress1: String
	streetAddress2: String
	city: String
	zipCode: String
}

input QuoteInput {
	transactionId: String!
}

enum SubmissionType {
	CREATE_QUALIFICATION
	UPDATE_ANSWERS
	UPDATE_LOCATIONS
	QUOTE
	BIND
	UNKNOWN
}

type SubmissionStatus {
	id: String!
	type: SubmissionType!
	status: SubmissionStatusEnum!
	data: PolicyPeriod
	errors: [UserError]
}

enum SubmissionStatusEnum {
	QUEUED
	IN_PROGRESS
	SUCCESS
	FAIL
	NOT_FOUND
	UNKNOWN
}

type UserError {
	message: String!
	path: String
}

type PolicyPeriod {
	transactionId: String!
	primaryInsured: PrimaryInsured!
	questionAnswers: [QuestionAnswer]
	coverageLocations: [CoverageLocation]
	premium: Float
	agencyId: String!
}

type PrimaryInsured {
	firstName: String!
	lastName: String!
	fein: String!
}

type QuestionAnswer {
	questionId: String!
	answer: String!
}

type CoverageLocation {
	state: String!
	streetAddress1: String
	streetAddress2: String
	city: String
	zipCode: String
}
````

## File: react-router.config.ts
````typescript
import type { Config } from "@react-router/dev/config";

export default {
	// Config options...
	// Server-side render by default, to enable SPA mode set this to `false`
	ssr: true,
} satisfies Config;
````

## File: README.md
````markdown
# Job Queue POC

## Overview
This repository is a proof of concept that demonstrates how a React front end can drive long-running workflows through a GraphQL API that hands work off to BullMQ and a dedicated worker. The React Router client (with Apollo Client) issues mutations for each underwriting step, the GraphQL Yoga server translates those requests into BullMQ jobs backed by Redis, and a BullMQ worker simulates the slow operations until results flow back to the UI through a polling `submissionStatus` query.

## Prerequisites and Local Setup
Requirements:
- Node.js 20+ and npm
- Docker Desktop (or another Docker host) so Redis can run locally

Steps:
1. Install dependencies: `npm install`
2. Start the development stack: `npm run dev`
   - The root `dev` script runs four processes concurrently: the React Router dev server, the GraphQL Yoga server (`npm run dev:yoga -w server`), a Redis container (`npm run dev:redis -w server` which executes `docker run -p 6379:6379 redis`), and the BullMQ worker (`npm run dev:worker -w server`).
   - Visit `http://localhost:5173` for the UI and `http://localhost:3000/graphql` for the Yoga GraphQL endpoint. The Redis container stops when you terminate the dev script; rerun `npm run dev:redis -w server` if you want it running independently.

## Architecture and File Structure
Data flow:
1. The React Router page in `app/routes/home.tsx` renders multi-step forms (`CreateQualificationForm`, `UpdateAnswersForm`, `UpdateLocationsForm`, `FinalReview`). Each form fires a GraphQL mutation defined via the generated `~/gql` helpers.
2. GraphQL resolvers in `server/src/schema/submissionQueue/resolvers/**` validate the input, build deterministic BullMQ job IDs (`server/src/lib/build-job-id.ts`), enqueue work on the `submissions` queue (`server/src/lib/submissions-queue.ts`), and return an initial `SubmissionStatus`.
3. The BullMQ worker (`server/src/lib/submissions-worker.ts`) consumes those jobs. It locks on the transaction ID so only one job per submission is handled at a time, introduces artificial delays to mimic real services, and resolves with synthetic policy data or a calculated premium.
4. The UI polls `submissionStatus` (defined in `server/src/schema/submissionQueue/schema.graphql` and implemented via `server/src/lib/job-status.ts`) to know when work is queued, running, failed, or finished. Completed jobs stream their payload back to the client, which advances the workflow to the next step.

Key directories:
```
app/                      React Router + Apollo client code
  components/             Form steps that call GraphQL mutations
  routes/home.tsx         Orchestrates the end-to-end flow and status polling
  gql/                    Generated hooks and types from graphql-codegen
server/
  src/server.ts           Minimal GraphQL Yoga HTTP server
  src/lib/
    submissions-queue.ts  Queue configuration, Redis connection, helper utilities
    submissions-worker.ts Long-running job handlers invoked by BullMQ Worker
    job-status.ts         Maps BullMQ state to the SubmissionStatus GraphQL type
    build-job-id.ts       Consistent job ID generation & dedupe helpers
  src/schema/
    submissionQueue/      SDL + resolvers for queue-related queries/mutations
  src/generated/          Codegen output (typeDefs, resolvers, TypeScript types)
codegen.ts                Root GraphQL Code Generator config for the client
server/codegen.ts         Server-side GraphQL Code Generator config
```

With this structure you can swap the fake delays and data builders for real downstream services while keeping the same contract between the React client, GraphQL API, and BullMQ job execution pipeline.
````

## File: tsconfig.json
````json
{
	"include": [
		"**/*",
		"**/.server/**/*",
		"**/.client/**/*",
		".react-router/types/**/*"
	],
	"compilerOptions": {
		"lib": ["DOM", "DOM.Iterable", "ES2022"],
		"types": ["node", "vite/client"],
		"target": "ES2022",
		"module": "ES2022",
		"moduleResolution": "bundler",
		"jsx": "react-jsx",
		"rootDirs": [".", "./.react-router/types"],
		"baseUrl": ".",
		"paths": {
			"~/*": ["./app/*"]
		},
		"esModuleInterop": true,
		"verbatimModuleSyntax": true,
		"noEmit": true,
		"resolveJsonModule": true,
		"skipLibCheck": true,
		"strict": true
	}
}
````

## File: vite.config.ts
````typescript
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
	plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
});
````

## File: app/components/CreateQualificationForm.tsx
````typescript
import { useMutation } from "@apollo/client/react";
import type { Dispatch, SetStateAction } from "react";
import { useForm } from "react-hook-form";
import type { CreateQualificationInput } from "server/src/generated/types.generated";
import { CREATE_QUALIFICATION } from "~/documents/CreateQualification.mutation";

export default function CreateQualificationForm({
	setId,
}: Readonly<{
	setId: Dispatch<SetStateAction<undefined | string>>;
}>) {
	const [createQualification] = useMutation(CREATE_QUALIFICATION, {
		onCompleted(data) {
			setId(data.createQualification.id);
		},
	});

	const { register, handleSubmit } = useForm<CreateQualificationInput>();

	return (
		<div className="max-w-2xl ml-4 p-4">
			<h2 className="text-xl font-semibold mb-2">Create Qualifications</h2>
			<form
				className="grid grid-cols-1 sm:grid-cols-2 gap-4"
				onSubmit={handleSubmit((data) =>
					createQualification({ variables: { input: data } }),
				)}
			>
				<div className="flex flex-col">
					<label htmlFor="firstName" className="text-sm font-medium">
						First Name
					</label>
					<input
						type="text"
						id="firstName"
						className="mt-1 rounded border border-gray-300 px-3 py-2"
						{...register("firstName")}
					/>
				</div>

				<div className="flex flex-col">
					<label htmlFor="lastName" className="text-sm font-medium">
						Last Name
					</label>
					<input
						type="text"
						id="lastName"
						className="mt-1 rounded border border-gray-300 px-3 py-2"
						{...register("lastName")}
					/>
				</div>

				<div className="flex flex-col">
					<label htmlFor="fein" className="text-sm font-medium">
						FEIN
					</label>
					<input
						type="text"
						id="fein"
						className="mt-1 rounded border border-gray-300 px-3 py-2"
						{...register("fein")}
					/>
				</div>

				<div className="flex flex-col">
					<label htmlFor="agencyId" className="text-sm font-medium">
						Agency ID
					</label>
					<select
						id="agencyId"
						className="mt-1 rounded border border-gray-300 px-3 py-2 bg-white"
						{...register("agencyId")}
					>
						<option value="">Select an agency</option>
						<option value="1001">Acme Assurance</option>
						<option value="1002">Beacon Mutual</option>
						<option value="1003">Cypress Casualty</option>
						<option value="1004">Delta Insurance Group</option>
					</select>
				</div>

				<div className="sm:col-span-2">
					<button
						type="submit"
						className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
					>
						Submit
					</button>
				</div>
			</form>
		</div>
	);
}
````

## File: app/components/FinalReview.tsx
````typescript
import { useMutation } from "@apollo/client/react";
import type { Dispatch, SetStateAction } from "react";
import { QUOTE } from "~/documents/Quote.mutation";

export default function FinalReview({
	setId,
	transactionId,
}: Readonly<{
	setId: Dispatch<SetStateAction<undefined | string>>;
	transactionId: string;
}>) {
	const [quote] = useMutation(QUOTE, {
		variables: { input: { transactionId } },
		onCompleted(data) {
			setId(data.quote.id);
		},
	});

	return (
		<div className="max-w-3xl ml-4 p-4">
			<h2 className="text-xl font-semibold mb-2">Final Review (see below)</h2>

			<button
				type="button"
				className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
				onClick={() => quote()}
			>
				Submit
			</button>
		</div>
	);
}
````

## File: app/root.tsx
````typescript
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
} from "react-router";
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
	{ rel: "preconnect", href: "https://fonts.googleapis.com" },
	{
		rel: "preconnect",
		href: "https://fonts.gstatic.com",
		crossOrigin: "anonymous",
	},
	{
		rel: "stylesheet",
		href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
	},
];

const client = new ApolloClient({
	link: new HttpLink({ uri: "http://localhost:3000/graphql" }),
	cache: new InMemoryCache(),
});

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<Links />
			</head>
			<body>
				{children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return (
		<ApolloProvider client={client}>
			<Outlet />
		</ApolloProvider>
	);
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	let message = "Oops!";
	let details = "An unexpected error occurred.";
	let stack: string | undefined;

	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? "404" : "Error";
		details =
			error.status === 404
				? "The requested page could not be found."
				: error.statusText || details;
	} else if (import.meta.env.DEV && error && error instanceof Error) {
		details = error.message;
		stack = error.stack;
	}

	return (
		<main className="pt-16 p-4 container mx-auto">
			<h1>{message}</h1>
			<p>{details}</p>
			{stack && (
				<pre className="w-full p-4 overflow-x-auto">
					<code>{stack}</code>
				</pre>
			)}
		</main>
	);
}
````

## File: server/src/generated/resolvers.generated.ts
````typescript
/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
import type { Resolvers } from "./types.generated";
import { submissionStatus as Query_submissionStatus } from "./../schema/submissionQueue/resolvers/Query/submissionStatus";
import { createQualification as Mutation_createQualification } from "./../schema/submissionQueue/resolvers/Mutation/createQualification";
import { quote as Mutation_quote } from "./../schema/submissionQueue/resolvers/Mutation/quote";
import { reset as Mutation_reset } from "./../schema/submissionQueue/resolvers/Mutation/reset";
import { updateAnswers as Mutation_updateAnswers } from "./../schema/submissionQueue/resolvers/Mutation/updateAnswers";
import { updateLocations as Mutation_updateLocations } from "./../schema/submissionQueue/resolvers/Mutation/updateLocations";
import { CoverageLocation } from "./../schema/submissionQueue/resolvers/CoverageLocation";
import { PolicyPeriod } from "./../schema/submissionQueue/resolvers/PolicyPeriod";
import { PrimaryInsured } from "./../schema/submissionQueue/resolvers/PrimaryInsured";
import { QuestionAnswer } from "./../schema/submissionQueue/resolvers/QuestionAnswer";
import { SubmissionStatus } from "./../schema/submissionQueue/resolvers/SubmissionStatus";
import { UserError } from "./../schema/submissionQueue/resolvers/UserError";
export const resolvers: Resolvers = {
	Query: { submissionStatus: Query_submissionStatus },
	Mutation: {
		createQualification: Mutation_createQualification,
		quote: Mutation_quote,
		reset: Mutation_reset,
		updateAnswers: Mutation_updateAnswers,
		updateLocations: Mutation_updateLocations,
	},

	CoverageLocation: CoverageLocation,
	PolicyPeriod: PolicyPeriod,
	PrimaryInsured: PrimaryInsured,
	QuestionAnswer: QuestionAnswer,
	SubmissionStatus: SubmissionStatus,
	UserError: UserError,
};
````

## File: server/src/generated/schema.generated.graphqls
````
type CoverageLocation {
	city: String
	state: String!
	streetAddress1: String
	streetAddress2: String
	zipCode: String
}

input CoverageLocationInput {
	city: String
	state: String!
	streetAddress1: String
	streetAddress2: String
	zipCode: String
}

input CreateQualificationInput {
	agencyId: String!
	fein: String!
	firstName: String!
	lastName: String!
	transactionId: String
}

type Mutation {
	createQualification(input: CreateQualificationInput!): SubmissionStatus!
	quote(input: QuoteInput!): SubmissionStatus!
	reset(transactionId: String): Boolean!
	updateAnswers(input: UpdateAnswersInput!): SubmissionStatus!
	updateLocations(input: UpdateLocationsInput!): SubmissionStatus!
}

type PolicyPeriod {
	agencyId: String!
	coverageLocations: [CoverageLocation]
	premium: Float
	primaryInsured: PrimaryInsured!
	questionAnswers: [QuestionAnswer]
	transactionId: String!
}

type PrimaryInsured {
	fein: String!
	firstName: String!
	lastName: String!
}

type Query {
	submissionStatus(id: String!): SubmissionStatus!
}

type QuestionAnswer {
	answer: String!
	questionId: String!
}

input QuestionAnswerInput {
	answer: String!
	questionId: String!
}

input QuoteInput {
	transactionId: String!
}

type SubmissionStatus {
	data: PolicyPeriod
	errors: [UserError]
	id: String!
	status: SubmissionStatusEnum!
	type: SubmissionType!
}

enum SubmissionStatusEnum {
	FAIL
	IN_PROGRESS
	NOT_FOUND
	QUEUED
	SUCCESS
	UNKNOWN
}

enum SubmissionType {
	BIND
	CREATE_QUALIFICATION
	QUOTE
	UNKNOWN
	UPDATE_ANSWERS
	UPDATE_LOCATIONS
}

input UpdateAnswersInput {
	questionAnswers: [QuestionAnswerInput]
	transactionId: String!
}

input UpdateLocationsInput {
	coverageLocations: [CoverageLocationInput]
	transactionId: String!
}

type UserError {
	message: String!
	path: String
}
````

## File: server/src/generated/typeDefs.generated.ts
````typescript
import type { DocumentNode } from "graphql";
export const typeDefs = {
	kind: "Document",
	definitions: [
		{
			name: { kind: "Name", value: "Query" },
			kind: "ObjectTypeDefinition",
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "submissionStatus" },
					arguments: [
						{
							kind: "InputValueDefinition",
							name: { kind: "Name", value: "id" },
							type: {
								kind: "NonNullType",
								type: {
									kind: "NamedType",
									name: { kind: "Name", value: "String" },
								},
							},
							directives: [],
						},
					],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionStatus" },
						},
					},
					directives: [],
				},
			],
			directives: [],
			interfaces: [],
		},
		{
			name: { kind: "Name", value: "Mutation" },
			kind: "ObjectTypeDefinition",
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "createQualification" },
					arguments: [
						{
							kind: "InputValueDefinition",
							name: { kind: "Name", value: "input" },
							type: {
								kind: "NonNullType",
								type: {
									kind: "NamedType",
									name: { kind: "Name", value: "CreateQualificationInput" },
								},
							},
							directives: [],
						},
					],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionStatus" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "updateAnswers" },
					arguments: [
						{
							kind: "InputValueDefinition",
							name: { kind: "Name", value: "input" },
							type: {
								kind: "NonNullType",
								type: {
									kind: "NamedType",
									name: { kind: "Name", value: "UpdateAnswersInput" },
								},
							},
							directives: [],
						},
					],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionStatus" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "updateLocations" },
					arguments: [
						{
							kind: "InputValueDefinition",
							name: { kind: "Name", value: "input" },
							type: {
								kind: "NonNullType",
								type: {
									kind: "NamedType",
									name: { kind: "Name", value: "UpdateLocationsInput" },
								},
							},
							directives: [],
						},
					],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionStatus" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "quote" },
					arguments: [
						{
							kind: "InputValueDefinition",
							name: { kind: "Name", value: "input" },
							type: {
								kind: "NonNullType",
								type: {
									kind: "NamedType",
									name: { kind: "Name", value: "QuoteInput" },
								},
							},
							directives: [],
						},
					],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionStatus" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "reset" },
					arguments: [
						{
							kind: "InputValueDefinition",
							name: { kind: "Name", value: "transactionId" },
							type: {
								kind: "NamedType",
								name: { kind: "Name", value: "String" },
							},
							directives: [],
						},
					],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "Boolean" },
						},
					},
					directives: [],
				},
			],
			directives: [],
			interfaces: [],
		},
		{
			kind: "InputObjectTypeDefinition",
			name: { kind: "Name", value: "CreateQualificationInput" },
			directives: [],
			fields: [
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "transactionId" },
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "firstName" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "lastName" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "fein" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "agencyId" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "InputObjectTypeDefinition",
			name: { kind: "Name", value: "UpdateAnswersInput" },
			directives: [],
			fields: [
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "transactionId" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "questionAnswers" },
					type: {
						kind: "ListType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "QuestionAnswerInput" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "InputObjectTypeDefinition",
			name: { kind: "Name", value: "QuestionAnswerInput" },
			directives: [],
			fields: [
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "questionId" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "answer" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "InputObjectTypeDefinition",
			name: { kind: "Name", value: "UpdateLocationsInput" },
			directives: [],
			fields: [
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "transactionId" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "coverageLocations" },
					type: {
						kind: "ListType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "CoverageLocationInput" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "InputObjectTypeDefinition",
			name: { kind: "Name", value: "CoverageLocationInput" },
			directives: [],
			fields: [
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "state" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "streetAddress1" },
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "streetAddress2" },
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "city" },
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "zipCode" },
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
			],
		},
		{
			kind: "InputObjectTypeDefinition",
			name: { kind: "Name", value: "QuoteInput" },
			directives: [],
			fields: [
				{
					kind: "InputValueDefinition",
					name: { kind: "Name", value: "transactionId" },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "EnumTypeDefinition",
			name: { kind: "Name", value: "SubmissionType" },
			directives: [],
			values: [
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "CREATE_QUALIFICATION" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "UPDATE_ANSWERS" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "UPDATE_LOCATIONS" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "QUOTE" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "BIND" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "UNKNOWN" },
					directives: [],
				},
			],
		},
		{
			kind: "ObjectTypeDefinition",
			name: { kind: "Name", value: "SubmissionStatus" },
			interfaces: [],
			directives: [],
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "id" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "type" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionType" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "status" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "SubmissionStatusEnum" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "data" },
					arguments: [],
					type: {
						kind: "NamedType",
						name: { kind: "Name", value: "PolicyPeriod" },
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "errors" },
					arguments: [],
					type: {
						kind: "ListType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "UserError" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "EnumTypeDefinition",
			name: { kind: "Name", value: "SubmissionStatusEnum" },
			directives: [],
			values: [
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "QUEUED" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "IN_PROGRESS" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "SUCCESS" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "FAIL" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "NOT_FOUND" },
					directives: [],
				},
				{
					kind: "EnumValueDefinition",
					name: { kind: "Name", value: "UNKNOWN" },
					directives: [],
				},
			],
		},
		{
			kind: "ObjectTypeDefinition",
			name: { kind: "Name", value: "UserError" },
			interfaces: [],
			directives: [],
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "message" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "path" },
					arguments: [],
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
			],
		},
		{
			kind: "ObjectTypeDefinition",
			name: { kind: "Name", value: "PolicyPeriod" },
			interfaces: [],
			directives: [],
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "transactionId" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "primaryInsured" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "PrimaryInsured" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "questionAnswers" },
					arguments: [],
					type: {
						kind: "ListType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "QuestionAnswer" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "coverageLocations" },
					arguments: [],
					type: {
						kind: "ListType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "CoverageLocation" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "premium" },
					arguments: [],
					type: { kind: "NamedType", name: { kind: "Name", value: "Float" } },
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "agencyId" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "ObjectTypeDefinition",
			name: { kind: "Name", value: "PrimaryInsured" },
			interfaces: [],
			directives: [],
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "firstName" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "lastName" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "fein" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "ObjectTypeDefinition",
			name: { kind: "Name", value: "QuestionAnswer" },
			interfaces: [],
			directives: [],
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "questionId" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "answer" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
			],
		},
		{
			kind: "ObjectTypeDefinition",
			name: { kind: "Name", value: "CoverageLocation" },
			interfaces: [],
			directives: [],
			fields: [
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "state" },
					arguments: [],
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "streetAddress1" },
					arguments: [],
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "streetAddress2" },
					arguments: [],
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "city" },
					arguments: [],
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
				{
					kind: "FieldDefinition",
					name: { kind: "Name", value: "zipCode" },
					arguments: [],
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
					directives: [],
				},
			],
		},
		{
			kind: "SchemaDefinition",
			operationTypes: [
				{
					kind: "OperationTypeDefinition",
					type: { kind: "NamedType", name: { kind: "Name", value: "Query" } },
					operation: "query",
				},
				{
					kind: "OperationTypeDefinition",
					type: {
						kind: "NamedType",
						name: { kind: "Name", value: "Mutation" },
					},
					operation: "mutation",
				},
			],
		},
	],
} as unknown as DocumentNode;
````

## File: server/src/generated/types.generated.ts
````typescript
import { GraphQLResolveInfo } from "graphql";
export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = {
	[K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
	[SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
	[SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
	T extends { [key: string]: unknown },
	K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
	| T
	| {
			[P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
	  };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & {
	[P in K]-?: NonNullable<T[P]>;
};
export type EnumResolverSignature<T, AllowedValues = any> = {
	[key in keyof T]?: AllowedValues;
};
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
	ID: { input: string; output: string };
	String: { input: string; output: string };
	Boolean: { input: boolean; output: boolean };
	Int: { input: number; output: number };
	Float: { input: number; output: number };
};

export type CoverageLocation = {
	__typename?: "CoverageLocation";
	city?: Maybe<Scalars["String"]["output"]>;
	state: Scalars["String"]["output"];
	streetAddress1?: Maybe<Scalars["String"]["output"]>;
	streetAddress2?: Maybe<Scalars["String"]["output"]>;
	zipCode?: Maybe<Scalars["String"]["output"]>;
};

export type CoverageLocationInput = {
	city?: InputMaybe<Scalars["String"]["input"]>;
	state: Scalars["String"]["input"];
	streetAddress1?: InputMaybe<Scalars["String"]["input"]>;
	streetAddress2?: InputMaybe<Scalars["String"]["input"]>;
	zipCode?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateQualificationInput = {
	agencyId: Scalars["String"]["input"];
	fein: Scalars["String"]["input"];
	firstName: Scalars["String"]["input"];
	lastName: Scalars["String"]["input"];
	transactionId?: InputMaybe<Scalars["String"]["input"]>;
};

export type Mutation = {
	__typename?: "Mutation";
	createQualification: SubmissionStatus;
	quote: SubmissionStatus;
	reset: Scalars["Boolean"]["output"];
	updateAnswers: SubmissionStatus;
	updateLocations: SubmissionStatus;
};

export type MutationcreateQualificationArgs = {
	input: CreateQualificationInput;
};

export type MutationquoteArgs = {
	input: QuoteInput;
};

export type MutationresetArgs = {
	transactionId?: InputMaybe<Scalars["String"]["input"]>;
};

export type MutationupdateAnswersArgs = {
	input: UpdateAnswersInput;
};

export type MutationupdateLocationsArgs = {
	input: UpdateLocationsInput;
};

export type PolicyPeriod = {
	__typename?: "PolicyPeriod";
	agencyId: Scalars["String"]["output"];
	coverageLocations?: Maybe<Array<Maybe<CoverageLocation>>>;
	premium?: Maybe<Scalars["Float"]["output"]>;
	primaryInsured: PrimaryInsured;
	questionAnswers?: Maybe<Array<Maybe<QuestionAnswer>>>;
	transactionId: Scalars["String"]["output"];
};

export type PrimaryInsured = {
	__typename?: "PrimaryInsured";
	fein: Scalars["String"]["output"];
	firstName: Scalars["String"]["output"];
	lastName: Scalars["String"]["output"];
};

export type Query = {
	__typename?: "Query";
	submissionStatus: SubmissionStatus;
};

export type QuerysubmissionStatusArgs = {
	id: Scalars["String"]["input"];
};

export type QuestionAnswer = {
	__typename?: "QuestionAnswer";
	answer: Scalars["String"]["output"];
	questionId: Scalars["String"]["output"];
};

export type QuestionAnswerInput = {
	answer: Scalars["String"]["input"];
	questionId: Scalars["String"]["input"];
};

export type QuoteInput = {
	transactionId: Scalars["String"]["input"];
};

export type SubmissionStatus = {
	__typename?: "SubmissionStatus";
	data?: Maybe<PolicyPeriod>;
	errors?: Maybe<Array<Maybe<UserError>>>;
	id: Scalars["String"]["output"];
	status: SubmissionStatusEnum;
	type: SubmissionType;
};

export type SubmissionStatusEnum =
	| "FAIL"
	| "IN_PROGRESS"
	| "NOT_FOUND"
	| "QUEUED"
	| "SUCCESS"
	| "UNKNOWN";

export type SubmissionType =
	| "BIND"
	| "CREATE_QUALIFICATION"
	| "QUOTE"
	| "UNKNOWN"
	| "UPDATE_ANSWERS"
	| "UPDATE_LOCATIONS";

export type UpdateAnswersInput = {
	questionAnswers?: InputMaybe<Array<InputMaybe<QuestionAnswerInput>>>;
	transactionId: Scalars["String"]["input"];
};

export type UpdateLocationsInput = {
	coverageLocations?: InputMaybe<Array<InputMaybe<CoverageLocationInput>>>;
	transactionId: Scalars["String"]["input"];
};

export type UserError = {
	__typename?: "UserError";
	message: Scalars["String"]["output"];
	path?: Maybe<Scalars["String"]["output"]>;
};

export type ResolverTypeWrapper<T> = Promise<T> | T;

export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
	resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<
	TResult,
	TParent = Record<PropertyKey, never>,
	TContext = Record<PropertyKey, never>,
	TArgs = Record<PropertyKey, never>,
> =
	| ResolverFn<TResult, TParent, TContext, TArgs>
	| ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
	parent: TParent,
	args: TArgs,
	context: TContext,
	info: GraphQLResolveInfo,
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
	parent: TParent,
	args: TArgs,
	context: TContext,
	info: GraphQLResolveInfo,
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
	parent: TParent,
	args: TArgs,
	context: TContext,
	info: GraphQLResolveInfo,
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<
	TResult,
	TKey extends string,
	TParent,
	TContext,
	TArgs,
> {
	subscribe: SubscriptionSubscribeFn<
		{ [key in TKey]: TResult },
		TParent,
		TContext,
		TArgs
	>;
	resolve?: SubscriptionResolveFn<
		TResult,
		{ [key in TKey]: TResult },
		TContext,
		TArgs
	>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
	subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
	resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<
	TResult,
	TKey extends string,
	TParent,
	TContext,
	TArgs,
> =
	| SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
	| SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<
	TResult,
	TKey extends string,
	TParent = Record<PropertyKey, never>,
	TContext = Record<PropertyKey, never>,
	TArgs = Record<PropertyKey, never>,
> =
	| ((
			...args: any[]
	  ) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
	| SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<
	TTypes,
	TParent = Record<PropertyKey, never>,
	TContext = Record<PropertyKey, never>,
> = (
	parent: TParent,
	context: TContext,
	info: GraphQLResolveInfo,
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<
	T = Record<PropertyKey, never>,
	TContext = Record<PropertyKey, never>,
> = (
	obj: T,
	context: TContext,
	info: GraphQLResolveInfo,
) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<
	TResult = Record<PropertyKey, never>,
	TParent = Record<PropertyKey, never>,
	TContext = Record<PropertyKey, never>,
	TArgs = Record<PropertyKey, never>,
> = (
	next: NextResolverFn<TResult>,
	parent: TParent,
	args: TArgs,
	context: TContext,
	info: GraphQLResolveInfo,
) => TResult | Promise<TResult>;

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
	CoverageLocation: ResolverTypeWrapper<CoverageLocation>;
	String: ResolverTypeWrapper<Scalars["String"]["output"]>;
	CoverageLocationInput: CoverageLocationInput;
	CreateQualificationInput: CreateQualificationInput;
	Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
	Boolean: ResolverTypeWrapper<Scalars["Boolean"]["output"]>;
	PolicyPeriod: ResolverTypeWrapper<PolicyPeriod>;
	Float: ResolverTypeWrapper<Scalars["Float"]["output"]>;
	PrimaryInsured: ResolverTypeWrapper<PrimaryInsured>;
	Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
	QuestionAnswer: ResolverTypeWrapper<QuestionAnswer>;
	QuestionAnswerInput: QuestionAnswerInput;
	QuoteInput: QuoteInput;
	SubmissionStatus: ResolverTypeWrapper<
		Omit<SubmissionStatus, "status" | "type"> & {
			status: ResolversTypes["SubmissionStatusEnum"];
			type: ResolversTypes["SubmissionType"];
		}
	>;
	SubmissionStatusEnum: ResolverTypeWrapper<
		"QUEUED" | "IN_PROGRESS" | "SUCCESS" | "FAIL" | "NOT_FOUND" | "UNKNOWN"
	>;
	SubmissionType: ResolverTypeWrapper<
		| "CREATE_QUALIFICATION"
		| "UPDATE_ANSWERS"
		| "UPDATE_LOCATIONS"
		| "QUOTE"
		| "BIND"
		| "UNKNOWN"
	>;
	UpdateAnswersInput: UpdateAnswersInput;
	UpdateLocationsInput: UpdateLocationsInput;
	UserError: ResolverTypeWrapper<UserError>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
	CoverageLocation: CoverageLocation;
	String: Scalars["String"]["output"];
	CoverageLocationInput: CoverageLocationInput;
	CreateQualificationInput: CreateQualificationInput;
	Mutation: Record<PropertyKey, never>;
	Boolean: Scalars["Boolean"]["output"];
	PolicyPeriod: PolicyPeriod;
	Float: Scalars["Float"]["output"];
	PrimaryInsured: PrimaryInsured;
	Query: Record<PropertyKey, never>;
	QuestionAnswer: QuestionAnswer;
	QuestionAnswerInput: QuestionAnswerInput;
	QuoteInput: QuoteInput;
	SubmissionStatus: SubmissionStatus;
	UpdateAnswersInput: UpdateAnswersInput;
	UpdateLocationsInput: UpdateLocationsInput;
	UserError: UserError;
};

export type CoverageLocationResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["CoverageLocation"] = ResolversParentTypes["CoverageLocation"],
> = {
	city?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
	state?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	streetAddress1?: Resolver<
		Maybe<ResolversTypes["String"]>,
		ParentType,
		ContextType
	>;
	streetAddress2?: Resolver<
		Maybe<ResolversTypes["String"]>,
		ParentType,
		ContextType
	>;
	zipCode?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type MutationResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["Mutation"] = ResolversParentTypes["Mutation"],
> = {
	createQualification?: Resolver<
		ResolversTypes["SubmissionStatus"],
		ParentType,
		ContextType,
		RequireFields<MutationcreateQualificationArgs, "input">
	>;
	quote?: Resolver<
		ResolversTypes["SubmissionStatus"],
		ParentType,
		ContextType,
		RequireFields<MutationquoteArgs, "input">
	>;
	reset?: Resolver<
		ResolversTypes["Boolean"],
		ParentType,
		ContextType,
		Partial<MutationresetArgs>
	>;
	updateAnswers?: Resolver<
		ResolversTypes["SubmissionStatus"],
		ParentType,
		ContextType,
		RequireFields<MutationupdateAnswersArgs, "input">
	>;
	updateLocations?: Resolver<
		ResolversTypes["SubmissionStatus"],
		ParentType,
		ContextType,
		RequireFields<MutationupdateLocationsArgs, "input">
	>;
};

export type PolicyPeriodResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["PolicyPeriod"] = ResolversParentTypes["PolicyPeriod"],
> = {
	agencyId?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	coverageLocations?: Resolver<
		Maybe<Array<Maybe<ResolversTypes["CoverageLocation"]>>>,
		ParentType,
		ContextType
	>;
	premium?: Resolver<Maybe<ResolversTypes["Float"]>, ParentType, ContextType>;
	primaryInsured?: Resolver<
		ResolversTypes["PrimaryInsured"],
		ParentType,
		ContextType
	>;
	questionAnswers?: Resolver<
		Maybe<Array<Maybe<ResolversTypes["QuestionAnswer"]>>>,
		ParentType,
		ContextType
	>;
	transactionId?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type PrimaryInsuredResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["PrimaryInsured"] = ResolversParentTypes["PrimaryInsured"],
> = {
	fein?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	firstName?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	lastName?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type QueryResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["Query"] = ResolversParentTypes["Query"],
> = {
	submissionStatus?: Resolver<
		ResolversTypes["SubmissionStatus"],
		ParentType,
		ContextType,
		RequireFields<QuerysubmissionStatusArgs, "id">
	>;
};

export type QuestionAnswerResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["QuestionAnswer"] = ResolversParentTypes["QuestionAnswer"],
> = {
	answer?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	questionId?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type SubmissionStatusResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["SubmissionStatus"] = ResolversParentTypes["SubmissionStatus"],
> = {
	data?: Resolver<
		Maybe<ResolversTypes["PolicyPeriod"]>,
		ParentType,
		ContextType
	>;
	errors?: Resolver<
		Maybe<Array<Maybe<ResolversTypes["UserError"]>>>,
		ParentType,
		ContextType
	>;
	id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	status?: Resolver<
		ResolversTypes["SubmissionStatusEnum"],
		ParentType,
		ContextType
	>;
	type?: Resolver<ResolversTypes["SubmissionType"], ParentType, ContextType>;
};

export type SubmissionStatusEnumResolvers = EnumResolverSignature<
	{
		FAIL?: any;
		IN_PROGRESS?: any;
		NOT_FOUND?: any;
		QUEUED?: any;
		SUCCESS?: any;
		UNKNOWN?: any;
	},
	ResolversTypes["SubmissionStatusEnum"]
>;

export type SubmissionTypeResolvers = EnumResolverSignature<
	{
		BIND?: any;
		CREATE_QUALIFICATION?: any;
		QUOTE?: any;
		UNKNOWN?: any;
		UPDATE_ANSWERS?: any;
		UPDATE_LOCATIONS?: any;
	},
	ResolversTypes["SubmissionType"]
>;

export type UserErrorResolvers<
	ContextType = any,
	ParentType extends
		ResolversParentTypes["UserError"] = ResolversParentTypes["UserError"],
> = {
	message?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
	path?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
	CoverageLocation?: CoverageLocationResolvers<ContextType>;
	Mutation?: MutationResolvers<ContextType>;
	PolicyPeriod?: PolicyPeriodResolvers<ContextType>;
	PrimaryInsured?: PrimaryInsuredResolvers<ContextType>;
	Query?: QueryResolvers<ContextType>;
	QuestionAnswer?: QuestionAnswerResolvers<ContextType>;
	SubmissionStatus?: SubmissionStatusResolvers<ContextType>;
	SubmissionStatusEnum?: SubmissionStatusEnumResolvers;
	SubmissionType?: SubmissionTypeResolvers;
	UserError?: UserErrorResolvers<ContextType>;
};
````

## File: server/src/lib/submissions-queue.ts
````typescript
import { Job, type JobsOptions, Queue } from "bullmq";
import { Redis } from "ioredis";
import crypto from "node:crypto";
import {
	CreateQualificationInput,
	QuoteInput,
	UpdateAnswersInput,
	UpdateLocationsInput,
} from "../generated/types.generated";

// Single ioredis connection you can reuse for your own keys (indexes, locks, etc.)
export const redis = new Redis("redis://localhost:6379", {
	// prod tip from docs: often disable offline queue for enqueueing paths
	enableOfflineQueue: false, // workers can keep default true
	maxRetriesPerRequest: null,
});

/**
 * @todo should have separate queues for each type of job for proper
 * Dragonfly optimization
 */
export const submissionsQueue = new Queue("{submissions}", {
	connection: redis,
});

const SUB_IDX = (submissionId: string) => `idx:submission:${submissionId}`;
const AGENCY_IDX = (agencyId: string) => `idx:agency:${agencyId}`;
const REQUEST_IDX = (requestId: string) => `idx:request:${requestId}`;

export type SubmissionJobData =
	| UpdateAnswersInput
	| UpdateLocationsInput
	| QuoteInput;

const defaultOpts: JobsOptions = {
	attempts: 3,
	backoff: { type: "exponential", delay: 1000 },
	removeOnComplete: { age: 7 * 24 * 3600, count: 5000 },
	removeOnFail: { age: 7 * 24 * 3600, count: 5000 },
};

const sha1 = (x: unknown) =>
	crypto.createHash("sha1").update(JSON.stringify(x)).digest("hex");

/**
 * Enqueue CREATE with requestId (no submissionId yet).
 * jobId pattern: requestId:create:<nonce>
 */
export async function enqueueCreateSubmission(
	data: CreateQualificationInput & { requestId?: string },
	opts?: JobsOptions & { dedupe?: boolean },
) {
	const nonce = opts?.dedupe
		? crypto.createHash("sha1").update(JSON.stringify(data)).digest("hex")
		: crypto.randomUUID();

	const jobId = `${data.requestId}:create:${nonce}`;
	const now = Date.now();

	const job = await submissionsQueue.add("createQualification", data, {
		...defaultOpts,
		jobId,
		...opts,
	});

	// Provisional indexes: request + agency
	await redis
		.pipeline()
		// @ts-expect-error this is correct but the overload breaks it
		.zadd(REQUEST_IDX(data.requestId), now, job.id!)
		.zadd(AGENCY_IDX(data.agencyId), now, job.id!)
		.hset(`jobmeta:${job.id!}`, {
			requestId: data.requestId,
			agencyId: data.agencyId,
		})
		.exec();

	return job;
}

// Enqueue + index (ZSET) atomically with a pipeline
export async function enqueueSubmissionJob<
	N extends "updateAnswers" | "updateLocation" | "quote",
>(name: N, data: SubmissionJobData, opts?: JobsOptions & { dedupe?: boolean }) {
	const nonce = opts?.dedupe ? sha1(data ?? "") : crypto.randomUUID();
	const jobId = `${data.transactionId}:${name}:${nonce}`;
	const now = Date.now();

	const job = await submissionsQueue.add(name, data, {
		...defaultOpts,
		jobId,
		...opts,
	});

	await redis
		.pipeline()
		// @ts-expect-error this is correct but the overload breaks it
		.zadd(SUB_IDX(data.transactionId), now, job.id) // ZSET: score=time, value=jobId
		.exec();

	return job;
}

// Access pattern 1: latest "burst" for one submission,
// walk newest→older until we hit a decisive state (active|completed|failed)
type TargetStopState = "active" | "completed" | "failed";

export async function getSubmissionLatestBurst(
	submissionId: string,
	{
		stopOn = new Set<TargetStopState>(["active", "completed", "failed"]),
		pageSize = 20,
		maxJobs = 200,
	}: {
		stopOn?: Set<TargetStopState>;
		pageSize?: number;
		maxJobs?: number;
	} = {},
) {
	const out: Job[] = [];
	let start = 0;

	while (out.length < maxJobs) {
		const end = start + pageSize - 1;
		const ids = await redis.zrevrange(SUB_IDX(submissionId), start, end); // newest first
		if (ids.length === 0) break;

		for (const id of ids) {
			const j = await Job.fromId(submissionsQueue, id); // hydrate by ID
			if (!j) continue;
			out.push(j);
			const state = await j.getState();
			if (stopOn.has(state as TargetStopState)) return out;
			if (out.length >= maxJobs) return out;
		}
		start += pageSize;
	}
	return out;
}

// Access pattern 2: bulk for many submissions (IDs from your DB view)
export async function getSubmissionsLatestBurstBulk(
	submissionIds: string[],
	{
		stopOn = new Set<TargetStopState>(["active", "completed", "failed"]),
		headCountPerSubmission = 30,
	}: {
		stopOn?: Set<TargetStopState>;
		headCountPerSubmission?: number;
	} = {},
) {
	// 1) Pull top N jobIds per submission via pipeline
	const pipe = redis.pipeline();
	for (const sid of submissionIds) {
		pipe.zrevrange(SUB_IDX(sid), 0, headCountPerSubmission - 1);
	}
	const ranges = (await pipe.exec()) as Array<[Error | null, string[]]>;

	// 2) Walk each submission's IDs until decisive state
	const result: Record<string, Job[]> = {};
	for (let i = 0; i < submissionIds.length; i++) {
		const sid = submissionIds[i];
		const ids = ranges[i]?.[1] ?? [];
		const burst: Job[] = [];

		for (const id of ids) {
			const j = await Job.fromId(submissionsQueue, id);
			if (!j) continue;
			burst.push(j);
			const state = await j.getState();
			if (stopOn.has(state as TargetStopState)) break;
		}
		result[sid] = burst;
	}
	return result;
}
````

## File: server/src/lib/submissions-worker.ts
````typescript
import { Job, Worker } from "bullmq";
import { redis } from "./submissions-queue";
import {
	CoverageLocation,
	PolicyPeriod,
	PrimaryInsured,
	QuestionAnswer,
} from "../generated/types.generated";

const delay = async (ms: number) =>
	new Promise((resolve) => setTimeout(resolve, ms));

let primaryInsured: PrimaryInsured = {} as PrimaryInsured;
let questionAnswers: QuestionAnswer[] = [];
let coverageLocations: CoverageLocation[] = [];

export const resetFakePolicyPeriod = () => {
	primaryInsured = {} as PrimaryInsured;
	questionAnswers = [];
	coverageLocations = [];
};

const fakePolicyPeriod = (input: Partial<PolicyPeriod>): PolicyPeriod => {
	if (input.primaryInsured && Object.keys(input.primaryInsured).length > 0)
		primaryInsured = input.primaryInsured;

	if (input.questionAnswers && Object.keys(input.questionAnswers).length > 0)
		questionAnswers = input.questionAnswers as QuestionAnswer[];

	if (
		input.coverageLocations &&
		Object.keys(input.coverageLocations).length > 0
	)
		coverageLocations = input.coverageLocations as CoverageLocation[];

	return {
		transactionId:
			input.transactionId ?? `tx-${Math.random().toString(36).slice(2)}`,
		agencyId: input.agencyId ?? `agency-${Math.floor(Math.random() * 1000)}`,
		primaryInsured,
		questionAnswers,
		coverageLocations,
		premium: input.premium ?? null,
	};
};

const withTransactionLock = async <T>(
	txId: string,
	fn: () => Promise<T>,
): Promise<T> => {
	const key = `lock:tx:${txId}`;
	const ttl = 15_000;
	const ok = await redis.set(key, "1", "PX", ttl, "NX");
	if (!ok) throw new Error("Transaction is busy; please retry.");
	try {
		return await fn();
	} finally {
		await redis.del(key).catch(() => {});
	}
};

const calculatePremium = (pp: PolicyPeriod): number => {
	return (
		500 +
		(pp.questionAnswers?.length ?? 0) * 25 +
		(pp.coverageLocations?.length ?? 0) * 50
	);
};

export const submissionsWorker = new Worker(
	"{submissions}",
	async (job: Job) => {
		const { transactionId = `tx-${job.id}` } = job.data as {
			transactionId?: string;
		};

		// add artificial delay to simulate real processing
		await job.updateProgress({ step: "starting" });
		await delay(300); // small delay for realism

		switch (job.name) {
			case "createQualification": {
				return withTransactionLock(transactionId, async () => {
					await delay(10000);

					return fakePolicyPeriod({
						transactionId,
						agencyId: job.data.agencyId,
						primaryInsured: {
							firstName: job.data.primaryInsured?.firstName ?? "John",
							lastName: job.data.primaryInsured?.lastName ?? "Doe",
							fein: job.data.primaryInsured?.fein ?? "00-0000000",
						},
					});
				});
			}

			case "updateAnswers": {
				return withTransactionLock(transactionId, async () => {
					await delay(8000);

					return fakePolicyPeriod({
						transactionId,
						questionAnswers: job.data.questionAnswers ?? [],
					});
				});
			}

			case "updateLocations": {
				return withTransactionLock(transactionId, async () => {
					await delay(8000);

					return fakePolicyPeriod({
						transactionId,
						coverageLocations: job.data.coverageLocations ?? [],
					});
				});
			}

			case "quote": {
				return withTransactionLock(transactionId, async () => {
					await delay(30000);

					const base = fakePolicyPeriod({ transactionId });
					const premium = calculatePremium(base);

					return { ...base, premium };
				});
			}

			default:
				return { message: `No handler for job type: ${job.name}` };
		}
	},
	{ connection: redis },
);
````

## File: server/codegen.ts
````typescript
import type { CodegenConfig } from "@graphql-codegen/cli";
import { defineConfig } from "@eddeee888/gcg-typescript-resolver-files";

const config: CodegenConfig = {
	schema: "**/schema.graphql",
	generates: {
		"src/generated": defineConfig(),
	},
	hooks: {
		afterAllFileWrite: ["npm run format"],
	},
};
export default config;
````

## File: server/tsconfig.json
````json
{
	"compilerOptions": {
		"target": "ES2022",
		"module": "esnext",
		"moduleResolution": "bundler",
		"outDir": "dist",
		"rootDir": "src",
		"strict": true,
		"esModuleInterop": true,
		"skipLibCheck": true,
		"forceConsistentCasingInFileNames": true
	},
	"include": ["src"]
}
````

## File: app/app.css
````css
@import "tailwindcss";

@theme {
	--font-sans: "Inter", ui-sans-serif, system-ui, sans-serif,
		"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
}
````

## File: codegen.ts
````typescript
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
````

## File: server/src/server.ts
````typescript
import { createYoga, createSchema } from "graphql-yoga";
import { createServer } from "node:http";
import { typeDefs } from "./generated/typeDefs.generated";
import { resolvers } from "./generated/resolvers.generated";

const yoga = createYoga({ schema: createSchema({ typeDefs, resolvers }) });
const server = createServer(yoga);
server.listen(3000);
````

## File: app/gql/gql.ts
````typescript
/* eslint-disable */
import * as types from "./graphql";
import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
	"\n  mutation CreateQualification($input: CreateQualificationInput!) {\n    createQualification(input: $input) {\n      id\n      status\n    }\n  }\n": typeof types.CreateQualificationDocument;
	"\n  mutation Quote($input: QuoteInput!) {\n    quote(input: $input) {\n      id\n      status\n    }\n  }\n": typeof types.QuoteDocument;
	"\n  mutation Reset($transactionId: String) {\n    reset(transactionId: $transactionId)\n  }\n": typeof types.ResetDocument;
	"\n  query SubmissionStatus($id: String!) {\n    submissionStatus(id: $id) {\n      id\n      status\n      type\n      data {\n        transactionId\n        primaryInsured {\n          firstName\n          lastName\n          fein\n        }\n        questionAnswers {\n          questionId\n          answer\n        }\n        coverageLocations {\n          state\n          streetAddress1\n          streetAddress2\n          city\n          zipCode\n        }\n        agencyId\n        premium\n      }\n      errors {\n        message\n        path\n      }\n    }\n  }\n": typeof types.SubmissionStatusDocument;
	"\n  mutation UpdateAnswers($input: UpdateAnswersInput!) {\n    updateAnswers(input: $input) {\n      id\n      status\n    }\n  }\n": typeof types.UpdateAnswersDocument;
	"\n  mutation UpdateLocations($input: UpdateLocationsInput!) {\n    updateLocations(input: $input) {\n      id\n      status\n    }\n  }\n": typeof types.UpdateLocationsDocument;
};
const documents: Documents = {
	"\n  mutation CreateQualification($input: CreateQualificationInput!) {\n    createQualification(input: $input) {\n      id\n      status\n    }\n  }\n":
		types.CreateQualificationDocument,
	"\n  mutation Quote($input: QuoteInput!) {\n    quote(input: $input) {\n      id\n      status\n    }\n  }\n":
		types.QuoteDocument,
	"\n  mutation Reset($transactionId: String) {\n    reset(transactionId: $transactionId)\n  }\n":
		types.ResetDocument,
	"\n  query SubmissionStatus($id: String!) {\n    submissionStatus(id: $id) {\n      id\n      status\n      type\n      data {\n        transactionId\n        primaryInsured {\n          firstName\n          lastName\n          fein\n        }\n        questionAnswers {\n          questionId\n          answer\n        }\n        coverageLocations {\n          state\n          streetAddress1\n          streetAddress2\n          city\n          zipCode\n        }\n        agencyId\n        premium\n      }\n      errors {\n        message\n        path\n      }\n    }\n  }\n":
		types.SubmissionStatusDocument,
	"\n  mutation UpdateAnswers($input: UpdateAnswersInput!) {\n    updateAnswers(input: $input) {\n      id\n      status\n    }\n  }\n":
		types.UpdateAnswersDocument,
	"\n  mutation UpdateLocations($input: UpdateLocationsInput!) {\n    updateLocations(input: $input) {\n      id\n      status\n    }\n  }\n":
		types.UpdateLocationsDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
	source: "\n  mutation CreateQualification($input: CreateQualificationInput!) {\n    createQualification(input: $input) {\n      id\n      status\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateQualification($input: CreateQualificationInput!) {\n    createQualification(input: $input) {\n      id\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
	source: "\n  mutation Quote($input: QuoteInput!) {\n    quote(input: $input) {\n      id\n      status\n    }\n  }\n",
): (typeof documents)["\n  mutation Quote($input: QuoteInput!) {\n    quote(input: $input) {\n      id\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
	source: "\n  mutation Reset($transactionId: String) {\n    reset(transactionId: $transactionId)\n  }\n",
): (typeof documents)["\n  mutation Reset($transactionId: String) {\n    reset(transactionId: $transactionId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
	source: "\n  query SubmissionStatus($id: String!) {\n    submissionStatus(id: $id) {\n      id\n      status\n      type\n      data {\n        transactionId\n        primaryInsured {\n          firstName\n          lastName\n          fein\n        }\n        questionAnswers {\n          questionId\n          answer\n        }\n        coverageLocations {\n          state\n          streetAddress1\n          streetAddress2\n          city\n          zipCode\n        }\n        agencyId\n        premium\n      }\n      errors {\n        message\n        path\n      }\n    }\n  }\n",
): (typeof documents)["\n  query SubmissionStatus($id: String!) {\n    submissionStatus(id: $id) {\n      id\n      status\n      type\n      data {\n        transactionId\n        primaryInsured {\n          firstName\n          lastName\n          fein\n        }\n        questionAnswers {\n          questionId\n          answer\n        }\n        coverageLocations {\n          state\n          streetAddress1\n          streetAddress2\n          city\n          zipCode\n        }\n        agencyId\n        premium\n      }\n      errors {\n        message\n        path\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
	source: "\n  mutation UpdateAnswers($input: UpdateAnswersInput!) {\n    updateAnswers(input: $input) {\n      id\n      status\n    }\n  }\n",
): (typeof documents)["\n  mutation UpdateAnswers($input: UpdateAnswersInput!) {\n    updateAnswers(input: $input) {\n      id\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
	source: "\n  mutation UpdateLocations($input: UpdateLocationsInput!) {\n    updateLocations(input: $input) {\n      id\n      status\n    }\n  }\n",
): (typeof documents)["\n  mutation UpdateLocations($input: UpdateLocationsInput!) {\n    updateLocations(input: $input) {\n      id\n      status\n    }\n  }\n"];

export function graphql(source: string) {
	return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
	TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
````

## File: app/gql/graphql.ts
````typescript
/* eslint-disable */
import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = {
	[K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
	[SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
	[SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
	T extends { [key: string]: unknown },
	K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
	| T
	| {
			[P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
	  };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
	ID: { input: string; output: string };
	String: { input: string; output: string };
	Boolean: { input: boolean; output: boolean };
	Int: { input: number; output: number };
	Float: { input: number; output: number };
};

export type CoverageLocation = {
	__typename?: "CoverageLocation";
	city?: Maybe<Scalars["String"]["output"]>;
	state: Scalars["String"]["output"];
	streetAddress1?: Maybe<Scalars["String"]["output"]>;
	streetAddress2?: Maybe<Scalars["String"]["output"]>;
	zipCode?: Maybe<Scalars["String"]["output"]>;
};

export type CoverageLocationInput = {
	city?: InputMaybe<Scalars["String"]["input"]>;
	state: Scalars["String"]["input"];
	streetAddress1?: InputMaybe<Scalars["String"]["input"]>;
	streetAddress2?: InputMaybe<Scalars["String"]["input"]>;
	zipCode?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateQualificationInput = {
	agencyId: Scalars["String"]["input"];
	fein: Scalars["String"]["input"];
	firstName: Scalars["String"]["input"];
	lastName: Scalars["String"]["input"];
	transactionId?: InputMaybe<Scalars["String"]["input"]>;
};

export type Mutation = {
	__typename?: "Mutation";
	createQualification: SubmissionStatus;
	quote: SubmissionStatus;
	reset: Scalars["Boolean"]["output"];
	updateAnswers: SubmissionStatus;
	updateLocations: SubmissionStatus;
};

export type MutationCreateQualificationArgs = {
	input: CreateQualificationInput;
};

export type MutationQuoteArgs = {
	input: QuoteInput;
};

export type MutationResetArgs = {
	transactionId?: InputMaybe<Scalars["String"]["input"]>;
};

export type MutationUpdateAnswersArgs = {
	input: UpdateAnswersInput;
};

export type MutationUpdateLocationsArgs = {
	input: UpdateLocationsInput;
};

export type PolicyPeriod = {
	__typename?: "PolicyPeriod";
	agencyId: Scalars["String"]["output"];
	coverageLocations?: Maybe<Array<Maybe<CoverageLocation>>>;
	premium?: Maybe<Scalars["Float"]["output"]>;
	primaryInsured: PrimaryInsured;
	questionAnswers?: Maybe<Array<Maybe<QuestionAnswer>>>;
	transactionId: Scalars["String"]["output"];
};

export type PrimaryInsured = {
	__typename?: "PrimaryInsured";
	fein: Scalars["String"]["output"];
	firstName: Scalars["String"]["output"];
	lastName: Scalars["String"]["output"];
};

export type Query = {
	__typename?: "Query";
	submissionStatus: SubmissionStatus;
};

export type QuerySubmissionStatusArgs = {
	id: Scalars["String"]["input"];
};

export type QuestionAnswer = {
	__typename?: "QuestionAnswer";
	answer: Scalars["String"]["output"];
	questionId: Scalars["String"]["output"];
};

export type QuestionAnswerInput = {
	answer: Scalars["String"]["input"];
	questionId: Scalars["String"]["input"];
};

export type QuoteInput = {
	transactionId: Scalars["String"]["input"];
};

export type SubmissionStatus = {
	__typename?: "SubmissionStatus";
	data?: Maybe<PolicyPeriod>;
	errors?: Maybe<Array<Maybe<UserError>>>;
	id: Scalars["String"]["output"];
	status: SubmissionStatusEnum;
	type: SubmissionType;
};

export enum SubmissionStatusEnum {
	Fail = "FAIL",
	InProgress = "IN_PROGRESS",
	NotFound = "NOT_FOUND",
	Queued = "QUEUED",
	Success = "SUCCESS",
	Unknown = "UNKNOWN",
}

export enum SubmissionType {
	Bind = "BIND",
	CreateQualification = "CREATE_QUALIFICATION",
	Quote = "QUOTE",
	Unknown = "UNKNOWN",
	UpdateAnswers = "UPDATE_ANSWERS",
	UpdateLocations = "UPDATE_LOCATIONS",
}

export type UpdateAnswersInput = {
	questionAnswers?: InputMaybe<Array<InputMaybe<QuestionAnswerInput>>>;
	transactionId: Scalars["String"]["input"];
};

export type UpdateLocationsInput = {
	coverageLocations?: InputMaybe<Array<InputMaybe<CoverageLocationInput>>>;
	transactionId: Scalars["String"]["input"];
};

export type UserError = {
	__typename?: "UserError";
	message: Scalars["String"]["output"];
	path?: Maybe<Scalars["String"]["output"]>;
};

export type CreateQualificationMutationVariables = Exact<{
	input: CreateQualificationInput;
}>;

export type CreateQualificationMutation = {
	__typename?: "Mutation";
	createQualification: {
		__typename?: "SubmissionStatus";
		id: string;
		status: SubmissionStatusEnum;
	};
};

export type QuoteMutationVariables = Exact<{
	input: QuoteInput;
}>;

export type QuoteMutation = {
	__typename?: "Mutation";
	quote: {
		__typename?: "SubmissionStatus";
		id: string;
		status: SubmissionStatusEnum;
	};
};

export type ResetMutationVariables = Exact<{
	transactionId?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type ResetMutation = { __typename?: "Mutation"; reset: boolean };

export type SubmissionStatusQueryVariables = Exact<{
	id: Scalars["String"]["input"];
}>;

export type SubmissionStatusQuery = {
	__typename?: "Query";
	submissionStatus: {
		__typename?: "SubmissionStatus";
		id: string;
		status: SubmissionStatusEnum;
		type: SubmissionType;
		data?: {
			__typename?: "PolicyPeriod";
			transactionId: string;
			agencyId: string;
			premium?: number | null;
			primaryInsured: {
				__typename?: "PrimaryInsured";
				firstName: string;
				lastName: string;
				fein: string;
			};
			questionAnswers?: Array<{
				__typename?: "QuestionAnswer";
				questionId: string;
				answer: string;
			} | null> | null;
			coverageLocations?: Array<{
				__typename?: "CoverageLocation";
				state: string;
				streetAddress1?: string | null;
				streetAddress2?: string | null;
				city?: string | null;
				zipCode?: string | null;
			} | null> | null;
		} | null;
		errors?: Array<{
			__typename?: "UserError";
			message: string;
			path?: string | null;
		} | null> | null;
	};
};

export type UpdateAnswersMutationVariables = Exact<{
	input: UpdateAnswersInput;
}>;

export type UpdateAnswersMutation = {
	__typename?: "Mutation";
	updateAnswers: {
		__typename?: "SubmissionStatus";
		id: string;
		status: SubmissionStatusEnum;
	};
};

export type UpdateLocationsMutationVariables = Exact<{
	input: UpdateLocationsInput;
}>;

export type UpdateLocationsMutation = {
	__typename?: "Mutation";
	updateLocations: {
		__typename?: "SubmissionStatus";
		id: string;
		status: SubmissionStatusEnum;
	};
};

export const CreateQualificationDocument = {
	kind: "Document",
	definitions: [
		{
			kind: "OperationDefinition",
			operation: "mutation",
			name: { kind: "Name", value: "CreateQualification" },
			variableDefinitions: [
				{
					kind: "VariableDefinition",
					variable: {
						kind: "Variable",
						name: { kind: "Name", value: "input" },
					},
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "CreateQualificationInput" },
						},
					},
				},
			],
			selectionSet: {
				kind: "SelectionSet",
				selections: [
					{
						kind: "Field",
						name: { kind: "Name", value: "createQualification" },
						arguments: [
							{
								kind: "Argument",
								name: { kind: "Name", value: "input" },
								value: {
									kind: "Variable",
									name: { kind: "Name", value: "input" },
								},
							},
						],
						selectionSet: {
							kind: "SelectionSet",
							selections: [
								{ kind: "Field", name: { kind: "Name", value: "id" } },
								{ kind: "Field", name: { kind: "Name", value: "status" } },
							],
						},
					},
				],
			},
		},
	],
} as unknown as DocumentNode<
	CreateQualificationMutation,
	CreateQualificationMutationVariables
>;
export const QuoteDocument = {
	kind: "Document",
	definitions: [
		{
			kind: "OperationDefinition",
			operation: "mutation",
			name: { kind: "Name", value: "Quote" },
			variableDefinitions: [
				{
					kind: "VariableDefinition",
					variable: {
						kind: "Variable",
						name: { kind: "Name", value: "input" },
					},
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "QuoteInput" },
						},
					},
				},
			],
			selectionSet: {
				kind: "SelectionSet",
				selections: [
					{
						kind: "Field",
						name: { kind: "Name", value: "quote" },
						arguments: [
							{
								kind: "Argument",
								name: { kind: "Name", value: "input" },
								value: {
									kind: "Variable",
									name: { kind: "Name", value: "input" },
								},
							},
						],
						selectionSet: {
							kind: "SelectionSet",
							selections: [
								{ kind: "Field", name: { kind: "Name", value: "id" } },
								{ kind: "Field", name: { kind: "Name", value: "status" } },
							],
						},
					},
				],
			},
		},
	],
} as unknown as DocumentNode<QuoteMutation, QuoteMutationVariables>;
export const ResetDocument = {
	kind: "Document",
	definitions: [
		{
			kind: "OperationDefinition",
			operation: "mutation",
			name: { kind: "Name", value: "Reset" },
			variableDefinitions: [
				{
					kind: "VariableDefinition",
					variable: {
						kind: "Variable",
						name: { kind: "Name", value: "transactionId" },
					},
					type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
				},
			],
			selectionSet: {
				kind: "SelectionSet",
				selections: [
					{
						kind: "Field",
						name: { kind: "Name", value: "reset" },
						arguments: [
							{
								kind: "Argument",
								name: { kind: "Name", value: "transactionId" },
								value: {
									kind: "Variable",
									name: { kind: "Name", value: "transactionId" },
								},
							},
						],
					},
				],
			},
		},
	],
} as unknown as DocumentNode<ResetMutation, ResetMutationVariables>;
export const SubmissionStatusDocument = {
	kind: "Document",
	definitions: [
		{
			kind: "OperationDefinition",
			operation: "query",
			name: { kind: "Name", value: "SubmissionStatus" },
			variableDefinitions: [
				{
					kind: "VariableDefinition",
					variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "String" },
						},
					},
				},
			],
			selectionSet: {
				kind: "SelectionSet",
				selections: [
					{
						kind: "Field",
						name: { kind: "Name", value: "submissionStatus" },
						arguments: [
							{
								kind: "Argument",
								name: { kind: "Name", value: "id" },
								value: {
									kind: "Variable",
									name: { kind: "Name", value: "id" },
								},
							},
						],
						selectionSet: {
							kind: "SelectionSet",
							selections: [
								{ kind: "Field", name: { kind: "Name", value: "id" } },
								{ kind: "Field", name: { kind: "Name", value: "status" } },
								{ kind: "Field", name: { kind: "Name", value: "type" } },
								{
									kind: "Field",
									name: { kind: "Name", value: "data" },
									selectionSet: {
										kind: "SelectionSet",
										selections: [
											{
												kind: "Field",
												name: { kind: "Name", value: "transactionId" },
											},
											{
												kind: "Field",
												name: { kind: "Name", value: "primaryInsured" },
												selectionSet: {
													kind: "SelectionSet",
													selections: [
														{
															kind: "Field",
															name: { kind: "Name", value: "firstName" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "lastName" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "fein" },
														},
													],
												},
											},
											{
												kind: "Field",
												name: { kind: "Name", value: "questionAnswers" },
												selectionSet: {
													kind: "SelectionSet",
													selections: [
														{
															kind: "Field",
															name: { kind: "Name", value: "questionId" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "answer" },
														},
													],
												},
											},
											{
												kind: "Field",
												name: { kind: "Name", value: "coverageLocations" },
												selectionSet: {
													kind: "SelectionSet",
													selections: [
														{
															kind: "Field",
															name: { kind: "Name", value: "state" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "streetAddress1" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "streetAddress2" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "city" },
														},
														{
															kind: "Field",
															name: { kind: "Name", value: "zipCode" },
														},
													],
												},
											},
											{
												kind: "Field",
												name: { kind: "Name", value: "agencyId" },
											},
											{
												kind: "Field",
												name: { kind: "Name", value: "premium" },
											},
										],
									},
								},
								{
									kind: "Field",
									name: { kind: "Name", value: "errors" },
									selectionSet: {
										kind: "SelectionSet",
										selections: [
											{
												kind: "Field",
												name: { kind: "Name", value: "message" },
											},
											{ kind: "Field", name: { kind: "Name", value: "path" } },
										],
									},
								},
							],
						},
					},
				],
			},
		},
	],
} as unknown as DocumentNode<
	SubmissionStatusQuery,
	SubmissionStatusQueryVariables
>;
export const UpdateAnswersDocument = {
	kind: "Document",
	definitions: [
		{
			kind: "OperationDefinition",
			operation: "mutation",
			name: { kind: "Name", value: "UpdateAnswers" },
			variableDefinitions: [
				{
					kind: "VariableDefinition",
					variable: {
						kind: "Variable",
						name: { kind: "Name", value: "input" },
					},
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "UpdateAnswersInput" },
						},
					},
				},
			],
			selectionSet: {
				kind: "SelectionSet",
				selections: [
					{
						kind: "Field",
						name: { kind: "Name", value: "updateAnswers" },
						arguments: [
							{
								kind: "Argument",
								name: { kind: "Name", value: "input" },
								value: {
									kind: "Variable",
									name: { kind: "Name", value: "input" },
								},
							},
						],
						selectionSet: {
							kind: "SelectionSet",
							selections: [
								{ kind: "Field", name: { kind: "Name", value: "id" } },
								{ kind: "Field", name: { kind: "Name", value: "status" } },
							],
						},
					},
				],
			},
		},
	],
} as unknown as DocumentNode<
	UpdateAnswersMutation,
	UpdateAnswersMutationVariables
>;
export const UpdateLocationsDocument = {
	kind: "Document",
	definitions: [
		{
			kind: "OperationDefinition",
			operation: "mutation",
			name: { kind: "Name", value: "UpdateLocations" },
			variableDefinitions: [
				{
					kind: "VariableDefinition",
					variable: {
						kind: "Variable",
						name: { kind: "Name", value: "input" },
					},
					type: {
						kind: "NonNullType",
						type: {
							kind: "NamedType",
							name: { kind: "Name", value: "UpdateLocationsInput" },
						},
					},
				},
			],
			selectionSet: {
				kind: "SelectionSet",
				selections: [
					{
						kind: "Field",
						name: { kind: "Name", value: "updateLocations" },
						arguments: [
							{
								kind: "Argument",
								name: { kind: "Name", value: "input" },
								value: {
									kind: "Variable",
									name: { kind: "Name", value: "input" },
								},
							},
						],
						selectionSet: {
							kind: "SelectionSet",
							selections: [
								{ kind: "Field", name: { kind: "Name", value: "id" } },
								{ kind: "Field", name: { kind: "Name", value: "status" } },
							],
						},
					},
				],
			},
		},
	],
} as unknown as DocumentNode<
	UpdateLocationsMutation,
	UpdateLocationsMutationVariables
>;
````

## File: package.json
````json
{
	"name": "job-queue-poc",
	"private": true,
	"type": "module",
	"workspaces": [
		"server"
	],
	"scripts": {
		"build": "react-router build",
		"dev:client": "react-router dev",
		"dev:server": "npm run dev:yoga -w server",
		"dev:redis": "npm run dev:redis -w server",
		"dev:dragonfly": "npm run dev:dragonfly -w server",
		"dev:worker": "npm run dev:worker -w server",
		"dev": "concurrently -c 'blue,green,red,yellow' -n 'client,server,dragonfly,worker' npm:dev:client npm:dev:server npm:dev:dragonfly npm:dev:worker",
		"start": "react-router-serve ./build/server/index.js",
		"typecheck": "react-router typegen && tsc",
		"codegen:server": "npm run codegen -w server",
		"codegen:client": "graphql-codegen --watch",
		"codegen": "concurrently -c 'blue,green' -n 'client,server' npm:codegen:client npm:codegen:server",
		"format": "biome format --fix",
		"repomix": "repomix --style markdown"
	},
	"dependencies": {
		"@apollo/client": "^4.0.7",
		"@eddeee888/gcg-typescript-resolver-files": "^0.13.0",
		"@react-router/node": "^7.9.2",
		"@react-router/serve": "^7.9.2",
		"graphql": "^16.11.0",
		"graphql-scalars": "^1.24.2",
		"isbot": "^5.1.31",
		"react": "^19.1.1",
		"react-dom": "^19.1.1",
		"react-hook-form": "^7.65.0",
		"react-router": "^7.9.2",
		"rxjs": "^7.8.2"
	},
	"devDependencies": {
		"@biomejs/biome": "2.2.7",
		"@graphql-codegen/cli": "^6.0.1",
		"@parcel/watcher": "^2.5.1",
		"@react-router/dev": "^7.9.2",
		"@tailwindcss/vite": "^4.1.13",
		"@types/node": "^22",
		"@types/react": "^19.1.13",
		"@types/react-dom": "^19.1.9",
		"concurrently": "^9.2.1",
		"repomix": "^1.9.2",
		"tailwindcss": "^4.1.13",
		"typescript": "^5.9.3",
		"vite": "^7.1.7",
		"vite-tsconfig-paths": "^5.1.4"
	}
}
````

## File: server/package.json
````json
{
	"name": "@job-queue-poc/server",
	"version": "1.0.0",
	"description": "",
	"license": "ISC",
	"author": "",
	"type": "module",
	"main": "index.js",
	"scripts": {
		"dev:yoga": "tsx watch src/server.ts",
		"dev:redis": "docker run -p 6379:6379 redis",
		"dev:dragonfly": "docker run -e DFLY_cluster_mode=emulated -e DFLY_lock_on_hashtags=true --network=host --ulimit memlock=-1 docker.dragonflydb.io/dragonflydb/dragonfly",
		"dev:worker": "tsx watch src/lib/submissions-worker.ts",
		"build": "tsc -p tsconfig.json",
		"start": "node dist/server.js",
		"codegen": "graphql-codegen --watch",
		"format": "biome format --fix"
	},
	"dependencies": {
		"bullmq": "^5.61.0",
		"graphql": "^16.11.0",
		"graphql-yoga": "^5.16.0",
		"ioredis": "^5.8.2",
		"redis": "^5.8.3"
	},
	"devDependencies": {
		"@parcel/watcher": "^2.5.1",
		"tsx": "^4.20.6",
		"typescript": "^5.9.3"
	}
}
````

## File: app/routes/home.tsx
````typescript
import { useMutation, useQuery } from "@apollo/client/react";
import { useCallback, useEffect, useState } from "react";
import CreateQualificationForm from "~/components/CreateQualificationForm";
import FinalReview from "~/components/FinalReview";
import UpdateAnswersForm from "~/components/UpdateAnswersForm";
import UpdateLocationsForm from "~/components/UpdateLocations";
import { RESET } from "~/documents/Reset.mutation";
import { SUBMISSION_STATUS } from "~/documents/SubmissionStatus.query";

const setNextStep = (type: string) =>
	type
		? ({
				CREATE_QUALIFICATION: "UPDATE_ANSWERS",
				UPDATE_ANSWERS: "UPDATE_LOCATIONS",
				UPDATE_LOCATIONS: "QUOTE",
				QUOTE: "BIND",
			}[type] ?? "UNKNOWN")
		: "UNKNOWN";

export default function Home() {
	const [id, setId] = useState<string | undefined>(undefined);
	const [step, setStep] = useState<string>("CREATE_QUALIFICATION");

	const {
		data: queryData,
		loading,
		error,
		startPolling,
		stopPolling,
	} = useQuery(SUBMISSION_STATUS, {
		skip: !id,
		// @ts-expect-error we know this will be defined if we call it
		variables: { id },
	});

	useEffect(() => {
		if (
			queryData?.submissionStatus?.status === "IN_PROGRESS" ||
			queryData?.submissionStatus?.status === "QUEUED"
		)
			startPolling(1500);
		else {
			stopPolling();
			if (
				queryData?.submissionStatus?.status === "SUCCESS" &&
				queryData.submissionStatus.data?.transactionId?.length
			) {
				setStep(setNextStep(queryData.submissionStatus.type!));
			}
		}
	}, [queryData, startPolling, stopPolling]);

	const [reset] = useMutation(RESET);

	const resetSubmission = useCallback(async () => {
		setId(undefined);
		await reset();
		setStep("CREATE_QUALIFICATION");
	}, [reset]);

	return (
		<div>
			{step === "CREATE_QUALIFICATION" && (
				<CreateQualificationForm setId={setId} />
			)}
			{step === "UPDATE_ANSWERS" && (
				<UpdateAnswersForm
					setId={setId}
					transactionId={queryData?.submissionStatus?.data?.transactionId!}
				/>
			)}
			{step === "UPDATE_LOCATIONS" && (
				<UpdateLocationsForm
					setId={setId}
					transactionId={queryData?.submissionStatus?.data?.transactionId!}
				/>
			)}
			{step === "QUOTE" && (
				<FinalReview
					setId={setId}
					transactionId={queryData?.submissionStatus?.data?.transactionId!}
				/>
			)}
			{step === "BIND" && (
				<div className="max-w-3xl ml-4 p-4">
					<button
						type="button"
						className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
						onClick={() => resetSubmission()}
					>
						Reset
					</button>
				</div>
			)}

			<div className="p-4">
				<div className="rounded-lg border border-gray-200 bg-white shadow-sm">
					<div className="border-b border-gray-200 px-4 py-3">
						<h2 className="text-sm font-semibold text-gray-600">Operation</h2>
						<p className="text-lg font-semibold text-gray-900">Status</p>
					</div>
					<div className="space-y-3 p-4">
						{error && (
							<div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
								Error: {error.message}
							</div>
						)}
						{queryData && (
							<div className="space-y-2">
								<div className="flex items-center gap-2">
									<span className="text-sm text-gray-500">Status</span>
									<span
										className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
											queryData?.submissionStatus?.status === "SUCCESS"
												? "bg-green-100 text-green-700"
												: queryData?.submissionStatus?.status === "FAIL"
													? "bg-red-100 text-red-700"
													: "bg-yellow-100 text-yellow-700"
										}`}
									>
										{queryData?.submissionStatus?.status?.replace("_", " ")}
									</span>
								</div>
								{queryData?.submissionStatus?.data && (
									<div className="text-sm text-gray-700">
										Data:
										<pre>
											{JSON.stringify(queryData.submissionStatus.data, null, 2)}
										</pre>
									</div>
								)}
								{queryData?.submissionStatus?.errors && (
									<div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
										<span className="font-medium">Errors:</span>{" "}
										{queryData.submissionStatus.errors
											.map((error) => error?.message)
											.join(", ")}
									</div>
								)}
							</div>
						)}

						{loading && (
							<div className="text-sm text-gray-500">Checking status…</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
````
