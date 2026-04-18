import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export const generateInvoicePDF = (facture, client, userProfile) => {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()

  // ─── EN-TÊTE AVEC LOGO ──────────────────────────────────────────────────────
  doc.setFillColor(25, 118, 210)
  doc.rect(0, 0, pageWidth, 40, 'F')

  // Logo (cercle avec initiales si pas d'image)
  doc.setFillColor(255, 255, 255)
  doc.circle(20, 20, 8, 'F')
  doc.setTextColor(25, 118, 210)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  const initiales = (userProfile?.nom || 'E')[0].toUpperCase()
  doc.text(initiales, 20, 22, { align: 'center' })

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('FACTURE', 35, 20)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`N° ${facture.numero}`, 35, 30)
  doc.text(`Date: ${new Date(facture.createdAt).toLocaleDateString('fr-FR')}`, 35, 36)

  // Infos émetteur (droite)
  doc.setFontSize(9)
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.text(userProfile?.nom || 'Votre Entreprise', pageWidth - 14, 13, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.text(userProfile?.email || '', pageWidth - 14, 20, { align: 'right' })
  doc.text(userProfile?.tel || '', pageWidth - 14, 27, { align: 'right' })
  doc.text(userProfile?.adresse || '', pageWidth - 14, 34, { align: 'right' })

  // ─── INFOS CLIENT ───────────────────────────────────────────────────────────
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Facturé à :', 14, 55)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(client?.nom || '', 14, 62)
  doc.text(client?.email || '', 14, 68)
  doc.text(client?.tel || '', 14, 74)
  doc.text(client?.adresse || '', 14, 80)

  // Statut
  const statutColors = {
    validee: [76, 175, 80],
    en_attente: [255, 152, 0],
    rejetee: [244, 67, 54]
  }
  const [r, g, b] = statutColors[facture.statut] || [158, 158, 158]
  doc.setFillColor(r, g, b)
  doc.roundedRect(pageWidth - 60, 50, 46, 12, 3, 3, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  const statutLabel = { validee: 'VALIDÉE', en_attente: 'EN ATTENTE', rejetee: 'REJETÉE' }
  doc.text(statutLabel[facture.statut] || facture.statut.toUpperCase(), pageWidth - 37, 58, { align: 'center' })

  // ─── TABLEAU DES ARTICLES ───────────────────────────────────────────────────
  doc.setTextColor(0, 0, 0)

  const columns = ['Désignation', 'Qté', 'Prix Unit. (DH)', 'Remise (%)', 'Total HT (DH)']
  const rows = facture.articles.map((a) => {
    const ht = a.quantite * a.prix_unitaire
    const remise = ht * ((a.remise || 0) / 100)
    return [
      a.designation,
      a.quantite,
      a.prix_unitaire.toFixed(2),
      `${a.remise || 0}%`,
      (ht - remise).toFixed(2)
    ]
  })

  autoTable(doc, {
    startY: 90,
    head: [columns],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: [25, 118, 210], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [240, 247, 255] },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: { 0: { cellWidth: 70 } }
  })

  // ─── TOTAUX ─────────────────────────────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 10
  const totaux = facture.totaux

  const totauxData = [
    ['Total HT', `${totaux.totalHT?.toFixed(2)} DH`],
    ['Remise', `- ${totaux.remise?.toFixed(2)} DH`],
    ['TVA', `${totaux.tva?.toFixed(2)} DH`],
    ['TOTAL TTC', `${totaux.totalTTC?.toFixed(2)} DH`]
  ]

  autoTable(doc, {
    startY: finalY,
    body: totauxData,
    theme: 'plain',
    styles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 120, fontStyle: 'bold', halign: 'right' },
      1: { cellWidth: 50, halign: 'right' }
    },
    didParseCell: (data) => {
      if (data.row.index === 3) {
        data.cell.styles.fontStyle = 'bold'
        data.cell.styles.fontSize = 12
        data.cell.styles.fillColor = [25, 118, 210]
        data.cell.styles.textColor = [255, 255, 255]
      }
    }
  })

  // ─── SIGNATURE ──────────────────────────────────────────────────────────────
  const sigY = doc.lastAutoTable.finalY + 20
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  // Infos paiement (gauche)
  if (facture.date_depot || facture.type_virement) {
    doc.setFont('helvetica', 'bold')
    doc.text('Informations de paiement :', 14, sigY)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    let py = sigY + 7
    if (facture.date_depot) {
      doc.text(`Date de dépôt : ${new Date(facture.date_depot).toLocaleDateString('fr-FR')}`, 14, py)
      py += 6
    }
    if (facture.date_encaissement) {
      doc.text(`Date d'encaissement : ${new Date(facture.date_encaissement).toLocaleDateString('fr-FR')}`, 14, py)
      py += 6
    }
    if (facture.type_virement) {
      const virLabel = {
        virement_bancaire: 'Virement bancaire',
        cheque: 'Chèque',
        especes: 'Espèces',
        carte_bancaire: 'Carte bancaire',
        prelevement: 'Prélèvement automatique'
      }
      doc.text(`Mode de paiement : ${virLabel[facture.type_virement] || facture.type_virement}`, 14, py)
    }
  }

  // Signature (droite)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Signature & Cachet :', pageWidth - 80, sigY)
  doc.rect(pageWidth - 80, sigY + 5, 66, 25)

  // ─── PIED DE PAGE ───────────────────────────────────────────────────────────
  const pageHeight = doc.internal.pageSize.getHeight()
  doc.setFillColor(25, 118, 210)
  doc.rect(0, pageHeight - 15, pageWidth, 15, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.text('Merci pour votre confiance', pageWidth / 2, pageHeight - 6, { align: 'center' })

  doc.save(`Facture_${facture.numero}.pdf`)
}
