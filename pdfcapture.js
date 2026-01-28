import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { captureRef } from 'react-native-view-shot';

// Function to capture all three pages and create multi-page PDF
export const captureAllPagesToPDF = async (page1Ref, page2Ref, page3Ref, project) => {
  try {
    console.log('🚀 Starting multi-page capture to PDF...');
    
    // Validate all refs are available
    if (!page1Ref?.current || !page2Ref?.current || !page3Ref?.current) {
      throw new Error('One or more page references are not available');
    }
    
    // Capture all three pages as images with optimized settings
    console.log('📸 Capturing Page 1 (Disclaimer)...');
    const page1Uri = await captureRef(page1Ref, {
      format: 'png',
      quality: 0.9,
      result: 'tmpfile',
      width: 800, // Fixed width for consistent sizing
      height: 1200, // A4 aspect ratio
    });
    
    console.log('📸 Capturing Page 2 (Property Report)...');
    const page2Uri = await captureRef(page2Ref, {
      format: 'png',
      quality: 0.9,
      result: 'tmpfile',
      width: 800,
      height: 1200,
    });
    
    console.log('📸 Capturing Page 3 (Payment Timeline)...');
    const page3Uri = await captureRef(page3Ref, {
      format: 'png',
      quality: 0.9,
      result: 'tmpfile',
      width: 800,
      height: 1200,
    });
    
    console.log('✅ All pages captured successfully');
    
    // Read all images as base64
    const [page1Base64, page2Base64, page3Base64] = await Promise.all([
      FileSystem.readAsStringAsync(page1Uri, { encoding: FileSystem.EncodingType.Base64 }),
      FileSystem.readAsStringAsync(page2Uri, { encoding: FileSystem.EncodingType.Base64 }),
      FileSystem.readAsStringAsync(page3Uri, { encoding: FileSystem.EncodingType.Base64 })
    ]);
    
    // Create HTML with all three captured images as separate pages
    const htmlContent = createMultiPagePdfFromImages(page1Base64, page2Base64, page3Base64, project);
    
    // Generate PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });
    
    // Create user-friendly filename
    const projectName = project?.projectName?.replace(/[^a-zA-Z0-9\s]/g, '') || 'Project';
    const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const fileName = `${projectName} Property Report ${timestamp}.pdf`;
    
    // Save to permanent location
    const permanentUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.moveAsync({
      from: uri,
      to: permanentUri,
    });
    
    console.log('✅ Multi-page PDF created from captures:', fileName);
    
    // Clean up temporary images
    try {
      await Promise.all([
        FileSystem.deleteAsync(page1Uri),
        FileSystem.deleteAsync(page2Uri),
        FileSystem.deleteAsync(page3Uri)
      ]);
    } catch (cleanupError) {
      console.log('Cleanup warning:', cleanupError);
    }
    
    return {
      uri: permanentUri,
      filename: fileName,
    };
  } catch (error) {
    console.error('❌ Multi-page capture to PDF failed:', error);
    throw error;
  }
};

// Function to capture the preview component and convert to PDF (single page - fallback)
export const capturePreviewToPDF = async (previewRef, project) => {
  try {
    console.log('🚀 Starting preview capture to PDF...');
    
    if (!previewRef || !previewRef.current) {
      throw new Error('Preview reference is not available');
    }
    
    // Capture the preview component as an image
    const imageUri = await captureRef(previewRef, {
      format: 'png',
      quality: 1.0,
      result: 'tmpfile',
    });
    
    console.log('✅ Preview captured as image:', imageUri);
    
    // Read the image as base64
    const base64Image = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // Create HTML with the captured image
    const htmlContent = createPdfFromImage(base64Image, project);
    
    // Generate PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });
    
    // Create user-friendly filename
    const projectName = project?.projectName?.replace(/[^a-zA-Z0-9\s]/g, '') || 'Project';
    const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const fileName = `${projectName} Property Report ${timestamp}.pdf`;
    
    // Save to permanent location
    const permanentUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.moveAsync({
      from: uri,
      to: permanentUri,
    });
    
    console.log('✅ PDF created from preview capture:', fileName);
    
    // Clean up temporary image
    try {
      await FileSystem.deleteAsync(imageUri);
    } catch (cleanupError) {
      console.log('Cleanup warning:', cleanupError);
    }
    
    return {
      uri: permanentUri,
      filename: fileName,
    };
  } catch (error) {
    console.error('❌ Preview capture to PDF failed:', error);
    throw error;
  }
};

