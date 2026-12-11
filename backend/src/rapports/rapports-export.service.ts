import { Injectable, Logger } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';
import { RapportsService } from './rapports.service';

@Injectable()
export class RapportsExportService {
  private readonly logger = new Logger(RapportsExportService.name);

  constructor(private rapports: RapportsService) {}

  private formatXOF(n: number): string {
    return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n || 0) + ' FCFA';
  }

  private formatNum(n: number): string {
    return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(n || 0);
  }

  /**
   * Export PDF global (multi-pages).
   */
  async exportPdf(tenantId: string, from?: string, to?: string): Promise<Buffer> {
    this.logger.log(`Export PDF demande - tenant=${tenantId} from=${from} to=${to}`);

    // Recuperer les donnees avec gestion d'erreur
    const [overview, ventes, production, finances, elevage, stocks] = await Promise.all([
      this.rapports.overview(tenantId, from, to).catch((e) => {
        this.logger.error('Erreur overview:', e);
        return null;
      }),
      this.rapports.ventes(tenantId, from, to).catch((e) => {
        this.logger.error('Erreur ventes:', e);
        return null;
      }),
      this.rapports.production(tenantId, from, to).catch((e) => {
        this.logger.error('Erreur production:', e);
        return null;
      }),
      this.rapports.finances(tenantId, from, to).catch((e) => {
        this.logger.error('Erreur finances:', e);
        return null;
      }),
      this.rapports.elevage(tenantId, from, to).catch((e) => {
        this.logger.error('Erreur elevage:', e);
        return null;
      }),
      this.rapports.stocks(tenantId, from, to).catch((e) => {
        this.logger.error('Erreur stocks:', e);
        return null;
      }),
    ]);

    if (!overview) {
      throw new Error('Impossible de generer le rapport : donnees overview manquantes');
    }

    return new Promise<Buffer>((resolve, reject) => {
      try {
        // IMPORTANT : bufferPages: true pour utiliser bufferedPageRange()
        const doc = new PDFDocument({
          size: 'A4',
          margin: 40,
          bufferPages: true,
          info: {
            Title: 'Rapport d\'activite',
            Author: 'Burkina Ferme',
            Subject: 'Rapport',
            Creator: 'Burkina Ferme',
          },
        });

        const chunks: Buffer[] = [];
        doc.on('data', (c: Buffer) => chunks.push(c));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', (err) => {
          this.logger.error('Erreur PDF stream:', err);
          reject(err);
        });

        const EMERALD = '#047857';
        const DARK = '#1c1917';
        const GRAY = '#78716c';
        const LIGHT_GRAY = '#f5f5f4';
        const ROSE = '#b91c1c';
        const AMBER = '#b45309';

        const PAGE_WIDTH = 595.28;
        const PAGE_HEIGHT = 841.89;
        const MARGIN = 40;
        const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN;

        // ============================================================
        // PAGE 1 : COUVERTURE
        // ============================================================
        doc.rect(0, 0, PAGE_WIDTH, 220).fill(EMERALD);

        doc.fillColor('white').font('Helvetica-Bold').fontSize(32)
          .text('RAPPORT', MARGIN, 60, { width: CONTENT_WIDTH });
        doc.fontSize(20).text('D\'ACTIVITE', MARGIN, 100, { width: CONTENT_WIDTH });

        doc.font('Helvetica').fontSize(12)
          .text('Burkina Ferme', MARGIN, 150);
        doc.fontSize(10)
          .text(`Periode : ${overview.period.label}`, MARGIN, 170);
        doc.text(`Comparee a : ${overview.period.previousLabel}`, MARGIN, 186);
        doc.text(`Genere le ${new Date().toLocaleDateString('fr-FR')} a ${new Date().toLocaleTimeString('fr-FR')}`, MARGIN, 202);

        // KPIs
        let y = 250;
        doc.fillColor(DARK).font('Helvetica-Bold').fontSize(18)
          .text('Indicateurs cles', MARGIN, y);
        y += 30;

        const kpis = [
          { label: 'Recettes', value: this.formatXOF(overview.kpis.revenue.value), variation: overview.kpis.revenue.variation },
          { label: 'Depenses', value: this.formatXOF(overview.kpis.expenses.value), variation: overview.kpis.expenses.variation },
          { label: 'Marge', value: this.formatXOF(overview.kpis.margin.value), variation: overview.kpis.margin.variation },
          { label: 'Oeufs collectes', value: this.formatNum(overview.kpis.eggsCollected.value), variation: overview.kpis.eggsCollected.variation },
        ];

        for (const kpi of kpis) {
          doc.rect(MARGIN, y, CONTENT_WIDTH, 45).fill(LIGHT_GRAY);

          doc.fillColor(GRAY).font('Helvetica').fontSize(10)
            .text(kpi.label, MARGIN + 15, y + 10, { width: 200 });

          doc.fillColor(DARK).font('Helvetica-Bold').fontSize(14)
            .text(kpi.value, MARGIN + 15, y + 24, { width: 300 });

          const varText = kpi.variation > 0 ? `+${kpi.variation}%` : `${kpi.variation}%`;
          const varColor = kpi.variation > 0 ? EMERALD : kpi.variation < 0 ? ROSE : GRAY;
          doc.fillColor(varColor).font('Helvetica-Bold').fontSize(11)
            .text(varText, PAGE_WIDTH - MARGIN - 105, y + 16, { width: 90, align: 'right' });

          y += 55;
        }

        // ============================================================
        // PAGE 2 : VENTES
        // ============================================================
        doc.addPage();
        y = MARGIN;
        doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(20)
          .text('Ventes', MARGIN, y);
        y += 35;

        if (ventes) {
          doc.fillColor(DARK).font('Helvetica').fontSize(11);
          doc.text(`Total facture : ${this.formatXOF(ventes.summary.total)}`, MARGIN, y); y += 18;
          doc.text(`Encaisse : ${this.formatXOF(ventes.summary.paid)}`, MARGIN, y); y += 18;
          doc.text(`Impaye : ${this.formatXOF(ventes.summary.unpaid)}`, MARGIN, y); y += 18;
          doc.text(`Nombre de ventes : ${ventes.summary.count}`, MARGIN, y); y += 18;
          doc.text(`Panier moyen : ${this.formatXOF(ventes.summary.avgTicket)}`, MARGIN, y); y += 30;

          if (ventes.topClients && ventes.topClients.length > 0) {
            doc.fillColor(DARK).font('Helvetica-Bold').fontSize(14)
              .text('Top clients', MARGIN, y); y += 20;
            for (const c of ventes.topClients) {
              doc.fillColor(DARK).font('Helvetica').fontSize(10);
              doc.text(c.name, MARGIN + 10, y, { width: 300 });
              doc.text(`${this.formatXOF(c.total)} (${c.count} ventes)`, PAGE_WIDTH - MARGIN - 190, y, {
                width: 190,
                align: 'right',
              });
              y += 16;
              if (y > PAGE_HEIGHT - 60) { doc.addPage(); y = MARGIN; }
            }
          }
        } else {
          doc.fillColor(GRAY).font('Helvetica').fontSize(11)
            .text('Donnees indisponibles', MARGIN, y);
        }

        // ============================================================
        // PAGE 3 : PRODUCTION
        // ============================================================
        doc.addPage();
        y = MARGIN;
        doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(20)
          .text('Production (ponte)', MARGIN, y);
        y += 35;

        if (production) {
          doc.fillColor(DARK).font('Helvetica').fontSize(11);
          doc.text(`Total oeufs : ${this.formatNum(production.summary.totalEggs)}`, MARGIN, y); y += 18;
          doc.text(`Commercialisables : ${this.formatNum(production.summary.commercializable)}`, MARGIN, y); y += 18;
          doc.text(`Vendus : ${this.formatNum(production.summary.sold)}`, MARGIN, y); y += 18;
          doc.text(`Pour incubation : ${this.formatNum(production.summary.forIncubation)}`, MARGIN, y); y += 30;

          if (production.byLot && production.byLot.length > 0) {
            doc.fillColor(DARK).font('Helvetica-Bold').fontSize(14)
              .text('Par lot', MARGIN, y); y += 20;
            for (const l of production.byLot) {
              doc.fillColor(DARK).font('Helvetica').fontSize(10);
              doc.text(l.lotName, MARGIN + 10, y, { width: 300 });
              doc.text(`${this.formatNum(l.total)} oeufs · ${l.layingRate}% ponte`, PAGE_WIDTH - MARGIN - 190, y, {
                width: 190,
                align: 'right',
              });
              y += 16;
              if (y > PAGE_HEIGHT - 60) { doc.addPage(); y = MARGIN; }
            }
          }
        } else {
          doc.fillColor(GRAY).font('Helvetica').fontSize(11)
            .text('Donnees indisponibles', MARGIN, y);
        }

        // ============================================================
        // PAGE 4 : FINANCES
        // ============================================================
        doc.addPage();
        y = MARGIN;
        doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(20)
          .text('Finances', MARGIN, y);
        y += 35;

        if (finances) {
          doc.fillColor(DARK).font('Helvetica').fontSize(11);
          doc.text(`Ventes : ${this.formatXOF(finances.summary.salesTotal)}`, MARGIN, y); y += 18;
          doc.text(`Autres recettes : ${this.formatXOF(finances.summary.revenueTotal)}`, MARGIN, y); y += 18;
          doc.text(`Total recettes : ${this.formatXOF(finances.summary.totalRevenue)}`, MARGIN, y); y += 18;
          doc.text(`Depenses : ${this.formatXOF(finances.summary.expensesTotal)}`, MARGIN, y); y += 18;

          const marginColor = finances.summary.margin >= 0 ? EMERALD : ROSE;
          doc.fillColor(marginColor).font('Helvetica-Bold');
          doc.text(`Marge : ${this.formatXOF(finances.summary.margin)} (${finances.summary.marginRate}%)`, MARGIN, y);
          y += 30;

          if (finances.expensesByCategory && finances.expensesByCategory.length > 0) {
            doc.fillColor(DARK).font('Helvetica-Bold').fontSize(14)
              .text('Depenses par categorie', MARGIN, y); y += 20;
            for (const e of finances.expensesByCategory) {
              doc.fillColor(DARK).font('Helvetica').fontSize(10);
              doc.text(e.category, MARGIN + 10, y, { width: 300 });
              doc.text(this.formatXOF(e.amount), PAGE_WIDTH - MARGIN - 190, y, {
                width: 190,
                align: 'right',
              });
              y += 16;
              if (y > PAGE_HEIGHT - 60) { doc.addPage(); y = MARGIN; }
            }
          }
        } else {
          doc.fillColor(GRAY).font('Helvetica').fontSize(11)
            .text('Donnees indisponibles', MARGIN, y);
        }

        // ============================================================
        // PAGE 5 : ELEVAGE
        // ============================================================
        doc.addPage();
        y = MARGIN;
        doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(20)
          .text('Elevage', MARGIN, y);
        y += 35;

        if (elevage) {
          doc.fillColor(DARK).font('Helvetica').fontSize(11);
          doc.text(`Effectif total : ${this.formatNum(elevage.summary.totalAnimals)}`, MARGIN, y); y += 18;
          doc.text(`Deces (periode) : ${this.formatNum(elevage.summary.totalDeaths)}`, MARGIN, y); y += 18;
          doc.text(`Entrees : ${this.formatNum(elevage.summary.totalEntries)}`, MARGIN, y); y += 18;
          doc.text(`Sorties : ${this.formatNum(elevage.summary.totalExits)}`, MARGIN, y); y += 18;

          const mortColor = elevage.summary.globalMortalityRate > 10 ? ROSE : EMERALD;
          doc.fillColor(mortColor).font('Helvetica-Bold');
          doc.text(`Taux de mortalite global : ${elevage.summary.globalMortalityRate}%`, MARGIN, y);
          y += 30;

          if (elevage.byLot && elevage.byLot.length > 0) {
            doc.fillColor(DARK).font('Helvetica-Bold').fontSize(14)
              .text('Mortalite par lot', MARGIN, y); y += 20;
            for (const l of elevage.byLot) {
              doc.fillColor(DARK).font('Helvetica').fontSize(10);
              doc.text(l.lotName, MARGIN + 10, y, { width: 300 });
              doc.text(`${l.deaths} deces · ${l.mortalityRate}%`, PAGE_WIDTH - MARGIN - 190, y, {
                width: 190,
                align: 'right',
              });
              y += 16;
              if (y > PAGE_HEIGHT - 60) { doc.addPage(); y = MARGIN; }
            }
          }
        } else {
          doc.fillColor(GRAY).font('Helvetica').fontSize(11)
            .text('Donnees indisponibles', MARGIN, y);
        }

        // ============================================================
        // PAGE 6 : STOCKS
        // ============================================================
        doc.addPage();
        y = MARGIN;
        doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(20)
          .text('Stocks', MARGIN, y);
        y += 35;

        if (stocks) {
          doc.fillColor(DARK).font('Helvetica').fontSize(11);
          doc.text(`Nombre d'articles : ${stocks.summary.totalItems}`, MARGIN, y); y += 18;
          doc.text(`Valeur du stock : ${this.formatXOF(stocks.summary.totalValue)}`, MARGIN, y); y += 18;
          doc.text(`Articles en alerte : ${stocks.summary.lowStockCount}`, MARGIN, y); y += 18;
          doc.text(`Mouvements (periode) : ${stocks.summary.totalMovements}`, MARGIN, y); y += 30;

          if (stocks.alerts && stocks.alerts.length > 0) {
            doc.fillColor(ROSE).font('Helvetica-Bold').fontSize(14)
              .text('Articles en alerte', MARGIN, y); y += 20;
            for (const a of stocks.alerts) {
              doc.fillColor(DARK).font('Helvetica').fontSize(10);
              doc.text(a.name, MARGIN + 10, y, { width: 300 });
              doc.text(`${this.formatNum(a.stock)} ${a.unit} (seuil: ${a.minStock})`, PAGE_WIDTH - MARGIN - 190, y, {
                width: 190,
                align: 'right',
              });
              y += 16;
              if (y > PAGE_HEIGHT - 60) { doc.addPage(); y = MARGIN; }
            }
          }
        } else {
          doc.fillColor(GRAY).font('Helvetica').fontSize(11)
            .text('Donnees indisponibles', MARGIN, y);
        }

        // ============================================================
        // FOOTER SUR CHAQUE PAGE (maintenant que bufferPages: true)
        // ============================================================
        try {
          const range = doc.bufferedPageRange();
          for (let i = range.start; i < range.start + range.count; i++) {
            doc.switchToPage(i);
            doc.fillColor(GRAY).font('Helvetica').fontSize(8)
              .text(
                `Burkina Ferme · Rapport ${overview.period.label} · Page ${i + 1}/${range.count}`,
                MARGIN,
                PAGE_HEIGHT - 30,
                { width: CONTENT_WIDTH, align: 'center' },
              );
          }
        } catch (footerErr) {
          this.logger.warn('Erreur footer multi-page:', footerErr);
          // Pas bloquant : on continue sans footer
        }

        doc.end();
      } catch (err) {
        this.logger.error('Erreur generation PDF:', err);
        reject(err);
      }
    });
  }

  /**
   * Export Excel (multi-feuilles).
   */
  async exportExcel(tenantId: string, from?: string, to?: string): Promise<Buffer> {
    this.logger.log(`Export Excel demande - tenant=${tenantId}`);

    const [overview, ventes, production, finances, elevage, stocks] = await Promise.all([
      this.rapports.overview(tenantId, from, to).catch(() => null),
      this.rapports.ventes(tenantId, from, to).catch(() => null),
      this.rapports.production(tenantId, from, to).catch(() => null),
      this.rapports.finances(tenantId, from, to).catch(() => null),
      this.rapports.elevage(tenantId, from, to).catch(() => null),
      this.rapports.stocks(tenantId, from, to).catch(() => null),
    ]);

    if (!overview) {
      throw new Error('Impossible de generer le rapport : donnees overview manquantes');
    }

    const wb = XLSX.utils.book_new();

    // Feuille Synthese
    const syntheseData: any[][] = [
      ['RAPPORT D\'ACTIVITE - BURKINA FERME'],
      ['Periode', overview.period.label],
      ['Comparaison', overview.period.previousLabel],
      ['Genere le', new Date().toLocaleString('fr-FR')],
      [],
      ['INDICATEUR', 'VALEUR', 'VARIATION'],
      ['Recettes (FCFA)', overview.kpis.revenue.value, `${overview.kpis.revenue.variation}%`],
      ['Depenses (FCFA)', overview.kpis.expenses.value, `${overview.kpis.expenses.variation}%`],
      ['Marge (FCFA)', overview.kpis.margin.value, `${overview.kpis.margin.variation}%`],
      ['Oeufs collectes', overview.kpis.eggsCollected.value, `${overview.kpis.eggsCollected.variation}%`],
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(syntheseData);
    ws1['!cols'] = [{ wch: 30 }, { wch: 20 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, ws1, 'Synthese');

    // Feuille Ventes
    if (ventes) {
      const ventesData: any[][] = [
        ['VENTES'],
        ['Total facture', ventes.summary.total],
        ['Encaisse', ventes.summary.paid],
        ['Impaye', ventes.summary.unpaid],
        ['Nombre de ventes', ventes.summary.count],
        ['Panier moyen', ventes.summary.avgTicket],
        [],
        ['TOP CLIENTS'],
        ['Client', 'Total', 'Ventes'],
        ...ventes.topClients.map((c: any) => [c.name, c.total, c.count]),
        [],
        ['TOP PRODUITS'],
        ['Description', 'Quantite', 'Total'],
        ...ventes.topProducts.map((p: any) => [p.description, p.quantity, p.total]),
      ];
      const ws2 = XLSX.utils.aoa_to_sheet(ventesData);
      ws2['!cols'] = [{ wch: 35 }, { wch: 15 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, ws2, 'Ventes');
    }

    // Feuille Production
    if (production) {
      const prodData: any[][] = [
        ['PRODUCTION'],
        ['Total oeufs', production.summary.totalEggs],
        ['Commercialisables', production.summary.commercializable],
        ['Vendus', production.summary.sold],
        ['Pour incubation', production.summary.forIncubation],
        [],
        ['PAR LOT'],
        ['Lot', 'Total', 'Moy/jour', 'Taux ponte (%)'],
        ...production.byLot.map((l: any) => [l.lotName, l.total, l.avgPerDay, l.layingRate]),
      ];
      const ws3 = XLSX.utils.aoa_to_sheet(prodData);
      ws3['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, ws3, 'Production');
    }

    // Feuille Finances
    if (finances) {
      const finData: any[][] = [
        ['FINANCES'],
        ['Ventes', finances.summary.salesTotal],
        ['Autres recettes', finances.summary.revenueTotal],
        ['Total recettes', finances.summary.totalRevenue],
        ['Depenses', finances.summary.expensesTotal],
        ['Marge', finances.summary.margin],
        ['Taux de marge (%)', finances.summary.marginRate],
        [],
        ['DEPENSES PAR CATEGORIE'],
        ['Categorie', 'Montant'],
        ...finances.expensesByCategory.map((e: any) => [e.category, e.amount]),
      ];
      const ws4 = XLSX.utils.aoa_to_sheet(finData);
      ws4['!cols'] = [{ wch: 30 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, ws4, 'Finances');
    }

    // Feuille Elevage
    if (elevage) {
      const elevData: any[][] = [
        ['ELEVAGE'],
        ['Effectif total', elevage.summary.totalAnimals],
        ['Deces (periode)', elevage.summary.totalDeaths],
        ['Entrees', elevage.summary.totalEntries],
        ['Sorties', elevage.summary.totalExits],
        ['Taux mortalite global (%)', elevage.summary.globalMortalityRate],
        [],
        ['MORTALITE PAR LOT'],
        ['Lot', 'Deces', 'Effectif', 'Taux (%)'],
        ...elevage.byLot.map((l: any) => [l.lotName, l.deaths, l.current, l.mortalityRate]),
      ];
      const ws5 = XLSX.utils.aoa_to_sheet(elevData);
      ws5['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, ws5, 'Elevage');
    }

    // Feuille Stocks
    if (stocks) {
      const stocksData: any[][] = [
        ['STOCKS'],
        ['Nombre d\'articles', stocks.summary.totalItems],
        ['Valeur du stock', stocks.summary.totalValue],
        ['Articles en alerte', stocks.summary.lowStockCount],
        ['Mouvements (periode)', stocks.summary.totalMovements],
        [],
        ['ARTICLES EN ALERTE'],
        ['Article', 'Stock', 'Seuil', 'Unite'],
        ...stocks.alerts.map((a: any) => [a.name, a.stock, a.minStock, a.unit]),
      ];
      const ws6 = XLSX.utils.aoa_to_sheet(stocksData);
      ws6['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 10 }];
      XLSX.utils.book_append_sheet(wb, ws6, 'Stocks');
    }

    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }
}