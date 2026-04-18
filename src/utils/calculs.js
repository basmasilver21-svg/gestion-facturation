/**
 * Méthodes de calcul disponibles pour les factures
 */

// Méthode 1 : Simple HT + TVA 20%
export const calcSimpleTVA = (lignes) => {
  const totalHT = lignes.reduce((sum, l) => sum + l.quantite * l.prix_unitaire, 0)
  const tva = totalHT * 0.20
  return { totalHT, tva, totalTTC: totalHT + tva, remise: 0 }
}

// Méthode 2 : Remise par ligne de produit
export const calcRemiseLigne = (lignes) => {
  const totalHT = lignes.reduce((sum, l) => {
    const ht = l.quantite * l.prix_unitaire
    const remise = ht * ((l.remise || 0) / 100)
    return sum + ht - remise
  }, 0)
  const tva = totalHT * 0.20
  return { totalHT, tva, totalTTC: totalHT + tva, remise: 0 }
}

// Méthode 3 : Remise globale sur le total HT
export const calcRemiseGlobale = (lignes, remiseGlobale = 0) => {
  const htBrut = lignes.reduce((sum, l) => sum + l.quantite * l.prix_unitaire, 0)
  const remise = htBrut * (remiseGlobale / 100)
  const totalHT = htBrut - remise
  const tva = totalHT * 0.20
  return { totalHT, tva, totalTTC: totalHT + tva, remise }
}

// Méthode 4 : TVA variable par catégorie
const TVA_PAR_CATEGORIE = { 1: 0.20, 2: 0.10, 3: 0 } // Informatique, Services, Formation

export const calcTVAVariable = (lignes) => {
  let totalHT = 0
  let totalTVA = 0
  lignes.forEach((l) => {
    const ht = l.quantite * l.prix_unitaire
    const taux = TVA_PAR_CATEGORIE[l.categorie_id] ?? 0.20
    totalHT += ht
    totalTVA += ht * taux
  })
  return { totalHT, tva: totalTVA, totalTTC: totalHT + totalTVA, remise: 0 }
}

export const METHODES = [
  { value: 'simple_tva', label: 'Simple HT + TVA (20%)', fn: calcSimpleTVA },
  { value: 'remise_ligne', label: 'Remise par ligne de produit', fn: calcRemiseLigne },
  { value: 'remise_globale', label: 'Remise globale sur total HT', fn: calcRemiseGlobale },
  { value: 'tva_variable', label: 'TVA variable par catégorie', fn: calcTVAVariable }
]

export const calculerTotaux = (lignes, methode, remiseGlobale = 0) => {
  switch (methode) {
    case 'remise_ligne': return calcRemiseLigne(lignes)
    case 'remise_globale': return calcRemiseGlobale(lignes, remiseGlobale)
    case 'tva_variable': return calcTVAVariable(lignes)
    default: return calcSimpleTVA(lignes)
  }
}
