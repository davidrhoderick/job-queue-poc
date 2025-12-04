import { graphql } from "~/gql";

export const UPDATE_LOCATIONS = graphql(`
  mutation UpdateLocations($input: UpdateLocationsInput!) {
    updateLocations(input: $input) {
      id
      status
    }
  }
`);
