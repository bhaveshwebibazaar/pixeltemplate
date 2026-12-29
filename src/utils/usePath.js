import { usePathname } from 'next/navigation'

/** Current path without the slash at the end: "/themes/tenor". */
export const usePath = () => usePathname().replace(/(.)\/$/, '$1')
