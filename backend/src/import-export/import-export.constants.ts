export const IMPORT_TYPES = [
  'items',
  'clients',
  'suppliers',
  'employees',
  'lots',
  'expenses',
  'revenues',
] as const;

export type ImportType = (typeof IMPORT_TYPES)[number];

export interface ImportTemplate {
  type: ImportType;
  label: string;
  description: string;
  columns: { key: string; label: string; required: boolean; hint?: string; example: string }[];
}

export const IMPORT_TEMPLATES: Record<ImportType, ImportTemplate> = {
  items: {
    type: 'items',
    label: 'Articles de stock',
    description: 'Catalogue des articles (aliments, vaccins, emballages...)',
    columns: [
      { key: 'reference', label: 'Reference', required: true, hint: 'Doit etre unique', example: 'ALIM-MAIS' },
      { key: 'name', label: 'Nom', required: true, example: 'Mais concasse' },
      { key: 'category', label: 'Categorie', required: true, hint: 'aliment, semence, vaccin, medicament, materiel, emballage, autre', example: 'aliment' },
      { key: 'unit', label: 'Unite', required: true, hint: 'kg, sac, L, unite, flacon, dose', example: 'sac' },
      { key: 'minStock', label: 'Seuil minimum', required: false, example: '10' },
      { key: 'referencePrice', label: 'Prix de reference', required: false, example: '8500' },
      { key: 'description', label: 'Description', required: false, example: 'Sac de 50 kg' },
    ],
  },
  clients: {
    type: 'clients',
    label: 'Clients',
    description: 'Repertoire des clients',
    columns: [
      { key: 'name', label: 'Nom', required: true, example: 'Restaurant Le Baobab' },
      { key: 'phone', label: 'Telephone', required: false, example: '+22670111222' },
      { key: 'email', label: 'Email', required: false, example: 'contact@baobab.bf' },
      { key: 'address', label: 'Adresse', required: false, example: 'Ouagadougou' },
      { key: 'notes', label: 'Notes', required: false, example: 'Client professionnel' },
    ],
  },
  suppliers: {
    type: 'suppliers',
    label: 'Fournisseurs',
    description: 'Repertoire des fournisseurs',
    columns: [
      { key: 'name', label: 'Nom', required: true, example: 'Provendes du Faso' },
      { key: 'phone', label: 'Telephone', required: false, example: '+22670123456' },
      { key: 'email', label: 'Email', required: false, example: 'contact@provendes.bf' },
      { key: 'address', label: 'Adresse', required: false, example: 'Zone industrielle' },
      { key: 'category', label: 'Categorie', required: false, example: 'Aliments' },
      { key: 'notes', label: 'Notes', required: false, example: 'Fournisseur principal' },
    ],
  },
  employees: {
    type: 'employees',
    label: 'Employes',
    description: 'Fiches du personnel',
    columns: [
      { key: 'firstName', label: 'Prenom', required: true, example: 'Boukary' },
      { key: 'lastName', label: 'Nom', required: true, example: 'Sawadogo' },
      { key: 'phone', label: 'Telephone', required: false, example: '+22670111223' },
      { key: 'email', label: 'Email', required: false, example: 'boukary@example.bf' },
      { key: 'position', label: 'Fonction', required: true, hint: 'responsable, technicien, ouvrier...', example: 'ouvrier' },
      { key: 'hireDate', label: 'Date embauche', required: false, hint: 'Format jj/mm/aaaa', example: '15/01/2026' },
      { key: 'notes', label: 'Notes', required: false, example: '' },
    ],
  },
  lots: {
    type: 'lots',
    label: 'Lots d\'animaux',
    description: 'Lots existants (pondeuses, poulets, moutons...)',
    columns: [
      { key: 'code', label: 'Code', required: true, hint: 'Doit etre unique', example: 'LOT-2026-001' },
      { key: 'name', label: 'Nom', required: true, example: 'Bande A - Pondeuses' },
      { key: 'species', label: 'Espece', required: true, hint: 'poule_pondeuse, poulet_chair, mouton...', example: 'poule_pondeuse' },
      { key: 'productionType', label: 'Production', required: true, hint: 'ponte, chair, reproduction, mixte', example: 'ponte' },
      { key: 'breed', label: 'Race', required: false, example: 'Isa Brown' },
      { key: 'arrivalDate', label: 'Date arrivee', required: false, hint: 'jj/mm/aaaa', example: '01/10/2026' },
      { key: 'initialCount', label: 'Effectif initial', required: true, example: '500' },
      { key: 'currentCount', label: 'Effectif actuel', required: false, example: '492' },
      { key: 'notes', label: 'Notes', required: false, example: '' },
    ],
  },
  expenses: {
    type: 'expenses',
    label: 'Depenses',
    description: 'Historique des depenses',
    columns: [
      { key: 'date', label: 'Date', required: true, hint: 'jj/mm/aaaa', example: '01/12/2026' },
      { key: 'category', label: 'Categorie', required: true, hint: 'aliment, salaire, sante, transport...', example: 'aliment' },
      { key: 'amount', label: 'Montant (FCFA)', required: true, example: '175000' },
      { key: 'description', label: 'Description', required: true, example: 'Achat 20 sacs mais' },
      { key: 'reference', label: 'Reference', required: false, example: 'FA-001' },
    ],
  },
  revenues: {
    type: 'revenues',
    label: 'Recettes',
    description: 'Recettes hors ventes (subventions, prestations...)',
    columns: [
      { key: 'date', label: 'Date', required: true, hint: 'jj/mm/aaaa', example: '01/12/2026' },
      { key: 'category', label: 'Categorie', required: true, hint: 'vente_directe, prestation, subvention, autre', example: 'vente_directe' },
      { key: 'amount', label: 'Montant (FCFA)', required: true, example: '35000' },
      { key: 'description', label: 'Description', required: true, example: 'Vente directe oeufs marche' },
      { key: 'reference', label: 'Reference', required: false, example: 'VD-01' },
    ],
  },
};