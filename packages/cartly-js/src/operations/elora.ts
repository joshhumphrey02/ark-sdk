import { graphql } from "../gql"

/*
 * Elora filling in a form (the backend's docs/ELORA.md, ADR 0041): a built-in
 * form (PRODUCT, PROPERTY, EVENT, SERVICE, PRODUCT_COPY, SEO,
 * SOCIAL_CAPTION), a custom record type (RECORD) or your own fields
 * (CUSTOM), from a description and up to six photos (`imageAssetIds` from the
 * business's media, or public https `imageUrls`). Nothing is saved: show
 * `values` to the merchant to check. Needs `elora.generate`, which an
 * AI-only `cartly_sk_` key can carry, and uses the business's Elora credits.
 *
 *   const api = createCartlyServerClient({ apiUrl })
 *   const { eloraFill } = await api
 *     .with({ accessToken: process.env.CARTLY_SECRET_KEY, tenantId: process.env.CARTLY_BUSINESS_ID })
 *     .request(EloraFillMutation, { input: { form: "PRODUCT", description, imageUrls } })
 */

export const EloraFillFormFields = graphql(`
  fragment EloraFillFormFields on EloraFillField {
    key
    label
    type
    hint
    options
    max
  }
`)

export const EloraFillMutation = graphql(`
  mutation EloraFill($input: EloraFillFormInput!) {
    eloraFill(input: $input) {
      form
      values
      confidence
      missingDetails
      observed
      fields {
        ...EloraFillFormFields
      }
    }
  }
`)

export const EloraFillFormsQuery = graphql(`
  query EloraFillForms {
    eloraFillForms {
      form
      description
      fields {
        ...EloraFillFormFields
      }
    }
  }
`)
