import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer'
import logoPng from '../assets/dark-logo.png'

// ─── Colores ───────────────────────────────────────────────────────────────
const NAVY   = '#1B3A6B'
const PINK   = '#E6007E'
const GRAY   = '#6B7280'
const LIGHT  = '#F3F4F6'
const BORDER = '#E5E7EB'
const WHITE  = '#FFFFFF'
const DARK   = '#111827'

// ─── Estilos ───────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: DARK,
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 40,
    backgroundColor: WHITE,
  },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  logo: { width: 130, height: 26, objectFit: 'contain' },
  titleBlock: { alignItems: 'flex-end' },
  titleText: { fontSize: 26, fontFamily: 'Helvetica-Bold', color: NAVY, letterSpacing: 1 },
  quoteNumber: { fontSize: 10, color: NAVY, marginTop: 2 },

  divider: { borderBottomWidth: 1, borderBottomColor: BORDER, marginVertical: 14 },

  // Parties
  parties: { flexDirection: 'row', gap: 24, marginBottom: 18 },
  partyCol: { flex: 1 },
  partyLabel: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: PINK, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  partyName: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: DARK, marginBottom: 3 },
  partyLine: { fontSize: 9, color: GRAY, marginBottom: 2 },

  // Section title
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    borderLeftWidth: 3,
    borderLeftColor: NAVY,
    paddingLeft: 8,
    marginBottom: 12,
  },

  // Items table
  tableHeader: { flexDirection: 'row', backgroundColor: NAVY, paddingVertical: 7, paddingHorizontal: 10, marginBottom: 0 },
  tableHeaderLeft: { flex: 1, fontSize: 9, fontFamily: 'Helvetica-Bold', color: WHITE },
  tableHeaderRight: { width: 80, fontSize: 9, fontFamily: 'Helvetica-Bold', color: WHITE, textAlign: 'right' },

  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  tableRowAlt: { backgroundColor: LIGHT },
  rowLeft: { flex: 1, paddingRight: 12 },
  rowRight: { width: 80, alignItems: 'flex-end', justifyContent: 'flex-start' },
  itemName: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: DARK, marginBottom: 3 },
  itemDesc: { fontSize: 8, color: GRAY, lineHeight: 1.4 },
  itemPrice: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: DARK },

  // Totals footer
  totalsSection: { flexDirection: 'row', marginTop: 16, gap: 0 },
  noteBox: {
    flex: 1,
    backgroundColor: LIGHT,
    borderRadius: 4,
    padding: 10,
    marginRight: 16,
  },
  noteText: { fontSize: 8, color: GRAY, lineHeight: 1.5 },
  totalsBox: { width: 200 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  totalLabel: { fontSize: 9, color: GRAY },
  totalValue: { fontSize: 9, color: DARK, fontFamily: 'Helvetica-Bold' },
  totalDivider: { borderTopWidth: 1, borderTopColor: BORDER, marginVertical: 4 },
  grandTotalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  grandTotalLabel: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: NAVY },
  grandTotalValue: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: PINK },

  // Conditions page
  condBox: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 4,
    padding: 14,
    marginTop: 12,
  },
  condItem: { flexDirection: 'row', marginBottom: 8 },
  condBullet: { width: 14, fontSize: 8, color: NAVY },
  condText: { flex: 1, fontSize: 8.5, color: DARK, lineHeight: 1.5 },
  condBold: { fontFamily: 'Helvetica-Bold' },

  // Signatures
  sigSection: { flexDirection: 'row', gap: 40, marginTop: 48 },
  sigCol: { flex: 1 },
  sigLine: { borderTopWidth: 1, borderTopColor: DARK, marginBottom: 6 },
  sigName: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: DARK },
  sigRole: { fontSize: 8, color: GRAY, marginTop: 2 },

  // Page footer
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 8,
  },
  footerText: { fontSize: 8, color: GRAY },
})

