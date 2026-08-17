// ─── PDF Prescription Generator ──────────────────────────────────────────────
// Generates a branded A4 prescription PDF using PDFKit and uploads to Cloudinary.
// Returns the Cloudinary URL of the uploaded PDF, or null on failure.

import PDFDocument from 'pdfkit';
import { uploadToCloudinary } from '../lib/cloudinary';

interface Medicine {
  name:     string;
  dosage:   string;
  duration: string;
  timing:   string;
}

interface PrescriptionData {
  patientName:        string;
  date:               string;
  symptoms:           string;
  durationOfSymptoms: string;
  diagnosis:          string;
  prescribedMedicines: Medicine[];
  doctorNotes:        string;
  followUpDate:       string;
}

// ─── Brand Colors ─────────────────────────────────────────────────────────────
const BRAND_GREEN  = '#2D5A27';
const BRAND_GOLD   = '#C9A84C';
const BRAND_IVORY  = '#FAF6F0';
const TEXT_DARK    = '#1a1a1a';
const TEXT_MUTED   = '#6b6b6b';
const BORDER_LIGHT = '#e8e0d0';

/**
 * Generates a branded prescription PDF and uploads it to Cloudinary.
 * Returns the URL on success, null on failure.
 */
export async function generatePrescriptionPdf(data: PrescriptionData): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const doc    = new PDFDocument({ size: 'A4', margins: { top: 40, bottom: 40, left: 50, right: 50 } });
      const chunks: Buffer[] = [];

      doc.on('data',  (chunk: Buffer) => chunks.push(chunk));
      doc.on('error', (err: Error)    => {
        console.error('[PDF] Doc stream error:', err);
        resolve(null);
      });
      doc.on('end', async () => {
        try {
          const buffer = Buffer.concat(chunks);
          const url    = await uploadToCloudinary(buffer, 'ayurved-prescriptions', 'raw');
          resolve(url);
        } catch (uploadErr) {
          console.error('[PDF] Cloudinary upload error:', uploadErr);
          resolve(null);
        }
      });

      // ── Header ──────────────────────────────────────────────────────────────
      // Green header bar
      doc.rect(0, 0, doc.page.width, 110).fill(BRAND_GREEN);

      doc
        .fillColor('#FFFFFF')
        .font('Helvetica-Bold')
        .fontSize(22)
        .text('Krishna Ayurved & Panchkarma Centre', 50, 25);

      doc
        .fillColor(BRAND_GOLD)
        .font('Helvetica')
        .fontSize(11)
        .text('Rooted in Tradition, Guided by Science', 50, 55);

      doc
        .fillColor('#FFFFFF')
        .fontSize(9)
        .text('Dr. Bharatiben Patel | BAMS', 50, 75)
        .text('Shop No 14, Suketu Chambers, Nikol, Ahmedabad, Gujarat 380049', 50, 88)
        .text('📞 +91 98983 44040 | Mon–Sat: 10AM–1PM & 4PM–7PM', 50, 100);

      // ── Gold accent line ─────────────────────────────────────────────────────
      doc.rect(0, 110, doc.page.width, 4).fill(BRAND_GOLD);

      // ── Prescription title + date ─────────────────────────────────────────
      doc
        .fillColor(BRAND_GREEN)
        .font('Helvetica-Bold')
        .fontSize(16)
        .text('PRESCRIPTION', 50, 130);

      doc
        .fillColor(TEXT_MUTED)
        .font('Helvetica')
        .fontSize(10)
        .text(`Date: ${data.date}`, 0, 134, { align: 'right' });

      // ── Patient section ──────────────────────────────────────────────────────
      doc.rect(50, 160, doc.page.width - 100, 55).fill(BRAND_IVORY).stroke(BORDER_LIGHT);

      doc
        .fillColor(TEXT_DARK)
        .font('Helvetica-Bold')
        .fontSize(10)
        .text('Patient Name:', 60, 170)
        .font('Helvetica')
        .text(data.patientName, 155, 170);

      doc
        .font('Helvetica-Bold')
        .text('Consultation Date:', 60, 186)
        .font('Helvetica')
        .text(data.date, 155, 186);

      // ── Section helper ───────────────────────────────────────────────────────
      let y = 235;

      function sectionHeader(title: string) {
        doc.rect(50, y, doc.page.width - 100, 24).fill(BRAND_GREEN);
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(11).text(title, 58, y + 7);
        y += 34;
      }

      function labelValue(label: string, value: string) {
        if (!value) return;
        doc.fillColor(BRAND_GREEN).font('Helvetica-Bold').fontSize(9).text(label + ':', 58, y);
    doc.fillColor(TEXT_DARK).font('Helvetica').fontSize(9).text(value, 58, y + 12, {
      width: doc.page.width - 116,
    });
        y += 12 + doc.heightOfString(value, { width: doc.page.width - 116 }) + 6;
      }

      // ── Chief Complaints ─────────────────────────────────────────────────────
      sectionHeader('CHIEF COMPLAINTS');
      labelValue('Symptoms',           data.symptoms);
      labelValue('Duration',           data.durationOfSymptoms);
      y += 4;

      // ── Diagnosis ────────────────────────────────────────────────────────────
      sectionHeader('DIAGNOSIS');
      doc.fillColor(TEXT_DARK).font('Helvetica').fontSize(10).text(data.diagnosis, 58, y, {
        width: doc.page.width - 116,
      });
      y += doc.heightOfString(data.diagnosis, { width: doc.page.width - 116 }) + 14;

      // ── Rx (Medicines Table) ─────────────────────────────────────────────────
      sectionHeader('Rx — PRESCRIBED MEDICINES');

      // Table header
      const colWidths = [160, 90, 90, 110];
      const colX      = [58, 218, 308, 398];
      const headers   = ['Medicine Name', 'Dosage', 'Duration', 'Timing'];

      doc.rect(50, y, doc.page.width - 100, 22).fill(BRAND_GOLD);
      headers.forEach((h, i) => {
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9).text(h, colX[i], y + 7);
      });
      y += 22;

      // Table rows
      data.prescribedMedicines.forEach((med, idx) => {
        const rowBg = idx % 2 === 0 ? '#FFFFFF' : BRAND_IVORY;
        doc.rect(50, y, doc.page.width - 100, 20).fill(rowBg);
        doc.fillColor(TEXT_DARK).font('Helvetica').fontSize(9);
        doc.text(med.name,     colX[0], y + 6, { width: colWidths[0] - 4 });
        doc.text(med.dosage,   colX[1], y + 6, { width: colWidths[1] - 4 });
        doc.text(med.duration, colX[2], y + 6, { width: colWidths[2] - 4 });
        doc.text(med.timing,   colX[3], y + 6, { width: colWidths[3] - 4 });
        y += 20;
      });

      // Table border
      doc.rect(50, y - data.prescribedMedicines.length * 20 - 22, doc.page.width - 100,
        data.prescribedMedicines.length * 20 + 22).stroke(BORDER_LIGHT);
      y += 10;

      // ── Doctor Notes ─────────────────────────────────────────────────────────
      if (data.doctorNotes) {
        sectionHeader('DOCTOR\'S NOTES');
        doc.fillColor(TEXT_DARK).font('Helvetica').fontSize(10).text(data.doctorNotes, 58, y, {
          width: doc.page.width - 116,
        });
        y += doc.heightOfString(data.doctorNotes, { width: doc.page.width - 116 }) + 14;
      }

      // ── Follow-up ────────────────────────────────────────────────────────────
      if (data.followUpDate) {
        doc.rect(50, y, doc.page.width - 100, 30).fill('#EDF7ED').stroke(BRAND_GREEN);
        doc.fillColor(BRAND_GREEN).font('Helvetica-Bold').fontSize(10)
          .text(`📅 Follow-up Date: ${data.followUpDate}`, 58, y + 10);
        y += 40;
      }

      // ── Footer ───────────────────────────────────────────────────────────────
      const footerY = doc.page.height - 70;
      doc.rect(0, footerY, doc.page.width, 70).fill(BRAND_GREEN);
      doc.rect(0, footerY, doc.page.width, 3).fill(BRAND_GOLD);

      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10)
        .text('Dr. Bharatiben Patel', 50, footerY + 12);
      doc.fillColor(BRAND_GOLD).font('Helvetica').fontSize(9)
        .text('BAMS | Krishna Ayurved & Panchkarma Centre', 50, footerY + 27);

      doc.fillColor('#FFFFFF').font('Helvetica').fontSize(8)
        .text(
          'This prescription is valid for 30 days. Store medicines as directed. Contact us for queries.',
          50, footerY + 45, { align: 'center', width: doc.page.width - 100 }
        );

      doc.end();
    } catch (err) {
      console.error('[PDF] Generation error:', err);
      resolve(null);
    }
  });
}
