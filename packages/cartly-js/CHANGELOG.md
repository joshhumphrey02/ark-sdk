# Changelog

## 0.2.0

### Upgrade notes

Deploy the matching Cartly API and migrations before upgrading. The public
schema no longer includes the account billing queries `accountAddons`,
`accountUsage`, `extraBusinessOffer` or mutations `buyExtraBusinesses` and
`cancelAddon`. Check custom operations generated against the earlier schema.
REST transports now preserve base URL paths. Supply an origin for the API.

### Added

- Configured cart lines, gift components, custom fields, artwork uploads,
  quotes and recipient allocation. Custom order proof review and shipment
  tracking are available in the shopper order flow.
- Merchant operations for product settings, wholesale review, production
  and dispatch. Account actions include shopper inbox, order push consent,
  pending order cancellation and closing a store login.
- Updated payment session channels and transfer details, geography operations,
  money conversion helpers and an optional separate authentication URL.

## 0.1.4

### Added

- `storefrontId` in the request context (`X-Storefront-Id`), `CartlyScope`,
  subscriptions and React query keys: an SDK store's browser or app code
  names its store by its store ID, as it has no domain in Cartly. Its server
  sends `storefrontKey` alone, which names the store by itself.
- `api.storefront.oauthStartUrl({ storefrontId, ... })` for shopper Google
  and Apple sign-in at an SDK store.
- Storefront blog operations (`StorefrontBlogPostsQuery`,
  `StorefrontBlogPostQuery`, `StorefrontBlogCategoriesQuery`,
  `StorefrontBlogFeedQuery`).
- Elora form fill (`EloraFillMutation`, `EloraFillFormsQuery`).
- `cartlyServerApiUrl()` and `cartlyPublicApiUrl()`: a server may reach
  Cartly over its private network (`CARTLY_INTERNAL_API_URL`, plain HTTP
  allowed there); links a browser follows use the public address.
- `removeSubdomain` and `restoreSubdomain` in the schema.

### Changed

- The schema follows the API (SDK stores get no subdomain and connect no
  domain; see the API's ADR 0043).

### Removed

- `SubmitBankTransferProofMutation`: the API no longer takes bank transfer
  proofs (payments go into the business's wallet).

## 0.1.2

### Added

- The schema now covers access passes (`accessPoints`, `accessPlans`,
  `purchaseAccessPass`, `myAccessPasses`, `createAccessPassCode`,
  `scanAccessPass`) and door sales (`sellEventTicketsAtDoor`).

### Fixed

- `createIdempotencyKey` works without a global `crypto`, as on React Native.

## 0.1.1

### Added

- `createCartlyConnectedApp`: Sign in with Cartly for a merchant's own app
  or website. The merchant registers the app and its return addresses in
  the Cartly web app (`/account/developers`); a person approves it for one
  business on Cartly's consent page; the app gets a token for that business
  and the approved permissions (`authorizeUrl`, `completeAuthorization` with
  a state check and PKCE, automatic refresh, `disconnect`), and its
  `graphql` client sends that business's `X-Tenant-Id`.

### Changed

- `createCartlyAppClient` (a person's whole Cartly account) is documented as
  for apps Cartly runs. A merchant's app uses `createCartlyConnectedApp`;
  its shoppers sign in to the store (`customerLogin`).

## 0.1.0

The first public version, from `@repo/api` in the Cartly storefront
repository.

- `createCartlyServerClient` and `createCartlyBrowserClient`, with validated
  request context (`.with()`), REST sign-in and a cross-tab session.
- Typed storefront, cart, checkout, customer-account, booking, real-estate,
  website-builder and SEO operations.
- `CartlyApiError` with stable error codes.
- React provider, scope and query hooks (`/react`).
- Token mode for phone apps and other sites' servers (`createCartlyAppClient`),
  PKCE and Google/Apple sign-in for apps.
- REST flows on `client.api`, media helpers (`/media`), subscriptions
  (`/realtime`), and the API's SDK schema (`/schema.graphql`).