// Create HTML template with three captured images as separate pages
const createMultiPagePdfFromImages = (page1Base64, page2Base64, page3Base64, project) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #181A20;
          color: #FFFFFF;
        }
        
        .page {
          width: 210mm;
          height: 297mm;
          background-color: #181A20;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          page-break-after: always;
          padding: 8mm;
          position: relative;
          overflow: hidden;
        }
        
        .page:last-child {
          page-break-after: avoid;
        }
        
        .captured-image {
          width: 100%;
          height: auto;
          max-height: 275mm;
          object-fit: contain;
          object-position: top center;
          border-radius: 2px;
        }
        
        .page-header {
          position: absolute;
          top: 2mm;
          left: 8mm;
          right: 8mm;
          text-align: center;
          z-index: 10;
          background-color: rgba(24, 26, 32, 0.95);
          padding: 2px 6px;
          border-radius: 3px;
          backdrop-filter: blur(4px);
        }
        
        .page-title {
          font-size: 10px;
          font-weight: bold;
          color: #F1FE74;
          margin-bottom: 1px;
        }
        
        .page-subtitle {
          font-size: 8px;
          color: #9CA3AF;
        }
        
        .image-container {
          width: 100%;
          height: 275mm;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          margin-top: 8mm;
        }
        
        @media print {
          body { 
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          
          .page {
            width: 210mm;
            height: 297mm;
            break-inside: avoid;
          }
          
          .captured-image {
            max-height: 275mm;
          }
        }
      </style>
    </head>
    <body>
      <!-- Page 1: Disclaimer -->
      <div class="page">
        <div class="page-header">
          <div class="page-title">Disclaimer</div>
          <div class="page-subtitle">${project?.projectName || 'Property Report'} - Page 1 of 3</div>
        </div>
        <div class="image-container">
          <img src="data:image/png;base64,${page1Base64}" class="captured-image" alt="Disclaimer Page" />
        </div>
      </div>
      
      <!-- Page 2: Property Report -->
      <div class="page">
        <div class="page-header">
          <div class="page-title">Property Report</div>
          <div class="page-subtitle">${project?.projectName || 'Property Report'} - Page 2 of 3</div>
        </div>
        <div class="image-container">
          <img src="data:image/png;base64,${page2Base64}" class="captured-image" alt="Property Report Page" />
        </div>
      </div>
      
      <!-- Page 3: Payment Timeline -->
      <div class="page">
        <div class="page-header">
          <div class="page-title">Payment Timeline</div>
          <div class="page-subtitle">${project?.projectName || 'Property Report'} - Page 3 of 3</div>
        </div>
        <div class="image-container">
          <img src="data:image/png;base64,${page3Base64}" class="captured-image" alt="Payment Timeline Page" />
        </div>
      </div>
    </body>
    </html>
  `;
};

// Create HTML template with single captured image (fallback)
const createPdfFromImage = (base64Image, project) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #181A20;
          color: #FFFFFF;
          padding: 20px;
        }
        
        .page {
          width: 210mm;
          min-height: 297mm;
          background-color: #181A20;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          page-break-after: always;
        }
        
        .captured-image {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }
        
        .header {
          text-align: center;
          margin-bottom: 20px;
          padding: 20px;
        }
        
        .title {
          font-size: 24px;
          font-weight: bold;
          color: #F1FE74;
          margin-bottom: 8px;
        }
        
        .subtitle {
          font-size: 14px;
          color: #9CA3AF;
        }
        
        @media print {
          body { 
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <div class="title">${project?.projectName || 'Property Report'}</div>
          <div class="subtitle">Generated on ${new Date().toLocaleDateString('en-GB')}</div>
        </div>
        <img src="data:image/png;base64,${base64Image}" class="captured-image" alt="Property Report Preview" />
      </div>
    </body>
    </html>
  `;
};

// Function to download multi-page captured PDF
export const downloadMultiPageCapturedPDF = async (page1Ref, page2Ref, page3Ref, project) => {
  try {
    console.log('🚀 Starting multi-page captured PDF download...');
    
    const result = await captureAllPagesToPDF(page1Ref, page2Ref, page3Ref, project);
    
    // Automatically open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Save PDF to Downloads',
        UTI: 'com.adobe.pdf',
      });
      
      return {
        ...result,
        location: 'Ready to save via sharing dialog'
      };
    } else {
      return {
        ...result,
        location: 'Saved to app directory'
      };
    }
  } catch (error) {
    console.error('❌ Multi-page captured PDF download failed:', error);
    throw error;
  }
};

