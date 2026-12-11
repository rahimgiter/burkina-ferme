import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service';
import { IMPORT_TEMPLATES, ImportType } from './import-export.constants';

export interface ParsedRow {
  row: number;
  data: Record<string, string>;
  errors: string[];
}

@Injectable()
export class ImportExportService {
  constructor(private prisma: PrismaService) {}

  /**
   * Genere un modele Excel avec en-tetes + ligne d'exemple + feuille instructions.
   */
  generateTemplate(type: ImportType): Buffer {
    const template = IMPORT_TEMPLATES[type];
    if (!template) throw new BadRequestException('Type inconnu');

    const wb = XLSX.utils.book_new();

    // Feuille 1 : donnees avec exemple
    const headers = template.columns.map((c) => c.label);
    const example = template.columns.map((c) => c.example);
    const ws = XLSX.utils.aoa_to_sheet([headers, example]);
    ws['!cols'] = template.columns.map(() => ({ wch: 25 }));
    XLSX.utils.book_append_sheet(wb, ws, 'Donnees');

    // Feuille 2 : instructions
    const instructions = [
      ['Instructions pour l\'import'],
      [''],
      ['Type', template.label],
      ['Description', template.description],
      [''],
      ['Colonnes'],
      ['Nom', 'Obligatoire', 'Exemple', 'Aide'],
      ...template.columns.map((c) => [
        c.label,
        c.required ? 'OUI' : 'Non',
        c.example,
        c.hint || '',
      ]),
      [''],
      ['Regles'],
      ['- Ne pas modifier les en-tetes de la feuille "Donnees"'],
      ['- Les dates doivent etre au format jj/mm/aaaa'],
      ['- Les montants en FCFA sans separateur (ex: 15000)'],
      ['- Les lignes en erreur seront signalees avant import'],
      ['- Aucune donnee n\'est ecrite avant confirmation'],
    ];
    const wsInstr = XLSX.utils.aoa_to_sheet(instructions);
    wsInstr['!cols'] = [{ wch: 20 }, { wch: 12 }, { wch: 20 }, { wch: 50 }];
    XLSX.utils.book_append_sheet(wb, wsInstr, 'Instructions');

    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }

