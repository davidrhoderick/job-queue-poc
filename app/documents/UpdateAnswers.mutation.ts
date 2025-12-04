import { graphql } from "~/gql";

export const UPDATE_ANSWERS = graphql(`
  mutation UpdateAnswers($input: UpdateAnswersInput!) {
    updateAnswers(input: $input) {
      id
      status
    }
  }
`);
