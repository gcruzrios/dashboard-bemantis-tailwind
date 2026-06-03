function getWhatsAppUrl(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : null
}

export default function WhatsAppLink({ phone }) {
  const url = getWhatsAppUrl(phone)

  if (!url) return '-'

  return (
    <a
      href={url}
      className="whatsapp-link"
      target="_blank"
      rel="noreferrer"
      title="Abrir WhatsApp"
    >
      <iconify-icon icon="solar:phone-calling-linear" />
      <span>{phone}</span>
    </a>
  )
}
