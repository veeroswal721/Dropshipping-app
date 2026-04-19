export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;

  const headers = ['Name', 'Phone', 'Address', 'Product', 'Total Amount', 'Advance Paid', 'Remaining', 'Status', 'Due Date'];
  const csvRows = [];

  // Add headers
  csvRows.push(headers.join(','));

  // Add data rows
  for (const row of data) {
    const values = [
      `"${row.name}"`,
      `"${row.phone || ''}"`,
      `"${row.address || ''}"`,
      `"${row.product_name}"`,
      row.total_amount,
      row.advance_paid,
      row.remaining_amount,
      row.status,
      `"${row.due_date || ''}"`
    ];
    csvRows.push(values.join(','));
  }

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