// Function to share multi-page captured PDF
export const shareMultiPageCapturedPDF = async (page1Ref, page2Ref, page3Ref, project) => {
  try {
    console.log('🚀 Starting multi-page captured PDF sharing...');
    
    const result = await captureAllPagesToPDF(page1Ref, page2Ref, page3Ref, project);
    
    // Open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share PDF Report',
        UTI: 'com.adobe.pdf',
      });
    }
    
    return {
      ...result,
      location: 'Shared via dialog'
    };
  } catch (error) {
    console.error('❌ Multi-page captured PDF sharing failed:', error);
    throw error;
  }
};

// Function to download captured PDF (single page fallback)
export const downloadCapturedPDF = async (previewRef, project) => {
  try {
    console.log('🚀 Starting captured PDF download...');
    
    const result = await capturePreviewToPDF(previewRef, project);
    
    // Automatically open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Save PDF to Downloads',
        UTI: 'com.adobe.pdf',
      });
      
      return {
        ...result,
        location: 'Ready to save via sharing dialog'
      };
    } else {
      return {
        ...result,
        location: 'Saved to app directory'
      };
    }
  } catch (error) {
    console.error('❌ Captured PDF download failed:', error);
    throw error;
  }
};

// Function to share captured PDF (single page fallback)
export const shareCapturedPDF = async (previewRef, project) => {
  try {
    console.log('🚀 Starting captured PDF sharing...');
    
    const result = await capturePreviewToPDF(previewRef, project);
    
    // Open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share PDF Report',
        UTI: 'com.adobe.pdf',
      });
    }
    
    return {
      ...result,
      location: 'Shared via dialog'
    };
  } catch (error) {
    console.error('❌ Captured PDF sharing failed:', error);
    throw error;
  }
};

// Function to download sequential captured PDF
export const downloadSequentialCapturedPDF = async (captureFunction, project, formatConfig) => {
  try {
    console.log('🚀 Starting sequential captured PDF download with format:', formatConfig?.name);
    
    const result = await createSequentialCapturedPDF(captureFunction, project, formatConfig);
    
    // Automatically open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Save PDF to Downloads',
        UTI: 'com.adobe.pdf',
      });
      
      return {
        ...result,
        location: 'Ready to save via sharing dialog'
      };
    } else {
      return {
        ...result,
        location: 'Saved to app directory'
      };
    }
  } catch (error) {
    console.error('❌ Sequential captured PDF download failed:', error);
    throw error;
  }
};

// Function to share sequential captured PDF
export const shareSequentialCapturedPDF = async (captureFunction, project) => {
  try {
    console.log('🚀 Starting sequential captured PDF sharing...');
    
    const result = await createSequentialCapturedPDF(captureFunction, project);
    
    // Open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share PDF Report',
        UTI: 'com.adobe.pdf',
      });
    }
    
    return {
      ...result,
      location: 'Shared via dialog'
    };
  } catch (error) {
    console.error('❌ Sequential captured PDF sharing failed:', error);
    throw error;
  }
};

// Function to create PDF from sequential captures with adaptive format
const createSequentialCapturedPDF = async (captureFunction, project, formatConfig) => {
  try {
    console.log('🚀 Starting sequential PDF creation with format:', formatConfig?.name || 'A4');
    
    // Capture all pages using the provided function with format config
    const pageUris = await captureFunction(formatConfig);
    
    if (!pageUris || pageUris.length !== 3) {
      throw new Error('Failed to capture all 3 pages');
    }
    
    console.log('✅ All pages captured, creating adaptive PDF...');
    
    // Read all images as base64
    const [page1Base64, page2Base64, page3Base64] = await Promise.all([
      FileSystem.readAsStringAsync(pageUris[0], { encoding: FileSystem.EncodingType.Base64 }),
      FileSystem.readAsStringAsync(pageUris[1], { encoding: FileSystem.EncodingType.Base64 }),
      FileSystem.readAsStringAsync(pageUris[2], { encoding: FileSystem.EncodingType.Base64 })
    ]);
    
    // Create HTML with all three captured images as separate pages with adaptive sizing
    const htmlContent = createAdaptiveMultiPagePdfFromImages(page1Base64, page2Base64, page3Base64, project, formatConfig);
    
    // Generate PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });
    
    // Create user-friendly filename with format info
    const projectName = project?.projectName?.replace(/[^a-zA-Z0-9\s]/g, '') || 'Project';
    const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const formatName = formatConfig?.id || 'A4';
    const fileName = `${projectName} Property Report ${formatName} ${timestamp}.pdf`;
    
    // Save to permanent location
    const permanentUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.moveAsync({
      from: uri,
      to: permanentUri,
    });
    
    console.log('✅ Adaptive PDF created:', fileName);
    
    // Clean up temporary images
    try {
      await Promise.all(pageUris.map(uri => FileSystem.deleteAsync(uri)));
    } catch (cleanupError) {
      console.log('Cleanup warning:', cleanupError);
    }
    
    return {
      uri: permanentUri,
      filename: fileName,
    };
  } catch (error) {
    console.error('❌ Sequential PDF creation failed:', error);
    throw error;
  }
};

