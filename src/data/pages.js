/** Adds the icon component named in each item's `icon`; an unknown name gets the first icon. */
export const withIcons = (items, icons) =>
  items.map(({ icon, ...item }) => ({ ...item, Icon: icons[icon] ?? Object.values(icons)[0] }))

/** FAQ items as [question, answer] */
export const faqList = (items) => items.map(({ question, answer }) => [question, answer])
