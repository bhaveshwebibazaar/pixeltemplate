/** Links made from the contact details (`contact` in public/data/settings.json). */
export function contactLinks({ email, phone, whatsappMessage, mapSearch }) {
  const digits = phone.replace(/\D/g, '')
  const WHATSAPP = `https://wa.me/${digits}`
  return {
    EMAIL: email,
    PHONE_DISPLAY: phone,
    PHONE_HREF: `tel:+${digits}`,
    WHATSAPP,
    WHATSAPP_MESSAGE: `${WHATSAPP}?text=${encodeURIComponent(whatsappMessage)}`,
    DIRECTIONS: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapSearch)}`,
  }
}