// Create adaptive HTML template with three captured images as separate pages
const createAdaptiveMultiPagePdfFromImages = (page1Base64, page2Base64, page3Base64, project, formatConfig) => {
  const format = formatConfig || { id: 'A4', width: 210, height: 297 };
  
  // Convert pixels to mm for CSS (assuming 96 DPI)
  const pageWidthMm = format.id === 'A4' ? 210 : 
                      format.id === 'Letter' ? 216 : 
                      format.id === 'Legal' ? 216 : 
                      format.id === 'A3' ? 297 : 
                      format.id === 'Tabloid' ? 279 : 210;
                      
  const pageHeightMm = format.id === 'A4' ? 297 : 
                       format.id === 'Letter' ? 279 : 
                       format.id === 'Legal' ? 356 : 
                       format.id === 'A3' ? 420 : 
                       format.id === 'Tabloid' ? 432 : 297;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #181A20;
          color: #FFFFFF;
        }
        
        .page {
          width: ${pageWidthMm}mm;
          height: ${pageHeightMm}mm;
          background-color: #181A20;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          page-break-after: always;
          padding: 6mm;
          position: relative;
          overflow: hidden;
        }
        
        .page:last-child {
          page-break-after: avoid;
        }
        
        .captured-image {
          width: 100%;
          height: auto;
          max-height: ${pageHeightMm - 20}mm;
          object-fit: contain;
          object-position: top center;
          border-radius: 2px;
        }
        
        .page-header {
          position: absolute;
          top: 2mm;
          left: 6mm;
          right: 6mm;
          text-align: center;
          z-index: 10;
          background-color: rgba(24, 26, 32, 0.95);
          padding: 2px 6px;
          border-radius: 3px;
          backdrop-filter: blur(4px);
        }
        
        .page-title {
          font-size: 9px;
          font-weight: bold;
          color: #F1FE74;
          margin-bottom: 1px;
        }
        
        .page-subtitle {
          font-size: 7px;
          color: #9CA3AF;
        }
        
        .image-container {
          width: 100%;
          height: ${pageHeightMm - 16}mm;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          margin-top: 6mm;
        }
        
        .format-info {
          position: absolute;
          bottom: 2mm;
          right: 6mm;
          font-size: 6px;
          color: #555;
          background-color: rgba(255, 255, 255, 0.1);
          padding: 1px 3px;
          border-radius: 2px;
        }
        
        @media print {
          body { 
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          
          .page {
            width: ${pageWidthMm}mm;
            height: ${pageHeightMm}mm;
            break-inside: avoid;
          }
          
          .captured-image {
            max-height: ${pageHeightMm - 20}mm;
          }
        }
      </style>
    </head>
    <body>
      <!-- Page 1: Disclaimer -->
      <div class="page">
        <div class="page-header">
          <div class="page-title">Disclaimer</div>
          <div class="page-subtitle">${project?.projectName || 'Property Report'} - Page 1 of 3</div>
        </div>
        <div class="image-container">
          <img src="data:image/png;base64,${page1Base64}" class="captured-image" alt="Disclaimer Page" />
        </div>
        <div class="format-info">${format.id} Format</div>
      </div>
      
      <!-- Page 2: Property Report -->
      <div class="page">
        <div class="page-header">
          <div class="page-title">Property Report</div>
          <div class="page-subtitle">${project?.projectName || 'Property Report'} - Page 2 of 3</div>
        </div>
        <div class="image-container">
          <img src="data:image/png;base64,${page2Base64}" class="captured-image" alt="Property Report Page" />
        </div>
        <div class="format-info">${format.id} Format</div>
      </div>
      
      <!-- Page 3: Payment Timeline -->
      <div class="page">
        <div class="page-header">
          <div class="page-title">Payment Timeline</div>
          <div class="page-subtitle">${project?.projectName || 'Property Report'} - Page 3 of 3</div>
        </div>
        <div class="image-container">
          <img src="data:image/png;base64,${page3Base64}" class="captured-image" alt="Payment Timeline Page" />
        </div>
        <div class="format-info">${format.id} Format</div>
      </div>
    </body>
    </html>
  `;
};