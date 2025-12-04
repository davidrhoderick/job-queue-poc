import { graphql } from "~/gql";

export const CREATE_QUALIFICATION = graphql(`
  mutation CreateQualification($input: CreateQualificationInput!) {
    createQualification(input: $input) {
      id
      status
    }
  }
`);
