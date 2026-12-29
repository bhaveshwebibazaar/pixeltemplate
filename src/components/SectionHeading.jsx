/**
 * SectionHeading – shared heading block for home-page sections.
 * Design: pill eyebrow with icon → bold H2 → muted intro.
 * Props:
 *   eyebrow  – short label shown in the pill
 *   icon     – optional lucide-react icon component for the pill
 *   title    – heading text (string or JSX)
 *   text     – optional sub-paragraph
 *   align    – 'left' | 'center'
 *   as       – heading tag: 'h1' | 'h2' (default 'h2')
 *   id       – optional id for aria-labelledby
 *   dots     – show the blinking pixel dots under the text (styles in src/pixelBlink.css)
 */
export default function SectionHeading({ eyebrow, icon: Icon, title, text, align = 'left', as: Tag = 'h2', id, dots = false }) {
  return (
    <div className={`section-heading align-${align}`}>
      {eyebrow && (
        <span className="sh-pill">
          {Icon && <Icon size={18} strokeWidth={1.8} aria-hidden="true" />}
          {eyebrow}
        </span>
      )}
      {title && <Tag id={id}>{title}</Tag>}
      {text && <p>{text}</p>}
      {dots && <span className="sh-dots" aria-hidden="true" />}
    </div>
  )
}