// ─── Helpers ───────────────────────────────────────────────────────────────
function fmt(value) {
  return `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('es-CR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function validityDate(isoString) {
  const d = new Date(isoString)
  d.setDate(d.getDate() + 30)
  return d.toLocaleDateString('es-CR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// ─── Componente principal ──────────────────────────────────────────────────
export default function CotizacionPDF({ cotizacion }) {
  const { quote_number, contact, seller, items = [], created_at,
    subtotal, discount_percent, discount_amount, tax_rate, tax_amount, total, notes } = cotizacion

  const FooterBar = ({ page, total: totalPages }) => (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>Bemantis © {new Date().getFullYear()} • Inteligencia Artificial y Automatización</Text>
      <Text style={s.footerText} render={({ pageNumber, totalPages: tp }) => `Página ${pageNumber} de ${tp}`} />
    </View>
  )

  return (
    <Document title={`Cotización ${quote_number}`} author="Bemantis">

      {/* ── Página 1: Información y servicios ── */}
      <Page size="LETTER" style={s.page}>

        {/* Encabezado */}
        <View style={s.header}>
          <Image src={logoPng} style={s.logo} />
          <View style={s.titleBlock}>
            <Text style={s.titleText}>COTIZACIÓN</Text>
            <Text style={s.quoteNumber}>Nº {quote_number}</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* Partes */}
        <View style={s.parties}>
          <View style={s.partyCol}>
            <Text style={s.partyLabel}>Preparado para</Text>
            <Text style={s.partyName}>{contact?.name ?? '—'}</Text>
            {contact?.company && <Text style={s.partyLine}>{contact.company}</Text>}
            {contact?.email && <Text style={s.partyLine}>{contact.email}</Text>}
          </View>
          <View style={s.partyCol}>
            <Text style={s.partyLabel}>Detalles del emisor</Text>
            <Text style={s.partyName}>{seller?.nombre ?? '—'}</Text>
            <Text style={s.partyLine}>Bemantis</Text>
            {seller?.correo && <Text style={s.partyLine}>{seller.correo}</Text>}
            <Text style={s.partyLine}>Fecha: {formatDate(created_at)}</Text>
            <Text style={s.partyLine}>Validez: 30 días naturales</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* Tabla de servicios */}
        <Text style={s.sectionTitle}>Solución Digital Propuesta</Text>

        <View style={s.tableHeader}>
          <Text style={s.tableHeaderLeft}>Descripción del Servicio</Text>
          <Text style={s.tableHeaderRight}>Inversión</Text>
        </View>

        {items.map((item, idx) => (
          <View key={item.id} style={[s.tableRow, idx % 2 === 1 && s.tableRowAlt]}>
            <View style={s.rowLeft}>
              <Text style={s.itemName}>{item.service?.name ?? '—'}</Text>
              {item.notes
                ? <Text style={s.itemDesc}>{item.notes}</Text>
                : item.service?.category
                  ? <Text style={s.itemDesc}>{item.service.category}</Text>
                  : null}
            </View>
            <View style={s.rowRight}>
              <Text style={s.itemPrice}>{fmt(item.custom_price)}</Text>
            </View>
          </View>
        ))}

        {/* Totales */}
        <View style={s.totalsSection}>
          {notes ? (
            <View style={s.noteBox}>
              <Text style={s.noteText}>{notes}</Text>
            </View>
          ) : <View style={{ flex: 1 }} />}

          <View style={s.totalsBox}>
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Subtotal</Text>
              <Text style={s.totalValue}>{fmt(subtotal)}</Text>
            </View>
            {discount_percent > 0 && (
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Descuento ({discount_percent}%)</Text>
                <Text style={s.totalValue}>-{fmt(discount_amount)}</Text>
              </View>
            )}
            {tax_rate > 0 && (
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Impuesto ({tax_rate}%)</Text>
                <Text style={s.totalValue}>{fmt(tax_amount)}</Text>
              </View>
            )}
            <View style={s.totalDivider} />
            <View style={s.grandTotalRow}>
              <Text style={s.grandTotalLabel}>Total</Text>
              <Text style={s.grandTotalValue}>{fmt(total)}</Text>
            </View>
          </View>
        </View>

        <FooterBar />
      </Page>

      {/* ── Página 2: Condiciones y firmas ── */}
      <Page size="LETTER" style={s.page}>

        <Text style={s.sectionTitle}>Condiciones Comerciales</Text>

        <View style={s.condBox}>
          <CondItem bold="Forma de Pago:" text=" 50% de anticipo para el inicio del proyecto y 50% contra entrega a entera satisfacción." />
          <CondItem bold="Facturación Recurrente:" text=" Los servicios mensuales se facturan por adelantado durante los primeros 5 días de cada mes de cobertura." />
          <CondItem bold="Medios de Pago:" text=" Transferencia bancaria, pasarela de pago con tarjeta de crédito/débito o billetera cripto verificada." />
          <CondItem bold="Tiempos de Entrega:" text=" Los plazos estimados inician a partir de la recepción del contenido e insumos iniciales del cliente." />
          <CondItem bold="Validez de la Cotización:" text={` Esta propuesta tiene una validez de 30 días naturales a partir del ${formatDate(created_at)}.`} />
        </View>

        {/* Firmas */}
        <View style={s.sigSection}>
          <View style={s.sigCol}>
            <View style={s.sigLine} />
            <Text style={s.sigName}>{seller?.nombre ?? 'Consultor Bemantis'}</Text>
            <Text style={s.sigRole}>Consultor de Tecnología • Bemantis</Text>
          </View>
          <View style={s.sigCol}>
            <View style={s.sigLine} />
            <Text style={s.sigName}>{contact?.name ?? 'Representante Cliente'}</Text>
            <Text style={s.sigRole}>Representante Cliente</Text>
          </View>
        </View>

        <FooterBar />
      </Page>
    </Document>
  )
}

function CondItem({ bold, text }) {
  return (
    <View style={s.condItem}>
      <Text style={s.condBullet}>•</Text>
      <Text style={s.condText}>
        <Text style={s.condBold}>{bold}</Text>
        {text}
      </Text>
    </View>
  )
}
