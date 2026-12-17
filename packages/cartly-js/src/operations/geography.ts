import { graphql } from "../gql"

/**
 * Cartly's place hierarchy (geo_areas): countries, states, Nigeria's LGAs
 * and wards, cities. Public reference data for pickers and delivery rules;
 * ids are the same in every environment.
 */
export const GeoAreaFields = graphql(`
  fragment GeoAreaFields on GeoArea {
    id
    key
    parentId
    ancestorIds
    countryCode
    level
    kind
    code
    name
    latitude
    longitude
  }
`)

/** What is directly inside an area (or a country's top level), by level then name. */
export const GeoAreaChildrenQuery = graphql(`
  query GeoAreaChildren(
    $parentId: ID
    $countryCode: String
    $levels: [GeoAreaLevel!]
  ) {
    geoAreaChildren(
      parentId: $parentId
      countryCode: $countryCode
      levels: $levels
    ) {
      ...GeoAreaFields
    }
  }
`)

/** An area and the areas it is in, the country first. */
export const GeoAreaPathQuery = graphql(`
  query GeoAreaPath($id: ID!) {
    geoAreaPath(id: $id) {
      ...GeoAreaFields
    }
  }
`)

/** Areas by id (≤ 200), for the names of areas already chosen. */
export const GeoAreasByIdQuery = graphql(`
  query GeoAreasById($ids: [ID!]!) {
    geoAreas(ids: $ids) {
      ...GeoAreaFields
    }
  }
`)

/** Autocomplete on names ("port h" finds Port Harcourt). At least two characters. */
export const GeoAreaSearchQuery = graphql(`
  query GeoAreaSearch(
    $query: String!
    $countryCode: String
    $withinId: ID
    $levels: [GeoAreaLevel!]
    $limit: Int
  ) {
    geoAreaSearch(
      query: $query
      countryCode: $countryCode
      withinId: $withinId
      levels: $levels
      limit: $limit
    ) {
      ...GeoAreaFields
    }
  }
`)

/** What people call a level, by the area's `kind` (presentation only). */
export const GEO_KIND_LABEL: Readonly<
  Record<string, { one: string; many: string }>
> = {
  country: { one: "Country", many: "Countries" },
  state: { one: "State", many: "States" },
  federal_capital_territory: {
    one: "Federal territory",
    many: "Federal territories",
  },
  region: { one: "Region", many: "States and regions" },
  lga: { one: "Local government area", many: "Local government areas" },
  ward: { one: "Ward", many: "Wards" },
  city: { one: "City or town", many: "Cities and towns" },
}

export const geoKindLabel = (kind: string, many = false) =>
  (many ? GEO_KIND_LABEL[kind]?.many : GEO_KIND_LABEL[kind]?.one) ??
  kind.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())