  /**
   * Parse le fichier Excel/CSV et valide les lignes (sans ecrire en base).
   */
  async validateImport(
    type: ImportType,
    fileBuffer: Buffer,
    exploitationId: string,
  ): Promise<{ valid: ParsedRow[]; errors: ParsedRow[]; summary: string }> {
    const template = IMPORT_TEMPLATES[type];
    if (!template) throw new BadRequestException('Type inconnu');

    const exp = await this.prisma.exploitation.findFirst({
      where: { id: exploitationId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    // Parser le fichier
    const wb = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = wb.SheetNames.includes('Donnees') ? 'Donnees' : wb.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[sheetName], {
      defval: '',
    });

    if (rows.length === 0) throw new BadRequestException('Fichier vide');

    if (rows.length > 5000) {
      throw new BadRequestException(
        `Trop de lignes (${rows.length}). Limite : 5000 par fichier.`,
      );
    }

    const valid: ParsedRow[] = [];
    const errors: ParsedRow[] = [];

    for (let i = 0; i < rows.length; i++) {
      const raw = rows[i];
      const row: Record<string, string> = {};
      const rowErrors: string[] = [];

      // Verifier que les colonnes attendues existent
      for (const col of template.columns) {
        const value = raw[col.label];
        const strValue = value !== undefined && value !== null ? String(value).trim() : '';

        if (col.required && strValue === '') {
          rowErrors.push(`Colonne "${col.label}" obligatoire`);
        }

        row[keyOf(col)] = strValue;
      }

      // Validations specifiques par type
      if (rowErrors.length === 0) {
        const typeErrors = await this.validateRow(type, row, exploitationId);
        rowErrors.push(...typeErrors);
      }

      if (rowErrors.length > 0) {
        errors.push({ row: i + 2, data: row, errors: rowErrors });
      } else {
        valid.push({ row: i + 2, data: row, errors: [] });
      }
    }

    const summary = `${valid.length} ligne(s) valide(s) Â· ${errors.length} ligne(s) en erreur`;
    return { valid, errors, summary };
  }

  private async validateRow(
    type: ImportType,
    row: Record<string, string>,
    exploitationId: string,
  ): Promise<string[]> {
    const errors: string[] = [];

    if (type === 'items') {
      const existing = await this.prisma.item.findFirst({
        where: { exploitationId, reference: row.reference },
      });
      if (existing) errors.push(`Reference "${row.reference}" deja existante`);
      if (!['kg', 'g', 'L', 'mL', 'sac', 'unite', 'boite', 'flacon', 'dose', 'sachet'].includes(row.unit)) {
        errors.push(`Unite "${row.unit}" invalide`);
      }
      if (row.minStock && isNaN(parseFloat(row.minStock))) errors.push('Seuil minimum invalide');
      if (row.referencePrice && isNaN(parseFloat(row.referencePrice))) errors.push('Prix invalide');
    }

    if (type === 'employees') {
      if (!['responsable', 'veterinaire', 'technicien', 'magasinier', 'caissier', 'ouvrier', 'gardien', 'autre'].includes(row.position)) {
        errors.push(`Fonction "${row.position}" invalide`);
      }
      if (row.hireDate && !this.isValidDate(row.hireDate)) {
        errors.push('Date embauche invalide (jj/mm/aaaa)');
      }
    }

    if (type === 'lots') {
      const existing = await this.prisma.lot.findFirst({
        where: { exploitationId, code: row.code },
      });
      if (existing) errors.push(`Code "${row.code}" deja existant`);
      if (!['poule_pondeuse', 'poulet_chair', 'pintade', 'canard', 'dinde', 'porc', 'mouton', 'chevre', 'bovin', 'lapin', 'poisson'].includes(row.species)) {
        errors.push(`Espece "${row.species}" invalide`);
      }
      if (!['ponte', 'chair', 'reproduction', 'mixte', 'lait', 'autre'].includes(row.productionType)) {
        errors.push(`Type production "${row.productionType}" invalide`);
      }
      if (row.initialCount && isNaN(parseInt(row.initialCount))) errors.push('Effectif initial invalide');
      if (row.arrivalDate && !this.isValidDate(row.arrivalDate)) errors.push('Date arrivee invalide');
    }

    if (type === 'expenses') {
      if (!this.isValidDate(row.date)) errors.push('Date invalide (jj/mm/aaaa)');
      if (!['aliment', 'intrant', 'salaire', 'sante', 'transport', 'eau_electricite', 'entretien', 'materiel', 'divers'].includes(row.category)) {
        errors.push(`Categorie "${row.category}" invalide`);
      }
      if (isNaN(parseFloat(row.amount))) errors.push('Montant invalide');
    }

    if (type === 'revenues') {
      if (!this.isValidDate(row.date)) errors.push('Date invalide (jj/mm/aaaa)');
      if (!['vente_directe', 'prestation', 'subvention', 'autre'].includes(row.category)) {
        errors.push(`Categorie "${row.category}" invalide`);
      }
      if (isNaN(parseFloat(row.amount))) errors.push('Montant invalide');
    }

    return errors;
  }

  private isValidDate(s: string): boolean {
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return false;
    const [, day, month, year] = m;
    const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return d.getDate() === parseInt(day) && d.getMonth() === parseInt(month) - 1;
  }

  private parseDate(s: string): Date {
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return new Date();
    const [, day, month, year] = m;
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }

  /**
   * Execute l'import reel (ecriture en base) apres validation.
   */
  async executeImport(
    type: ImportType,
    fileBuffer: Buffer,
    exploitationId: string,
    userId: string,
  ): Promise<{ imported: number; errors: ParsedRow[] }> {
    const validation = await this.validateImport(type, fileBuffer, exploitationId);
    if (validation.valid.length === 0) {
      throw new BadRequestException('Aucune ligne valide a importer');
    }

    let imported = 0;

    await this.prisma.$transaction(async (tx) => {
      for (const { data } of validation.valid) {
        try {
          if (type === 'items') {
            await tx.item.create({
              data: {
                exploitationId,
                reference: data.reference,
                name: data.name,
                category: data.category,
                unit: data.unit,
                minStock: parseFloat(data.minStock) || 0,
                referencePrice: parseFloat(data.referencePrice) || null,
                description: data.description || null,
              },
            });
          } else if (type === 'clients') {
            await tx.client.create({
              data: {
                exploitationId,
                name: data.name,
                phone: data.phone || null,
                email: data.email || null,
                address: data.address || null,
                notes: data.notes || null,
              },
            });
          } else if (type === 'suppliers') {
            await tx.supplier.create({
              data: {
                exploitationId,
                name: data.name,
                phone: data.phone || null,
                email: data.email || null,
                address: data.address || null,
                category: data.category || null,
                notes: data.notes || null,
              },
            });
          } else if (type === 'employees') {
            await tx.employee.create({
              data: {
                exploitationId,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone || null,
                email: data.email || null,
                position: data.position,
                hireDate: data.hireDate ? this.parseDate(data.hireDate) : null,
                notes: data.notes || null,
                status: 'active',
              },
            });
          } else if (type === 'lots') {
            const initialCount = parseInt(data.initialCount) || 0;
            const currentCount = parseInt(data.currentCount) || initialCount;
            const arrivalDate = data.arrivalDate ? this.parseDate(data.arrivalDate) : new Date();
            const lot = await tx.lot.create({
              data: {
                exploitationId,
                code: data.code,
                name: data.name,
                species: data.species,
                productionType: data.productionType,
                breed: data.breed || null,
                arrivalDate,
                initialCount,
                currentCount,
                notes: data.notes || null,
              },
            });
            await tx.animalMovement.create({
              data: {
                lotId: lot.id,
                type: 'entry',
                quantity: initialCount,
                date: arrivalDate,
                reason: 'Import initial',
              },
            });
            if (initialCount > currentCount) {
              await tx.animalMovement.create({
                data: {
                  lotId: lot.id,
                  type: 'death',
                  quantity: -(initialCount - currentCount),
                  date: new Date(),
                  reason: 'Mortalite cumulee (import)',
                },
              });
            }
          } else if (type === 'expenses') {
            await tx.expense.create({
              data: {
                exploitationId,
                date: this.parseDate(data.date),
                category: data.category,
                amount: parseInt(data.amount) || 0,
                description: data.description,
                reference: data.reference || null,
                createdById: userId,
              },
            });
          } else if (type === 'revenues') {
            await tx.revenue.create({
              data: {
                exploitationId,
                date: this.parseDate(data.date),
                category: data.category,
                amount: parseInt(data.amount) || 0,
                description: data.description,
                reference: data.reference || null,
                createdById: userId,
              },
            });
          }
          imported++;
        } catch (e) {
          validation.errors.push({
            row: 0,
            data,
            errors: [`Erreur d'ecriture : ${e instanceof Error ? e.message : 'inconnue'}`],
          });
        }
      }
    });

    return { imported, errors: validation.errors };
  }

  /**
   * Export complet (JSON pour portabilite).
   */
  async exportFull(tenantId: string): Promise<Record<string, any[]>> {
    const exploitations = await this.prisma.exploitation.findMany({
      where: { tenantId },
      select: { id: true },
    });
    const explIds = exploitations.map((e) => e.id);

    const [items, clients, suppliers, employees, lots, sales, expenses, revenues] =
      await Promise.all([
        this.prisma.item.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.client.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.supplier.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.employee.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.lot.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.sale.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.expense.findMany({ where: { exploitationId: { in: explIds } } }),
        this.prisma.revenue.findMany({ where: { exploitationId: { in: explIds } } }),
      ]);

    return { items, clients, suppliers, employees, lots, sales, expenses, revenues };
  }
}

function keyOf(col: { key: string }): string {
  return col.key;
}