import { graphql } from "~/gql";

export const QUOTE = graphql(`
  mutation Quote($input: QuoteInput!) {
    quote(input: $input) {
      id
      status
    }
  }
`);
