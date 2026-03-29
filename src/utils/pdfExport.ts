import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';

export const generatePDF = async (elementId: string, filename: string): Promise<void> => {
  console.log(`generatePDF called for element: ${elementId}, filename: ${filename}`);
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    throw new Error(`Element with id ${elementId} not found`);
  }
  
  try {
    console.log('Starting html-to-image...');
    const dataUrl = await toJpeg(element, { 
      quality: 1.0, 
      pixelRatio: 2,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left'
      }
    });
    
    console.log('html-to-image completed. Creating jsPDF instance...');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    
    console.log('Adding image to PDF...');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (element.scrollHeight * pdfWidth) / element.scrollWidth;
    
    pdf.addImage(dataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    console.log('Saving PDF...');
    pdf.save(filename);
    console.log('PDF saved successfully.');
  } catch (error) {
    console.error('Error generating PDF:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    throw error;
  }
};
