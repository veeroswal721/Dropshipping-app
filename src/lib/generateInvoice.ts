import jsPDF from 'jspdf';
import { formatCurrency, formatDate } from '@/lib/utils';

export const generateInvoice = (customer: any, businessName: string) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Colors
  const primary = [37, 99, 235]; // #2563eb
  const textMain = [26, 26, 26];

  // Header
  doc.setFontSize(24);
  doc.setTextColor(primary[0], primary[1], primary[2]);
  doc.setFont('helvetica', 'bold');
  doc.text(businessName, 20, 30);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('INVOICE', pageWidth - 40, 30);
  doc.text(`#INV-${customer.id.slice(0, 8).toUpperCase()}`, pageWidth - 40, 35);

  // Divider
  doc.setDrawColor(230, 230, 230);
  doc.line(20, 45, pageWidth - 20, 45);

  // Billing Details
  doc.setFontSize(12);
  doc.setTextColor(textMain[0], textMain[1], textMain[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 60);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(customer.name, 20, 68);
  doc.text(customer.phone || '', 20, 73);
  doc.text(customer.address || '', 20, 78, { maxWidth: 60 });

  doc.setFont('helvetica', 'bold');
  doc.text('Date:', pageWidth - 80, 68);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(new Date()), pageWidth - 50, 68);

  doc.setFont('helvetica', 'bold');
  doc.text('Due Date:', pageWidth - 80, 73);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(customer.due_date), pageWidth - 50, 73);

  // Table Header
  const tableTop = 100;
  doc.setFillColor(245, 245, 245);
  doc.rect(20, tableTop, pageWidth - 40, 10, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.text('Product Description', 25, tableTop + 7);
  doc.text('Total Amount', pageWidth - 55, tableTop + 7);

  // Table Content
  doc.setFont('helvetica', 'normal');
  doc.text(customer.product_name, 25, tableTop + 20);
  doc.text(formatCurrency(customer.total_amount), pageWidth - 55, tableTop + 20);

  // Totals
  const totalTop = tableTop + 40;
  doc.setDrawColor(240, 240, 240);
  doc.line(pageWidth - 90, totalTop, pageWidth - 20, totalTop);

  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', pageWidth - 80, totalTop + 10);
  doc.text(formatCurrency(customer.total_amount), pageWidth - 45, totalTop + 10);

  doc.text('Paid Amount:', pageWidth - 80, totalTop + 20);
  doc.text(`- ${formatCurrency(customer.advance_paid)}`, pageWidth - 45, totalTop + 20);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primary[0], primary[1], primary[2]);
  doc.text('Due Amount:', pageWidth - 80, totalTop + 35);
  doc.text(formatCurrency(customer.remaining_amount), pageWidth - 45, totalTop + 35);

  // Footer / Note
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.setFont('helvetica', 'italic');
  doc.text('Thank you for your business!', pageWidth / 2, 270, { align: 'center' });

  // Save the PDF
  doc.save(`Invoice_${customer.name}.pdf`);
};
