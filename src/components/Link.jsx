import NextLink from 'next/link'

/** Link to a page of this site: <Link to="/themes">. The content files use `to` as well. */
export default function Link({ to, ...rest }) {
  return <NextLink href={to} {...rest} />
}
