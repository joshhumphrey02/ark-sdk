import { graphql } from "../gql"

/*
 * The business's blog on its storefront (public; need `storefrontHost`). Only
 * live posts are returned. See the backend's docs/BLOG.md.
 *
 * - Index, category and tag pages: StorefrontBlogPostsQuery (newest first,
 *   no body; `page.limit` ≤ 50, default 12).
 * - A post page: StorefrontBlogPostQuery. `body` is Markdown with the
 *   business's pictures already pointed at delivery URLs: render it with raw
 *   HTML disabled. NOT_FOUND → ask StorefrontRedirectQuery first (renamed
 *   posts redirect), then answer 404. Its <head> comes from
 *   StorefrontSeoQuery with `{ resource: "POST", slug }`.
 * - /blog/rss.xml: StorefrontBlogFeedQuery, served as-is with its contentType.
 */

export const StorefrontBlogPostSummaryFields = graphql(`
  fragment StorefrontBlogPostSummaryFields on StorefrontBlogPostSummary {
    slug
    title
    excerpt
    cover {
      ...StorefrontImageFields
    }
    category {
      slug
      name
    }
    tags
    authorName
    publishedAt
    readingMinutes
    featured
  }
`)

export const StorefrontBlogPostsQuery = graphql(`
  query StorefrontBlogPosts($filter: StorefrontBlogFilter, $page: PageInput) {
    storefrontBlogPosts(filter: $filter, page: $page) {
      items {
        ...StorefrontBlogPostSummaryFields
      }
      pageInfo {
        hasMore
        nextCursor
      }
    }
  }
`)

export const StorefrontBlogPostQuery = graphql(`
  query StorefrontBlogPost($slug: String!) {
    storefrontBlogPost(slug: $slug) {
      slug
      title
      excerpt
      cover {
        ...StorefrontImageFields
      }
      category {
        slug
        name
      }
      tags
      authorName
      publishedAt
      readingMinutes
      featured
      body
      updatedAt
      related {
        ...StorefrontBlogPostSummaryFields
      }
    }
  }
`)

export const StorefrontBlogCategoriesQuery = graphql(`
  query StorefrontBlogCategories {
    storefrontBlogCategories {
      slug
      name
      description
      postCount
    }
  }
`)

export const StorefrontBlogFeedQuery = graphql(`
  query StorefrontBlogFeed {
    storefrontBlogFeed {
      contentType
      body
    }
  }
`)
