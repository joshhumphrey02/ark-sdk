import { graphql } from "../gql"

/** An opt-in extension to the simple cart. Group all component rows by lineId. */
export const RetailCartFields = graphql(`
  fragment RetailCartFields on Cart {
    ...CartFields
    items {
      lineId
      selection
      details
      component
    }
  }
`)

export const RetailCartQuery = graphql(`
  query RetailCart {
    cart {
      ...RetailCartFields
    }
  }
`)

export const StorefrontPurchaseOptionsQuery = graphql(`
  query StorefrontPurchaseOptions($productId: ID!) {
    storefrontPurchaseOptions(productId: $productId) {
      fields {
        label
        kind
        required
        choices
        fee
      }
      maxExtraQuantity
      giftMessage
      bundlePercent
      wholesaleMinimum
      artwork
      prompt
      fee
      service
      offerQuantity
      offerPercent
      bundle {
        variantId
        sku
        title
        price
        slug
      }
      packaging {
        variantId
        sku
        title
        price
        slug
      }
      extras {
        variantId
        sku
        title
        price
        slug
      }
      recommendations {
        variantId
        sku
        title
        price
        slug
      }
    }
  }
`)

export const SetConfiguredCartItemMutation = graphql(`
  mutation SetConfiguredCartItem(
    $variantId: ID!
    $quantity: Int!
    $selection: CartSelectionInput!
  ) {
    setConfiguredCartItem(
      variantId: $variantId
      quantity: $quantity
      selection: $selection
    ) {
      ...RetailCartFields
    }
  }
`)

export const RemoveCartLineMutation = graphql(`
  mutation RemoveCartLine($lineId: ID!) {
    removeCartLine(lineId: $lineId) {
      ...RetailCartFields
    }
  }
`)

export const CheckoutQuoteQuery = graphql(`
  query CheckoutQuote($input: CheckoutInput!) {
    checkoutQuote(input: $input) {
      ...RetailCartFields
    }
  }
`)

export const ApplyForWholesaleMutation = graphql(`
  mutation ApplyForWholesale($request: String!) {
    applyForWholesale(request: $request)
  }
`)

export const WholesaleStatusQuery = graphql(`
  query WholesaleStatus {
    customerAccount {
      wholesaleStatus
    }
  }
`)

export const SetShopperOrderAlertsMutation = graphql(`
  mutation SetShopperOrderAlerts($expoToken: String) {
    setShopperOrderAlerts(expoToken: $expoToken)
  }
`)

export const ShopperNotificationsQuery = graphql(`
  query ShopperNotifications {
    shopperNotifications {
      id
      title
      body
      createdAt
      readAt
    }
  }
`)

export const ReadShopperNotificationMutation = graphql(`
  mutation ReadShopperNotification($id: ID!) {
    readShopperNotification(id: $id)
  }
`)

export const DeleteCustomerAccountMutation = graphql(`
  mutation DeleteCustomerAccount($confirmEmail: String!) {
    deleteCustomerAccount(confirmEmail: $confirmEmail)
  }
`)

export const CancelCustomerOrderMutation = graphql(`
  mutation CancelCustomerOrder($orderNumber: Int!) {
    cancelCustomerOrder(orderNumber: $orderNumber)
  }
`)

export const ReviewOrderProofMutation = graphql(`
  mutation ReviewOrderProof(
    $itemId: ID!
    $proofUrl: String!
    $feedback: String
  ) {
    reviewOrderProof(itemId: $itemId, proofUrl: $proofUrl, feedback: $feedback)
  }
`)

export const MerchantPurchaseOptionsQuery = graphql(`
  query MerchantPurchaseOptions($productId: ID!) {
    productPurchaseOptions(productId: $productId) {
      fields {
        label
        kind
        required
        choices
        fee
      }
      maxExtraQuantity
      giftMessage
      bundlePercent
      wholesaleMinimum
      artwork
      wholesaleMarkup
      prompt
      fee
      service
      offerQuantity
      offerPercent
      bundle {
        variantId
        sku
        title
        price
        slug
      }
      extras {
        variantId
        sku
        title
        price
        slug
      }
      packaging {
        variantId
        sku
        title
        price
        slug
      }
      recommendations {
        variantId
        sku
        title
        price
        slug
      }
    }
  }
`)

export const SaveMerchantPurchaseOptionsMutation = graphql(`
  mutation SaveMerchantPurchaseOptions(
    $productId: ID!
    $input: PurchaseOptionsInput!
  ) {
    saveProductPurchaseOptions(productId: $productId, input: $input) {
      prompt
      fields {
        label
      }
    }
  }
`)

export const SetWorkStageMutation = graphql(`
  mutation SetWorkStage($itemId: ID!, $status: String!, $proofUrl: String) {
    setOrderWorkStatus(itemId: $itemId, status: $status, proofUrl: $proofUrl)
  }
`)

export const DispatchOrderMutation = graphql(`
  mutation DispatchOrder($id: ID!, $input: ShipmentInput!) {
    shipOrder(id: $id, input: $input) {
      id
      status
      fulfillmentStatus
      shipments {
        deliveryGroup
        status
        trackingNumber
      }
    }
  }
`)

export const DeliverRecipientMutation = graphql(`
  mutation DeliverRecipient($id: ID!, $deliveryGroup: Int!) {
    deliverRecipient(id: $id, deliveryGroup: $deliveryGroup) {
      id
      status
      fulfillmentStatus
    }
  }
`)

export const PendingWholesaleQuery = graphql(`
  query PendingWholesale($page: PageInput) {
    customers(pendingWholesale: true, page: $page) {
      items {
        id
        firstName
        lastName
        email
      }
      pageInfo {
        hasMore
        nextCursor
      }
    }
  }
`)

export const WholesaleRequestQuery = graphql(`
  query WholesaleRequest($id: ID!) {
    customer(id: $id) {
      id
      wholesaleStatus
      wholesaleRequest
      priceListId
    }
  }
`)

export const DecideWholesaleMutation = graphql(`
  mutation DecideWholesale($customerId: ID!, $priceListId: ID) {
    reviewWholesaleRequest(customerId: $customerId, priceListId: $priceListId)
  }
`)

export const MerchantFulfilmentQuery = graphql(`
  query MerchantFulfilment($id: ID!) {
    order(id: $id) {
      id
      orderNumber
      status
      fulfillmentStatus
      items {
        id
        productTitle
        quantity
        details
        artworkUrl
        workStatus
        workFeedback
        workProof
        deliveryGroup
      }
      shipments {
        deliveryGroup
        carrier
        trackingNumber
        trackingUrl
        status
        shippedAt
      }
    }
  }
`)
