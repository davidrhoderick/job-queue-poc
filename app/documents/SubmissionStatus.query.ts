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
