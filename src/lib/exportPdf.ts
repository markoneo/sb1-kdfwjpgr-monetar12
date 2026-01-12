import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { TravelOrder, Company, Employee, Vehicle } from './types';

type Language = 'en' | 'sl';

const pdfTranslations = {
  en: {
    travelOrder: 'TRAVEL ORDER',
    issueDate: 'Issue Date',
    tripDate: 'Trip Date',
    travelerInformation: 'TRAVELER INFORMATION',
    employeeName: 'Employee Name',
    idNumber: 'ID Number',
    jobTitle: 'Job Title',
    companyInformation: 'COMPANY INFORMATION',
    companyName: 'Company Name',
    address: 'Address',
    taxId: 'Tax ID',
    vehicleInformation: 'VEHICLE INFORMATION',
    vehicle: 'Vehicle',
    licensePlate: 'License Plate',
    type: 'Type',
    routeInformation: 'ROUTE INFORMATION',
    startingPoint: 'Starting Point',
    destination: 'Destination',
    returnVia: 'Return via',
    purpose: 'Purpose',
    odometerStart: 'Odometer Start (km)',
    odometerEnd: 'Odometer End (km)',
    totalDistance: 'Total Distance (km)',
    expenseCalculation: 'EXPENSE CALCULATION',
    ratePerKm: 'Rate per km',
    kilometerAmount: 'Kilometer Amount',
    totalAmount: 'TOTAL AMOUNT',
    generatedOn: 'Generated on',
    private: 'private',
    company_vehicle: 'company',
  },
  sl: {
    travelOrder: 'POTNI NALOG',
    issueDate: 'Datum Izdaje',
    tripDate: 'Datum Potovanja',
    travelerInformation: 'PODATKI O POTNIKU',
    employeeName: 'Ime Zaposlenega',
    idNumber: 'Davčna Številka',
    jobTitle: 'Delovno Mesto',
    companyInformation: 'PODATKI O PODJETJU',
    companyName: 'Ime Podjetja',
    address: 'Naslov',
    taxId: 'Davčna Številka',
    vehicleInformation: 'PODATKI O VOZILU',
    vehicle: 'Vozilo',
    licensePlate: 'Registrska Tablica',
    type: 'Tip',
    routeInformation: 'PODATKI O POTI',
    startingPoint: 'Začetna Točka',
    destination: 'Cilj',
    returnVia: 'Vrnitev Preko',
    purpose: 'Namen',
    odometerStart: 'Začetno Stanje (km)',
    odometerEnd: 'Končno Stanje (km)',
    totalDistance: 'Skupna Razdalja (km)',
    expenseCalculation: 'IZRAČUN STROŠKOV',
    ratePerKm: 'Cena na km',
    kilometerAmount: 'Kilometrina',
    totalAmount: 'SKUPNI ZNESEK',
    generatedOn: 'Ustvarjeno dne',
    private: 'lastno',
    company_vehicle: 'službeno',
  }
};

interface ExportData {
  travelOrder: TravelOrder;
  company: Company | undefined;
  employee: Employee | undefined;
  vehicle: Vehicle | undefined;
  language: Language;
}

