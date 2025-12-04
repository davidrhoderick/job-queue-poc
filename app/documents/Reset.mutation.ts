import { graphql } from "../gql";

export const RESET = graphql(`
  mutation Reset($transactionId: String) {
    reset(transactionId: $transactionId)
  }
`);
