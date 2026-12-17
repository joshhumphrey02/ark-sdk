# @nerdstackgrp/cartly

The typed Cartly SDK: a GraphQL client with typed storefront, cart, checkout,
customer-account, booking and SEO operations, REST sign-in, a cross-tab
session, stable error codes, and React hooks.

```bash
npm install @nerdstackgrp/cartly
```

Ships ESM and CommonJS with TypeScript declarations. Requires Node.js >= 20 (or
any runtime with `fetch` and `AbortSignal.any`).

## A store's server

Storefront operations are called from the server: the API's CORS allow-list
does not include merchant domains (an SDK store's site address excepted).
Scope each request with `.with()`; every value is validated before it
becomes a header.

A store Cartly hosts is named by its host (`storefrontHost`). An SDK store
(your own site or app) has no domain in Cartly: your server names it with
its storefront key alone (`storefrontKey`, from Settings → SDK & API), and
browser or app code with its store ID (`storefrontId`, not secret).

```ts
import { createCartlyServerClient, createIdempotencyKey } from "@nerdstackgrp/cartly";
import {
  CheckoutMutation,
  CreateCartMutation,
  SetCartItemMutation,
  StorefrontProductsQuery,
} from "@nerdstackgrp/cartly/operations";

const cartly = createCartlyServerClient({ apiUrl: "https://api.cartly.store" });
const store = cartly.with({ storefrontHost: "shop.example.com" });
// An SDK store's server: the key names the store.
// const store = cartly.with({ storefrontKey: process.env.CARTLY_STOREFRONT_KEY });

const { storefrontProducts } = await store.request(StorefrontProductsQuery, {
  page: { limit: 24 },
});

const { createCart } = await store.request(CreateCartMutation);
const cart = store.with({ cartToken: createCart.cartToken });
await cart.request(SetCartItemMutation, { variantId, quantity: 1 });

// One key per checkout attempt, reused on its retries.
await cart
  .with({ idempotencyKey: createIdempotencyKey() })
  .request(CheckoutMutation, { input });
```

`request()` resolves to `data` and throws the first error; `execute()` resolves
to `{ data, errors }` for screens that can render partial data. In Next.js,
pass cache options per call: `cartly.with({}, { init: { next: { revalidate: 60 } } })`.

## Configured products, gifts and delivery

The following uses the scoped cart above. Fetch the product's
`StorefrontPurchaseOptionsQuery` first. Render the labels, kinds, choices,
required flags and fees returned by that store. Only send enabled options.
Use the current shopper session for every request including the quote.

```ts
import {
  CheckoutQuoteQuery,
  SetConfiguredCartItemMutation,
} from "@nerdstackgrp/cartly/operations";

const buyer = cart.with({ customerToken });
const { setConfiguredCartItem } = await buyer.request(SetConfiguredCartItemMutation, {
  variantId, quantity: 1,
  selection: {
    answers: [{ label: "Finish", value: "Matte" }],
    giftMessage: "Happy birthday!",
    extras: [extraId],
    extraQuantities: [{ variantId: extraId, quantity: 2 }],
  },
});
const { checkoutQuote } = await buyer.request(CheckoutQuoteQuery, { input });
// Display the quote and get confirmation before submitting. Keep this key for retries.
const attempt = buyer.with({ idempotencyKey: createIdempotencyKey() });
await attempt.request(CheckoutMutation, {
  input: { ...input, expectedTotal: checkoutQuote.total },
});
```

Group rows by `lineId`. A component already contributes to the total.
Repeat a selection to set its quantity. Use `RemoveCartLineMutation` to remove
one configuration. Use distinct references to split identical gifts.
Each additional delivery takes `{ address, methodId, lineIds }` in
`input.additionalDeliveries`. Keep at least one line at the primary address.
On a changed total fetch a new quote and confirm it before starting a new attempt.

For artwork, import `uploadOrderArtwork` from `@nerdstackgrp/cartly/media`.
Pass `{ rest, storefrontId, customerToken, file }` using the SDK REST transport
and a JPEG, PNG, WebP or AVIF image up to 10 MB. Pass the returned `artworkId`
in the selection. Only ready images owned by that shopper are accepted.
Use a verified account at checkout. Avoid confidential images and proof links
with sensitive data. Anyone with the media link may be able to view it.

Use `CustomerOrderQuery` to match shipments to lines by `deliveryGroup`.
Show `workProof` for a line awaiting approval. After explicit approval, call
`ReviewOrderProofMutation` with `{ itemId, proofUrl }` using the exact displayed
URL. Include nonempty `feedback` instead to request changes.

For staff, use business-scoped authorisation. Read `MerchantPurchaseOptionsQuery`
before replacing settings with `SaveMerchantPurchaseOptionsMutation`.
`DecideWholesaleMutation` approves with an active list ID or declines with null.
Read `MerchantFulfilmentQuery`, then use `SetWorkStageMutation`,
`DispatchOrderMutation` and `DeliverRecipientMutation`. Send the group number
from the order items when dispatching a split delivery. Leave it out on a
single delivery. Shopper tokens do not authorise staff actions.

## A signed-in browser app

```ts
import { createCartlyBrowserClient } from "@nerdstackgrp/cartly";

const cartly = createCartlyBrowserClient({ apiUrl: "https://api.cartly.store" });

await cartly.auth.login({ email, password });
cartly.session.getSnapshot(); // { status: "authenticated", ... }
```

The GraphQL client attaches a fresh access token to every call and refreshes
once on `UNAUTHENTICATED`. Tokens are kept in memory only; tabs share one
refresh over a `BroadcastChannel`.

## A merchant's own app: Sign in with Cartly

Register the app and its return addresses in the Cartly web app
(`/account/developers`); a phone app is a public client (no secret). A
person approves it for one business, and the app gets a token for that
business and the permissions they grant, never their Cartly account.

```ts
import * as SecureStore from "expo-secure-store";
import { createCartlyConnectedApp, createPkce } from "@nerdstackgrp/cartly";

export const cartly = createCartlyConnectedApp({
  apiUrl: "https://api.cartly.store",
  appUrl: "https://merchant.nerdstackgrp.com", // where Cartly's consent page is
  clientId: "YOUR_CLIENT_ID",
  redirectUri: "com.example.app:/callback", // registered with the app
  tokens: {
    get: async () => JSON.parse((await SecureStore.getItemAsync("cartly")) ?? "null"),
    set: (t) => SecureStore.setItemAsync("cartly", JSON.stringify(t)),
    clear: () => SecureStore.deleteItemAsync("cartly"),
  },
});

const pkce = await createPkce(); // React Native: pass expo-crypto's functions
const url = cartly.authorizeUrl({ scopes: ["orders.read"], state, codeChallenge: pkce.challenge });
// …open url in an auth session; on the return address:
await cartly.completeAuthorization({ params, expectedState: state, codeVerifier: pkce.verifier });
await cartly.graphql.request(OrdersQuery); // as the app, for that business
```

A server app (confidential client) also passes `clientSecret`; never put it
in a phone app or browser code. The business can disconnect the app at any
time (Settings → Connected apps).

## An app Cartly runs (token mode)

For Cartly's own apps (Cartly Business, Acessyn), where people sign in to
their whole Cartly account. Where there is no HttpOnly cookie for the refresh
token, the app keeps it in its own secure storage; the access token stays in
memory.

```ts
import * as SecureStore from "expo-secure-store";
import { createCartlyAppClient, createPkce } from "@nerdstackgrp/cartly";

export const cartly = createCartlyAppClient({
  apiUrl: "https://api.cartly.store",
  refreshTokens: {
    get: () => SecureStore.getItemAsync("cartly.refresh"),
    set: (token) => SecureStore.setItemAsync("cartly.refresh", token),
    clear: () => SecureStore.deleteItemAsync("cartly.refresh"),
  },
});

await cartly.auth.login({ email, password });

// Google or Apple: the return address must be in the API's
// OAUTH_APP_REDIRECT_URIS (one entry per app Cartly runs).
const pkce = await createPkce(); // React Native: pass expo-crypto's functions
const url = cartly.oauthStartUrl("google", { redirectUri: "myapp://auth", codeChallenge: pkce.challenge });
// …open url in an auth session, read ?code= from the return, then:
await cartly.auth.exchangeOAuthCode({ code, codeVerifier: pkce.verifier });
```

On a website's server, `refreshTokens` is the server's own encrypted session
for that visitor. Never keep the token anywhere page scripts can read.

## REST flows and live updates

`cartly.api` covers what isn't GraphQL: `payments.verify(reference)` on the
payment return page, `media.upload(tenantId, { file })`,
`devices.register(...)`, `notifications.createStreamTicket()`,
`auditLogs(tenantId)`, `elora.streamTurn(...)` and
`storefront.oauthStartUrl(...)` for shoppers. Subscriptions run over
WebSocket with `createCartlySubscriptions` from
`@nerdstackgrp/cartly/realtime` (install `graphql-ws`).

## Every operation, typed

The package ships the Cartly API's SDK schema (every merchant, account and
shopper operation): point your own codegen at
`node_modules/@nerdstackgrp/cartly/schema.graphql` and pass the typed
documents to `request()`, `execute()` or the React hooks.

