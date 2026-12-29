// Free-perk claims are sent by email with the order details pre-filled.
// Used by the Free Perks Hub and the Theme Design & Setup pages.

/** `email`: where claims go, the contact address of the site. */
export function claimHref(perk, email) {
  const body = [
    `Perk: ${perk}`,
    'Theme name:',
    'Order number:',
    'Purchase date:',
    'Store URL:',
    '',
    'Details of your request:',
  ].join('\n')
  return `mailto:${email}?subject=${encodeURIComponent(`Free perk claim – ${perk}`)}&body=${encodeURIComponent(body)}`
}
