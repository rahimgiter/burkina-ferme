import { Injectable, NotFoundException } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import { PrismaService } from '../prisma/prisma.service';

// Palette de couleurs
const COLORS = {
  emerald: '#047857',
  emeraldLight: '#d1fae5',
  emeraldDark: '#064e3b',
  stone900: '#1c1917',
  stone700: '#44403c',
  stone500: '#78716c',
  stone400: '#a8a29e',
  stone100: '#f5f5f4',
  stone50: '#fafaf9',
  rose: '#b91c1c',
  roseLight: '#fee2e2',
  amber: '#b45309',
  amberLight: '#fef3c7',
  white: '#ffffff',
};

@Injectable()
export class PdfService {
  constructor(private prisma: PrismaService) {}

  async generateInvoicePdf(saleId: string, tenantId: string): Promise<Buffer> {
    const sale = await this.prisma.sale.findFirst({
      where: { id: saleId, exploitation: { tenantId } },
      include: {
        client: true,
        lines: true,
        payments: { orderBy: { date: 'desc' } },
        exploitation: true,
      },
    });

    if (!sale) throw new NotFoundException('Vente introuvable');

    return new Promise<Buffer>((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margin: 0,
          info: {
            Title: `Facture ${sale.number}`,
            Author: sale.exploitation.name,
            Subject: 'Facture',
            Creator: 'Burkina Ferme',
          },
        });

        const chunks: Buffer[] = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const PAGE_WIDTH = 595.28;
        const PAGE_HEIGHT = 841.89;
        const MARGIN = 40;
        const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN;

        const formatXOF = (n: number) =>
          new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';

        const formatDate = (d: Date | string) => {
          const date = typeof d === 'string' ? new Date(d) : d;
          return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
        };

        const formatDateLong = (d: Date | string) => {
          const date = typeof d === 'string' ? new Date(d) : d;
          return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        };

        const statusMeta: Record<string, { label: string; color: string; bg: string }> = {
          paid: { label: 'PAYEE', color: COLORS.emerald, bg: COLORS.emeraldLight },
          pending: { label: 'IMPAYEE', color: COLORS.rose, bg: COLORS.roseLight },
          partial: { label: 'PARTIELLE', color: COLORS.amber, bg: COLORS.amberLight },
          cancelled: { label: 'ANNULEE', color: COLORS.stone500, bg: COLORS.stone100 },
        };

        const status = statusMeta[sale.status] || statusMeta.pending;

        // ============================================================
        // HEADER - Bandeau emerald
        // ============================================================
        const HEADER_HEIGHT = 130;
        doc.rect(0, 0, PAGE_WIDTH, HEADER_HEIGHT).fill(COLORS.emerald);

        // Cercles decoratifs
        doc.circle(PAGE_WIDTH - 80, -30, 100).fill(COLORS.emeraldDark).opacity(0.4).fillOpacity(1);
        doc.circle(PAGE_WIDTH - 20, 60, 60).fill(COLORS.emeraldDark).opacity(0.3).fillOpacity(1);

        // Logo
        const logoX = MARGIN;
        const logoY = 30;
        const logoSize = 70;

        let logoRendered = false;
        if (sale.exploitation.logoUrl && sale.exploitation.logoUrl.startsWith('data:')) {
          try {
            const base64 = sale.exploitation.logoUrl.split(',')[1];
            const mimeMatch = sale.exploitation.logoUrl.match(/data:([^;]+);/);
            const mime = mimeMatch ? mimeMatch[1] : 'image/png';

            if (['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(mime)) {
              const buffer = Buffer.from(base64, 'base64');
              doc.image(buffer, logoX, logoY, {
                fit: [logoSize, logoSize],
                align: 'center',
                valign: 'center',
              });
              logoRendered = true;
            }
          } catch (err) {
            console.log('Logo render error:', err);
          }
        }

        if (!logoRendered) {
          // Fallback : carre blanc avec initiales
          doc.roundedRect(logoX, logoY, logoSize, logoSize, 12).fill(COLORS.white);
          const initials = sale.exploitation.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
          doc
            .fillColor(COLORS.emerald)
            .font('Helvetica-Bold')
            .fontSize(28)
            .text(initials, logoX, logoY + 22, { width: logoSize, align: 'center' });
        }

        // Nom exploitation
        const infoX = logoX + logoSize + 20;
        const infoWidth = 280;
        doc
          .fillColor(COLORS.white)
          .font('Helvetica-Bold')
          .fontSize(18)
          .text(sale.exploitation.name, infoX, logoY + 5, { width: infoWidth });

        doc.fillColor('#a7f3d0').font('Helvetica').fontSize(9);
        let infoY = logoY + 30;
        if (sale.exploitation.address) {
          doc.text(sale.exploitation.address, infoX, infoY, { width: infoWidth });
          infoY += 12;
        }
        const cityCountry = [sale.exploitation.city, sale.exploitation.country]
          .filter(Boolean)
          .join(', ');
        if (cityCountry) {
          doc.text(cityCountry, infoX, infoY, { width: infoWidth });
          infoY += 12;
        }

        // Titre "FACTURE" en haut a droite
        doc
          .fillColor(COLORS.white)
          .font('Helvetica-Bold')
          .fontSize(28)
          .text('FACTURE', PAGE_WIDTH - MARGIN - 220, logoY + 8, {
            width: 220,
            align: 'right',
          });

        doc
          .fillColor('#a7f3d0')
          .font('Helvetica')
          .fontSize(11)
          .text(sale.number, PAGE_WIDTH - MARGIN - 220, logoY + 44, {
            width: 220,
            align: 'right',
          });

        // ============================================================
        // BARRE D'INFOS (sous le header)
        // ============================================================
        const INFO_BAR_Y = HEADER_HEIGHT;
        const INFO_BAR_HEIGHT = 55;
        doc.rect(0, INFO_BAR_Y, PAGE_WIDTH, INFO_BAR_HEIGHT).fill(COLORS.stone50);

        // 3 colonnes : date emission, echeance, statut
        const colW = CONTENT_WIDTH / 3;

        // Date emission
        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica')
          .fontSize(8)
          .text('DATE D\'EMISSION', MARGIN, INFO_BAR_Y + 12, { width: colW });
        doc
          .fillColor(COLORS.stone900)
          .font('Helvetica-Bold')
          .fontSize(11)
          .text(formatDateLong(sale.date), MARGIN, INFO_BAR_Y + 26, { width: colW });

        // Echeance
        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica')
          .fontSize(8)
          .text('ECHEANCE', MARGIN + colW, INFO_BAR_Y + 12, { width: colW });
        doc
          .fillColor(sale.dueDate ? COLORS.stone900 : COLORS.stone400)
          .font('Helvetica-Bold')
          .fontSize(11)
          .text(sale.dueDate ? formatDateLong(sale.dueDate) : '—', MARGIN + colW, INFO_BAR_Y + 26, {
            width: colW,
          });

        // Statut
        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica')
          .fontSize(8)
          .text('STATUT', MARGIN + 2 * colW, INFO_BAR_Y + 12, { width: colW });
        doc
          .roundedRect(MARGIN + 2 * colW, INFO_BAR_Y + 24, 100, 18, 9)
          .fill(status.bg);
        doc
          .fillColor(status.color)
          .font('Helvetica-Bold')
          .fontSize(9)
          .text(status.label, MARGIN + 2 * colW, INFO_BAR_Y + 29, {
            width: 100,
            align: 'center',
          });

        // ============================================================
        // BLOC CLIENT + FOURNISSEUR
        // ============================================================
        let y = INFO_BAR_Y + INFO_BAR_HEIGHT + 30;

        const CLIENT_W = (CONTENT_WIDTH - 15) / 2;

        // Cadre client
        if (sale.client) {
          doc
            .roundedRect(MARGIN, y, CLIENT_W, 90, 8)
            .fillColor(COLORS.white)
            .stroke(COLORS.stone100);
        }

        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text('FACTURE A', MARGIN + 15, y + 12, { width: CLIENT_W - 30 });

        if (sale.client) {
          doc
            .fillColor(COLORS.stone900)
            .font('Helvetica-Bold')
            .fontSize(13)
            .text(sale.client.name, MARGIN + 15, y + 26, { width: CLIENT_W - 30 });
          doc.font('Helvetica').fontSize(9).fillColor(COLORS.stone700);

          let cy = y + 46;
          if (sale.client.phone) {
            doc.text(`Tel : ${sale.client.phone}`, MARGIN + 15, cy, { width: CLIENT_W - 30 });
            cy += 12;
          }
          if (sale.client.email) {
            doc.text(`Email : ${sale.client.email}`, MARGIN + 15, cy, { width: CLIENT_W - 30 });
            cy += 12;
          }
          if (sale.client.address) {
            doc.text(sale.client.address, MARGIN + 15, cy, { width: CLIENT_W - 30 });
          }
        }

        // Bloc informations de paiement
        const RIGHT_X = MARGIN + CLIENT_W + 15;
        doc
          .roundedRect(RIGHT_X, y, CLIENT_W, 90, 8)
          .fill(COLORS.emeraldLight);

        doc
          .fillColor(COLORS.emerald)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text('MONTANT TOTAL', RIGHT_X + 15, y + 12, { width: CLIENT_W - 30 });

        doc
          .fillColor(COLORS.emeraldDark)
          .font('Helvetica-Bold')
          .fontSize(20)
          .text(formatXOF(sale.total), RIGHT_X + 15, y + 26, { width: CLIENT_W - 30 });

        if (sale.paidAmount > 0) {
          const remaining = sale.total - sale.paidAmount;
          doc
            .fillColor(COLORS.emerald)
            .font('Helvetica')
            .fontSize(9)
            .text(`Paye : ${formatXOF(sale.paidAmount)}`, RIGHT_X + 15, y + 60, {
              width: CLIENT_W - 30,
            });
          if (remaining > 0) {
            doc
              .fillColor(COLORS.rose)
              .font('Helvetica-Bold')
              .fontSize(9)
              .text(`Reste : ${formatXOF(remaining)}`, RIGHT_X + 15, y + 73, {
                width: CLIENT_W - 30,
              });
          }
        }

        y += 105;

        // ============================================================
        // TABLEAU DES LIGNES
        // ============================================================
        const TABLE_TOP = y;
        const ROW_H = 28;

        // Header tableau
        doc.rect(MARGIN, y, CONTENT_WIDTH, 32).fill(COLORS.emeraldDark);

        const COL_DESC_X = MARGIN + 15;
        const COL_QTY_X = MARGIN + CONTENT_WIDTH - 220;
        const COL_PU_X = MARGIN + CONTENT_WIDTH - 150;
        const COL_TOTAL_X = MARGIN + CONTENT_WIDTH - 80;

        doc
          .fillColor(COLORS.white)
          .font('Helvetica-Bold')
          .fontSize(9)
          .text('DESCRIPTION', COL_DESC_X, y + 11, { width: COL_QTY_X - COL_DESC_X - 10 });
        doc.text('QTE', COL_QTY_X, y + 11, { width: 50, align: 'right' });
        doc.text('PRIX UNIT.', COL_PU_X, y + 11, { width: 65, align: 'right' });
        doc.text('TOTAL', COL_TOTAL_X, y + 11, { width: 70, align: 'right' });

        y += 32;

        // Lignes
        doc.font('Helvetica').fontSize(10);

        for (let i = 0; i < sale.lines.length; i++) {
          const line = sale.lines[i];

          // Alternance de fond
          if (i % 2 === 1) {
            doc.rect(MARGIN, y, CONTENT_WIDTH, ROW_H).fill(COLORS.stone50);
          }

          // Description (peut etre sur 2 lignes si longue)
          doc.fillColor(COLORS.stone900).font('Helvetica').fontSize(10);
          doc.text(line.description, COL_DESC_X, y + 9, {
            width: COL_QTY_X - COL_DESC_X - 10,
            ellipsis: true,
            height: 14,
          });

          doc.text(String(line.quantity), COL_QTY_X, y + 9, {
            width: 50,
            align: 'right',
          });
          doc.text(formatXOF(line.unitPrice), COL_PU_X, y + 9, {
            width: 65,
            align: 'right',
          });
          doc
            .font('Helvetica-Bold')
            .fillColor(COLORS.stone900)
            .text(formatXOF(line.lineTotal), COL_TOTAL_X, y + 9, {
              width: 70,
              align: 'right',
            });

          // Ligne de separation
          doc
            .moveTo(MARGIN, y + ROW_H)
            .lineTo(PAGE_WIDTH - MARGIN, y + ROW_H)
            .strokeColor(COLORS.stone100)
            .lineWidth(0.5)
            .stroke();

          y += ROW_H;
        }

        y += 15;

        // ============================================================
        // TOTAUX
        // ============================================================
        const TOTALS_W = 260;
        const TOTALS_X = PAGE_WIDTH - MARGIN - TOTALS_W;

        const drawTotalsRow = (
          label: string,
          value: string,
          bold: boolean = false,
          highlight: boolean = false,
        ) => {
          if (highlight) {
            doc
              .rect(TOTALS_X, y - 4, TOTALS_W, 26)
              .fill(COLORS.emeraldLight);
          }
          doc
            .fillColor(bold ? COLORS.emeraldDark : COLORS.stone700)
            .font(bold ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(bold ? 12 : 9)
            .text(label, TOTALS_X + 12, y, { width: TOTALS_W - 100 });
          doc
            .fillColor(bold ? COLORS.emeraldDark : COLORS.stone900)
            .font(bold ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(bold ? 12 : 9)
            .text(value, TOTALS_X + TOTALS_W - 100, y, {
              width: 90,
              align: 'right',
            });
          y += bold ? 26 : 18;
        };

        drawTotalsRow('Sous-total', formatXOF(sale.subtotal));
        if (sale.discount > 0) {
          drawTotalsRow('Remise', '-' + formatXOF(sale.discount));
        }
        if (sale.taxRate > 0) {
          drawTotalsRow(`TVA (${sale.taxRate}%)`, formatXOF(sale.taxAmount));
        }

        // Ligne total
        y += 4;
        doc
          .moveTo(TOTALS_X, y)
          .lineTo(PAGE_WIDTH - MARGIN, y)
          .strokeColor(COLORS.stone400)
          .lineWidth(1)
          .stroke();
        y += 8;
        drawTotalsRow('TOTAL', formatXOF(sale.total), true, true);

        if (sale.paidAmount > 0) {
          y += 5;
          drawTotalsRow('Montant paye', formatXOF(sale.paidAmount));
          const remaining = sale.total - sale.paidAmount;
          if (remaining > 0) {
            drawTotalsRow('Reste a payer', formatXOF(remaining), true);
          }
        }

        // ============================================================
        // PAIEMENTS ENREGISTRES (si presents)
        // ============================================================
        if (sale.payments.length > 0) {
          y += 25;
          doc
            .fillColor(COLORS.stone700)
            .font('Helvetica-Bold')
            .fontSize(10)
            .text('Historique des paiements', MARGIN, y, { width: CONTENT_WIDTH });
          y += 16;

          for (const p of sale.payments) {
            doc
              .fillColor(COLORS.stone700)
              .font('Helvetica')
              .fontSize(9)
              .text(formatDate(p.date), MARGIN, y, { width: 80 });
            doc.text(p.method.replace('_', ' '), MARGIN + 85, y, { width: 100 });
            if (p.reference) {
              doc.text(p.reference, MARGIN + 190, y, { width: 150 });
            }
            doc
              .font('Helvetica-Bold')
              .fillColor(COLORS.emerald)
              .text(formatXOF(p.amount), MARGIN + 340, y, {
                width: CONTENT_WIDTH - 340,
                align: 'right',
              });
            y += 14;
          }
        }

        // ============================================================
        // CONDITIONS + FOOTER
        // ============================================================
        const FOOTER_TOP = PAGE_HEIGHT - 100;

        // Ligne separation
        doc
          .moveTo(MARGIN, FOOTER_TOP - 15)
          .lineTo(PAGE_WIDTH - MARGIN, FOOTER_TOP - 15)
          .strokeColor(COLORS.stone400)
          .lineWidth(0.5)
          .stroke();

        // Bloc conditions (gauche)
        doc
          .fillColor(COLORS.stone700)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text('CONDITIONS DE PAIEMENT', MARGIN, FOOTER_TOP, {
            width: CONTENT_WIDTH / 2 - 10,
          });
        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica')
          .fontSize(7)
          .text(
            sale.dueDate
              ? `Paiement attendu avant le ${formatDateLong(sale.dueDate)}.`
              : 'Paiement a reception de la facture.',
            MARGIN,
            FOOTER_TOP + 12,
            { width: CONTENT_WIDTH / 2 - 10 },
          );
        doc.text(
          'Les paiements sont enregistres manuellement apres encaissement hors plateforme.',
          MARGIN,
          FOOTER_TOP + 24,
          { width: CONTENT_WIDTH / 2 - 10 },
        );

        // Signature (droite)
        const SIG_X = MARGIN + CONTENT_WIDTH / 2 + 10;
        const SIG_W = CONTENT_WIDTH / 2 - 10;
        doc
          .fillColor(COLORS.stone700)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text('SIGNATURE', SIG_X, FOOTER_TOP, { width: SIG_W });
        doc
          .moveTo(SIG_X + 20, FOOTER_TOP + 55)
          .lineTo(SIG_X + SIG_W - 20, FOOTER_TOP + 55)
          .strokeColor(COLORS.stone400)
          .lineWidth(0.5)
          .stroke();

        // Bandeau inferieur
        doc.rect(0, PAGE_HEIGHT - 28, PAGE_WIDTH, 28).fill(COLORS.emerald);

        doc
          .fillColor(COLORS.white)
          .font('Helvetica')
          .fontSize(7)
          .text(
            `Genere le ${formatDateLong(new Date())} · ${sale.exploitation.name} · Burkina Ferme`,
            0,
            PAGE_HEIGHT - 18,
            { width: PAGE_WIDTH, align: 'center' },
          );

        // Numero de page (toujours 1 pour l'instant)
        doc
          .fillColor(COLORS.white)
          .font('Helvetica-Bold')
          .fontSize(7)
          .text('1 / 1', PAGE_WIDTH - MARGIN - 30, PAGE_HEIGHT - 18, {
            width: 30,
            align: 'right',
          });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}