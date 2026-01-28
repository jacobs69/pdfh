import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy'; // ✅ Use legacy API to avoid deprecation warnings

// Test function
export const testFunction = () => {
  console.log('✅ Test function is working!');
  return 'Test successful';
};

// ✅ Improved download function using legacy API (no deprecation warnings)
export const downloadPdf = async (html) => {
  try {
    const { uri } = await Print.printToFileAsync({ html });
    const newPath = FileSystem.documentDirectory + `Report_${Date.now()}.pdf`;
    
    // ✅ Use moveAsync from legacy API
    await FileSystem.moveAsync({
      from: uri,
      to: newPath,
    });
    
    // ✅ Share / Save
    await Sharing.shareAsync(newPath, {
      mimeType: "application/pdf",
      dialogTitle: "Download PDF",
      UTI: "com.adobe.pdf",
    });
    
    return newPath;
  } catch (err) {
    console.log("PDF Download Error:", err);
    throw err;
  }
};

// HTML template for PDF generation using expo-print
const createPdfHtml = (project, projectDetails, formatConfig) => {
  const currentDate = new Date().toLocaleDateString('en-GB');
  const format = formatConfig || { id: 'A4' };
  
  // Set page dimensions based on format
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
          line-height: 1.4;
        }
        
        .page {
          width: ${pageWidthMm}mm;
          min-height: ${pageHeightMm}mm;
          padding: 24px;
          page-break-after: always;
          background-color: #181A20;
        }
        
        .page:last-child {
          page-break-after: avoid;
        }
        
        .format-info {
          position: absolute;
          bottom: 5mm;
          right: 5mm;
          font-size: 8px;
          color: #555;
          background-color: rgba(255, 255, 255, 0.1);
          padding: 2px 4px;
          border-radius: 2px;
        }
        
        /* Page 1 - Disclaimer Styles */
        .center-block {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-height: 60vh;
          text-align: center;
        }
        
        .logo-placeholder {
          width: 130px;
          height: 130px;
          border-radius: 50%;
          background-color: #FF6B00;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 20px;
          font-size: 24px;
          font-weight: bold;
          color: #FFFFFF;
        }
        
        .person-card {
          background-color: #555C72;
          border-radius: 16px;
          padding: 20px;
          margin-top: 30px;
          display: flex;
          align-items: center;
          width: 95%;
          max-width: 360px;
          min-height: 140px;
        }
        
        .person-image {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background-color: #FF6B00;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-right: 16px;
          font-size: 20px;
          font-weight: bold;
          color: #FFFFFF;
        }
        
        .person-name {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 6px;
        }
        
        .person-email {
          font-size: 14px;
          color: #FFFFFF;
        }
        
        .disclaimer-block {
          margin-top: 40px;
        }
        
        .disclaimer-title {
          font-size: 24px;
          color: rgba(255, 255, 255, 0.75);
          margin-bottom: 10px;
        }
        
        .disclaimer-text {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.75);
          line-height: 1.5;
        }
        
        /* Page 2 - Property Report Styles */
        .header-gradient {
          background: rgba(255, 255, 255, 0.1);
          padding: 16px 20px;
          margin: -24px -24px 20px -24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .header-title {
          font-size: 20px;
          font-weight: bold;
        }
        
        .header-sub {
          font-size: 10px;
          color: #9CA3AF;
          margin-top: 4px;
        }
        
        .logo-container {
          display: flex;
          align-items: center;
        }
        
        .logo-circle {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background-color: #FF6B00;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-right: 6px;
          font-size: 12px;
          font-weight: bold;
        }
        
        .logo-text {
          font-size: 14px;
          font-weight: bold;
        }
        
        .property-name {
          color: #F1FE74;
          font-size: 22px;
          font-weight: bold;
          text-align: center;
          margin-bottom: 4px;
        }
        
        .builder {
          color: #9CA3AF;
          font-size: 13px;
          text-align: center;
          margin-bottom: 16px;
        }
        
        .price-container {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 30px;
        }
        
        .dirham-symbol {
          font-size: 26px;
          font-weight: bold;
          margin-right: 8px;
        }
        
        .price {
          font-size: 26px;
          font-weight: bold;
        }
        
        .rating-row {
          display: flex;
          align-items: center;
          margin-bottom: 30px;
        }
        
        .rating-container {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          border: 4px solid #F1FE74;
          background-color: #0F1115;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-right: 16px;
          font-size: 16px;
          font-weight: bold;
        }
        
        .rating-desc {
          font-size: 13px;
          color: #F5F5F5;
          flex: 1;
        }
        
        .section-title {
          font-size: 20px;
          font-weight: bold;
          margin-bottom: 16px;
        }
        
        .details-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        
        .detail-item {
          text-align: center;
          flex: 1;
        }
        
        .detail-value {
          font-size: 14px;
          font-weight: bold;
          margin-bottom: 6px;
        }
        
        .detail-sub {
          font-size: 14px;
        }
        
        .card {
          background-color: #27292D;
          border-radius: 14px;
          padding: 16px;
        }
        
        .exit-tabs {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        
        .exit-tab {
          font-size: 13px;
          font-weight: bold;
        }
        
        .exit-tab-active {
          color: #F1FE74;
        }
        
        .table {
          border-top: 1px solid #2A2E35;
        }
        
        .table-row {
          display: flex;
          padding: 14px 0;
          border-bottom: 1px solid #2A2E35;
        }
        
        .table-row:last-child {
          border-bottom: none;
        }
        
        .table-left {
          flex: 1.4;
        }
        
        .table-col {
          flex: 1.3;
          text-align: right;
        }
        
        .percent {
          color: rgba(255, 255, 255, 0.75);
          font-size: 14px;
        }
        
        .amount {
          font-size: 14px;
          margin-top: 4px;
        }
        
        /* Page 3 - Payment Timeline Styles */
        .title {
          font-size: 22px;
          font-weight: bold;
          text-align: center;
          margin-bottom: 30px;
        }
        
        .legend-row {
          display: flex;
          justify-content: center;
          margin-bottom: 24px;
        }
        
        .legend-item {
          display: flex;
          align-items: center;
          margin: 0 10px;
        }
        
        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          margin-right: 6px;
        }
        
        .legend-text {
          font-size: 12px;
          color: rgba(245, 245, 245, 0.75);
        }
        
        .timeline-header {
          display: flex;
          padding-bottom: 10px;
          border-bottom: 1px solid #1E2128;
          margin-bottom: 10px;
        }
        
        .timeline-header-text {
          font-size: 15px;
          font-weight: bold;
          color: rgba(245, 245, 245, 0.75);
        }
        
        .timeline-row {
          display: flex;
          align-items: center;
          padding: 14px 0;
        }
        
        .timeline-date {
          flex: 2;
          font-size: 13px;
          color: #C9CCD1;
        }
        
        .timeline-dot {
          width: 24px;
          text-align: center;
          margin: 0 25px;
        }
        
        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;
        }
        
        .gray-dot {
          background-color: #A3A6AD;
        }
        
        .green-dot {
          background-color: #8DFF3F;
        }
        
        .timeline-percent {
          flex: 2;
          font-size: 13px;
          color: #C9CCD1;
        }
        
        .timeline-amount {
          flex: 1;
          font-size: 13px;
          color: #C9CCD1;
          text-align: right;
        }
        
        @media print {
          body { -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <!-- Page 1: Disclaimer -->
      <div class="page">
        <div class="center-block">
          <div class="logo-placeholder">L</div>
          <div class="person-card">
            <div class="person-image">AG</div>
            <div>
              <div class="person-name">Arpit Aryan Gupta</div>
              <div class="person-email">✉ arpit@liyantis.com</div>
            </div>
          </div>
        </div>
        <div class="disclaimer-block">
          <div class="disclaimer-title">Disclaimer ℹ</div>
          <div class="disclaimer-text">
            All investment figures, estimates, and projections presented here are based on data available at the time of preparation and are subject to change due to market conditions, developer revisions, or agent assessment. Liyantis shall not be held responsible for any financial decisions made solely based on this report.
          </div>
        </div>
        <div class="format-info">${format.id} Format</div>
      </div>

      <!-- Page 2: Property Report -->
      <div class="page">
        <div class="header-gradient">
          <div>
            <div class="header-title">Property report</div>
            <div class="header-sub">generated by Arpit Aryan Gupta on ${currentDate}</div>
          </div>
          <div class="logo-container">
            <div class="logo-circle">L</div>
            <div class="logo-text">LIYANTIS</div>
          </div>
        </div>

        <div style="text-align: center; margin-bottom: 30px;">
          <div class="property-name">${project?.projectName || "The Weave"}, ${project?.location || "JVC"}</div>
          <div class="builder">by ${project?.developer || "Al Ghurair"}</div>
          <div class="price-container">
            <span class="dirham-symbol">د.إ</span>
            <span class="price">${(project?.price || 1197013).toLocaleString()}.00</span>
          </div>
        </div>

        <div class="rating-row">
          <div class="rating-container">${projectDetails?.rating || "7.5"}</div>
          <div class="rating-desc">
            The final project rating is an aggregate score calculated from all the individual parameters assessed by the agent.
          </div>
        </div>

        <div class="section-title">Property details</div>
        <div class="details-row">
          <div class="detail-item">
            <div class="detail-value">🏠 Apartment</div>
          </div>
          <div class="detail-item">
            <div class="detail-value">🛏 ${project?.bedrooms || 1}</div>
          </div>
          <div class="detail-item">
            <div class="detail-value">${project?.areaSqFt || 776} ft²</div>
            <div class="detail-sub">Area</div>
          </div>
          <div class="detail-item">
            <div class="detail-value">${Math.round((project?.price || 1197013) / (project?.areaSqFt || 776))}</div>
            <div class="detail-sub">Price/ft²</div>
          </div>
        </div>

        <div class="card">
          <div class="exit-tabs">
            <span class="exit-tab exit-tab-active">Exit Strategies</span>
            <span class="exit-tab">Moderate</span>
            <span class="exit-tab">Conservative</span>
            <span class="exit-tab">Optimistic</span>
          </div>
          <div class="table">
            <div class="table-row">
              <div class="table-left">Short Term Potential</div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.stp?.moderate?.percent || "25.46%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.stp?.moderate?.val || "137,24,000"}</div>
              </div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.stp?.conservative?.percent || "7.87%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.stp?.conservative?.val || "42,42,000"}</div>
              </div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.stp?.optimistic?.percent || "34.46%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.stp?.optimistic?.val || "185,75,000"}</div>
              </div>
            </div>
            <div class="table-row">
              <div class="table-left">Medium Term Potential</div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.mtp?.moderate?.percent || "25.46%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.mtp?.moderate?.val || "137,24,000"}</div>
              </div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.mtp?.conservative?.percent || "7.87%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.mtp?.conservative?.val || "42,42,000"}</div>
              </div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.mtp?.optimistic?.percent || "34.46%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.mtp?.optimistic?.val || "185,75,000"}</div>
              </div>
            </div>
            <div class="table-row">
              <div class="table-left">Long Term Potential</div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.ltp?.moderate?.percent || "112%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.ltp?.moderate?.val || "137,24,000"}</div>
              </div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.ltp?.conservative?.percent || "49.18%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.ltp?.conservative?.val || "42,42,000"}</div>
              </div>
              <div class="table-col">
                <div class="percent">${projectDetails?.exitStrategies?.ltp?.optimistic?.percent || "160.32%"}</div>
                <div class="amount">${projectDetails?.exitStrategies?.ltp?.optimistic?.val || "185,75,000"}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="format-info">${format.id} Format</div>
      </div>

      <!-- Page 3: Payment Timeline -->
      <div class="page">
        <div class="header-gradient">
          <div>
            <div class="header-title">Property report</div>
            <div class="header-sub">generated by Arpit Aryan Gupta on ${currentDate}</div>
          </div>
          <div class="logo-container">
            <div class="logo-circle">L</div>
            <div class="logo-text">LIYANTIS</div>
          </div>
        </div>

        <div class="title">Payment Timeline</div>

        <div class="legend-row">
          <div class="legend-item">
            <div class="legend-dot" style="background-color: #8DFF3F;"></div>
            <div class="legend-text">Flip Ready</div>
          </div>
          <div class="legend-item">
            <div class="legend-text">🔑 Handover</div>
          </div>
          <div class="legend-item">
            <div class="legend-text">🏁 Last Installment</div>
          </div>
        </div>

        <div class="timeline-header">
          <div class="timeline-header-text" style="flex: 2;">Date</div>
          <div class="timeline-header-text" style="flex: 2;">Installments%</div>
          <div class="timeline-header-text" style="flex: 1; text-align: right;">Amount</div>
        </div>

        <div class="timeline-row">
          <div class="timeline-date">Oct 25</div>
          <div class="timeline-dot"><div class="dot gray-dot"></div></div>
          <div class="timeline-percent">5%</div>
          <div class="timeline-amount">61,250</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Nov 25</div>
          <div class="timeline-dot"><div class="dot gray-dot"></div></div>
          <div class="timeline-percent">15%</div>
          <div class="timeline-amount">183,750</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Jan 26</div>
          <div class="timeline-dot"><div class="dot gray-dot"></div></div>
          <div class="timeline-percent">25%</div>
          <div class="timeline-amount">122,500</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Jan 26</div>
          <div class="timeline-dot"><div class="dot green-dot"></div></div>
          <div class="timeline-percent">35%</div>
          <div class="timeline-amount">122,500</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Jan 26</div>
          <div class="timeline-dot"><div class="dot green-dot"></div></div>
          <div class="timeline-percent">45%</div>
          <div class="timeline-amount">122,500</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Jan 26</div>
          <div class="timeline-dot"><div class="dot green-dot"></div></div>
          <div class="timeline-percent">55%</div>
          <div class="timeline-amount">122,500</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Jan 26</div>
          <div class="timeline-dot">🔑</div>
          <div class="timeline-percent">65%</div>
          <div class="timeline-amount">122,500</div>
        </div>
        <div class="timeline-row">
          <div class="timeline-date">Jan 26</div>
          <div class="timeline-dot">🏁</div>
          <div class="timeline-percent">100%</div>
          <div class="timeline-amount">122,500</div>
        </div>
        <div class="format-info">${format.id} Format</div>
      </div>
    </body>
    </html>
  `;
};

// Dynamic PDF generation and sharing function using improved expo-print approach
export const generateProjectPDF = async (project, projectDetails) => {
  try {
    console.log('🚀 Starting PDF generation for sharing...');
    
    // Use the sharing function for the main generate function
    const result = await shareProjectPDF(project, projectDetails);
    
    console.log('✅ PDF generated and shared successfully:', result);
    return result;
  } catch (error) {
    console.error('❌ PDF generation error:', error);
    throw error;
  }
};

// Function to automatically download PDF using direct file system approach (no MediaLibrary)
const downloadToPublicStorage = async (project, projectDetails, formatConfig) => {
  try {
    console.log('🚀 Starting direct download method with format:', formatConfig?.name || 'A4');
    
    // Generate HTML content with format support
    const htmlContent = createPdfHtml(project, projectDetails, formatConfig);
    
    // Create PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });
    
    // Create a user-friendly file name with format
    const projectName = project?.projectName?.replace(/[^a-zA-Z0-9\s]/g, '') || 'Project';
    const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const formatName = formatConfig?.id || 'A4';
    const fileName = `${projectName} Property Report ${formatName} ${timestamp}.pdf`;
    
    // Save to app's document directory with proper name
    const permanentUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.moveAsync({
      from: uri,
      to: permanentUri,
    });
    
    console.log('✅ PDF saved to app directory:', fileName);
    
    // Automatically open sharing dialog with "Save to Files" option
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(permanentUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Save PDF to Downloads',
        UTI: 'com.adobe.pdf',
      });
      
      return {
        uri: permanentUri,
        filename: fileName,
        location: 'Ready to save via sharing dialog'
      };
    } else {
      return {
        uri: permanentUri,
        filename: fileName,
        location: 'Saved to app directory'
      };
    }
  } catch (error) {
    console.error('❌ Direct download failed:', error);
    throw error;
  }
};

// Function to automatically download PDF to Downloads folder (simplified approach without MediaLibrary)
export const downloadProjectPDF = async (project, projectDetails, formatConfig) => {
  try {
    console.log('🚀 Starting automatic PDF download with format:', formatConfig?.name || 'A4');
    
    // Use direct file system approach (no MediaLibrary permissions needed)
    return await downloadToPublicStorage(project, projectDetails, formatConfig);
    
  } catch (error) {
    console.error('❌ Automatic download failed:', error);
    
    // Fallback to sharing if download fails
    console.log('📤 Falling back to sharing dialog...');
    return await shareProjectPDF(project, projectDetails, formatConfig);
  }
};

// Function to share PDF (opens sharing dialog)
export const shareProjectPDF = async (project, projectDetails) => {
  try {
    console.log('🚀 Starting PDF sharing...');
    
    // Generate HTML content
    const htmlContent = createPdfHtml(project, projectDetails);
    
    // Create PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });
    
    // Create a user-friendly file name
    const projectName = project?.projectName?.replace(/[^a-zA-Z0-9\s]/g, '') || 'Project';
    const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const fileName = `${projectName} Property Report ${timestamp}.pdf`;
    
    // Create a permanent file with user-friendly name
    const permanentUri = `${FileSystem.documentDirectory}${fileName}`;
    
    // Move the file to permanent location with proper name
    await FileSystem.moveAsync({
      from: uri,
      to: permanentUri,
    });
    
    console.log('✅ PDF created for sharing:', fileName);
    
    // Open sharing dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(permanentUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share PDF Report',
        UTI: 'com.adobe.pdf',
      });
    }
    
    return {
      uri: permanentUri,
      filename: fileName,
      location: 'Shared via dialog'
    };
  } catch (error) {
    console.error('❌ PDF sharing error:', error);
    throw error;
  }
};

// Default export
export default generateProjectPDF;

console.log('✅ Expo-print PDF generator loaded successfully');