export async function exportTravelOrderToPDF(data: ExportData): Promise<void> {
  try {
    console.log('[PDF Export] Starting PDF generation for travel order:', data.travelOrder.travel_order_number);

    const { travelOrder, company, employee, vehicle, language } = data;
    const t = pdfTranslations[language];

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPosition = margin;

    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(t.travelOrder, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    doc.setFontSize(16);
    doc.setTextColor(0, 102, 204);
    doc.text(`#${travelOrder.travel_order_number}`, pageWidth / 2, yPosition, { align: 'center' });
    doc.setTextColor(0, 0, 0);
    yPosition += 15;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const locale = language === 'sl' ? 'sl-SI' : 'en-US';
    const dateIssue = new Date(travelOrder.date_issue).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const dateTrip = new Date(travelOrder.date_trip).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    doc.text(`${t.issueDate}: ${dateIssue}`, margin, yPosition);
    doc.text(`${t.tripDate}: ${dateTrip}`, pageWidth - margin - 60, yPosition);
    yPosition += 15;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(t.travelerInformation, margin, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const employeeData = [
      [t.employeeName, employee?.full_name || 'N/A'],
      [t.idNumber, employee?.id_number || 'N/A'],
      [t.jobTitle, employee?.job_title || 'N/A']
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [],
      body: employeeData,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [240, 240, 240], cellWidth: 50 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(t.companyInformation, margin, yPosition);
    yPosition += 8;

    const companyData = [
      [t.companyName, company?.company_name || 'N/A'],
      [t.address, company?.address || 'N/A'],
      [t.taxId, company?.tax_id || 'N/A']
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [],
      body: companyData,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [240, 240, 240], cellWidth: 50 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(t.vehicleInformation, margin, yPosition);
    yPosition += 8;

    const vehicleTypeTranslated = vehicle?.vehicle_type === 'private' ? t.private :
                                   vehicle?.vehicle_type === 'company' ? t.company_vehicle :
                                   vehicle?.vehicle_type || 'N/A';

    const vehicleData = [
      [t.vehicle, vehicle?.make_model || 'N/A'],
      [t.licensePlate, vehicle?.license_plate || 'N/A'],
      [t.type, vehicleTypeTranslated]
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [],
      body: vehicleData,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [240, 240, 240], cellWidth: 50 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    if (yPosition > pageHeight - 100) {
      doc.addPage();
      yPosition = margin;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(59, 130, 246);
    doc.rect(margin, yPosition - 4, pageWidth - 2 * margin, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(t.routeInformation, margin + 3, yPosition + 3);
    doc.setTextColor(0, 0, 0);
    yPosition += 12;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${t.startingPoint}:`, margin + 5, yPosition);
    yPosition += 6;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(travelOrder.route_from, margin + 10, yPosition);
    yPosition += 10;

    doc.setFontSize(16);
    doc.setTextColor(34, 197, 94);
    doc.text('↓', margin + 5, yPosition);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text(`${travelOrder.total_distance.toFixed(2)} km`, margin + 15, yPosition);
    yPosition += 8;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${t.destination}:`, margin + 5, yPosition);
    yPosition += 6;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(travelOrder.route_to, margin + 10, yPosition);
    yPosition += 6;

    if (travelOrder.route_return) {
      yPosition += 4;
      doc.setFontSize(16);
      doc.setTextColor(34, 197, 94);
      doc.text('↓', margin + 5, yPosition);
      doc.setTextColor(0, 0, 0);
      yPosition += 8;

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t.returnVia}:`, margin + 5, yPosition);
      yPosition += 6;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(travelOrder.route_return, margin + 10, yPosition);
      yPosition += 6;
    }

    yPosition += 10;

    const tripData = [
      [t.purpose, travelOrder.purpose || 'N/A'],
      [t.odometerStart, travelOrder.odometer_start.toString()],
      [t.odometerEnd, travelOrder.odometer_end.toString()],
      [t.totalDistance, travelOrder.total_distance.toFixed(2)]
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [],
      body: tripData,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [240, 240, 240], cellWidth: 60 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(t.expenseCalculation, margin, yPosition);
    yPosition += 8;

    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    };

    const expenseData = [
      [t.ratePerKm, formatCurrency(travelOrder.km_rate)],
      [t.totalDistance, `${travelOrder.total_distance.toFixed(2)} km`],
      [t.kilometerAmount, formatCurrency(travelOrder.km_amount)],
      [t.totalAmount, formatCurrency(travelOrder.total_amount)]
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [],
      body: expenseData,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [240, 240, 240], cellWidth: 60 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: margin, right: margin },
      didParseCell: function(data) {
        if (data.row.index === 3) {
          data.cell.styles.fillColor = [34, 197, 94];
          data.cell.styles.textColor = [255, 255, 255];
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fontSize = 12;
        }
      }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 20;

    if (yPosition > pageHeight - 40) {
      doc.addPage();
      yPosition = margin;
    }

    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(128, 128, 128);
    const footerText = `${t.generatedOn} ${new Date().toLocaleString(locale)}`;
    doc.text(footerText, pageWidth / 2, pageHeight - 15, { align: 'center' });

    const filePrefix = language === 'sl' ? 'PotniNalog' : 'TravelOrder';
    const fileName = `${filePrefix}_${travelOrder.travel_order_number}_${new Date().getTime()}.pdf`;

    doc.save(fileName);

    console.log('[PDF Export] PDF generated successfully:', fileName);

  } catch (error) {
    console.error('[PDF Export] Error generating PDF:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
}
