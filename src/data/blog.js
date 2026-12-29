/** Cover photo of an article: `image` when it was uploaded in the admin panel, else the photo named like the article. */
export const coverOf = (post) => post.image ?? `/images/blog/${post.slug}.webp`