## React

Needs `react` 19 and `@tanstack/react-query` 5.

```tsx
"use client";
import { CartlyProvider, CartlyScope, useGraphQLQuery, useSession } from "@nerdstackgrp/cartly/react";
import { ViewerQuery } from "@nerdstackgrp/cartly/operations";

<CartlyProvider client={cartly.graphql} session={cartly.session} auth={cartly.auth}>
  <CartlyScope tenantId={businessId}>
    <App />
  </CartlyScope>
</CartlyProvider>;

const { data } = useGraphQLQuery(ViewerQuery);
```

The scope (tenant, account, storefront host, never tokens) is part of every
query key, so switching business never shows the previous one's data, and the
cache is cleared on sign-out.

## Errors

Every failure is a `CartlyApiError` with a stable `code` (`ErrorCode`), a
`message`, the server's `requestId`, and `fieldErrors()` for validation
failures. `isRetryable(error)`, `isAuthError(error)` and
`hasErrorCode(error, code)` answer the usual questions.

## Import paths

| Path                                    | What                                                         |
| --------------------------------------- | ------------------------------------------------------------ |
| `@nerdstackgrp/cartly`                  | clients, request context, REST auth, session, errors         |
| `@nerdstackgrp/cartly/operations`       | the typed operations and fragments                           |
| `@nerdstackgrp/cartly/graphql`          | `graphql()`, typed for the operations above                  |
| `@nerdstackgrp/cartly/graphql/types`    | result, variable, input and enum types                       |
| `@nerdstackgrp/cartly/storefront-content` | named storefront content shapes and home-page editor limits |
| `@nerdstackgrp/cartly/react`            | provider, scope, session and query hooks                     |
| `@nerdstackgrp/cartly/media`            | media upload helpers (file checks, ARK upload)               |
| `@nerdstackgrp/cartly/realtime`         | GraphQL subscriptions over WebSocket                         |
| `@nerdstackgrp/cartly/schema.graphql`   | the API's SDK schema, for your own codegen                   |

## Developing this package

The source of truth is `@repo/api` in the Cartly storefront repository. This
package copies it and generates its own types from its own operations only:

```bash
npm run sync        # copy src/ and the schema from ../cartly-stores (or CARTLY_STORES_PATH)
npm run codegen     # regenerate src/gql from this package's operations
npm run sync:check  # fails if src/ has drifted from cartly-stores
```

Make SDK changes in cartly-stores, then sync: a sync overwrites every synced
path. `schema.graphql` is the API's SDK schema (never platform-staff
operations); `codegen/type-anchors.graphql` lists input types the SDK exports
that none of its operations take.

## License

MIT
