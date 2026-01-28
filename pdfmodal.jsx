import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  Modal, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropertyPdf from './pdf/PropertyPdf'; // Keep the original preview component
import generateProjectPDF, { downloadProjectPDF, testFunction } from '../utils/pdfGeneratorNew';
import { downloadCapturedPDF, downloadSequentialCapturedPDF } from '../utils/pdfGeneratorCapture';

// Test the import
console.log('✅ Testing import:', testFunction());
console.log('✅ Testing generateProjectPDF:', typeof generateProjectPDF);

const PdfModal = ({ visible, onClose, project, projectDetails }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfFormat, setPdfFormat] = useState('A4'); // PDF format selection
  const [showFormatDropdown, setShowFormatDropdown] = useState(false);

  // PDF format options
  const pdfFormats = [
    { id: 'A4', name: 'A4 (210×297mm)', width: 794, height: 1123 },
    { id: 'Letter', name: 'Letter (8.5×11")', width: 816, height: 1056 },
    { id: 'Legal', name: 'Legal (8.5×14")', width: 816, height: 1344 },
    { id: 'A3', name: 'A3 (297×420mm)', width: 1123, height: 1587 },
    { id: 'Tabloid', name: 'Tabloid (11×17")', width: 1056, height: 1632 },
  ];

  const handleFormatSelect = (format) => {
    setPdfFormat(format.id);
    setShowFormatDropdown(false);
    console.log('📄 PDF format changed to:', format.name);
  };

  const handleDownloadPDF = async () => {
    try {
      setIsDownloading(true);
      console.log('Starting PDF download with format:', pdfFormat);
      
      // Always use HTML mode for reliable PDF generation
      const selectedFormat = pdfFormats.find(f => f.id === pdfFormat);
      const result = await downloadProjectPDF(project, projectDetails, selectedFormat);
      console.log('PDF downloaded (HTML):', result);
      
      if (result.location === 'Ready to save via sharing dialog') {
        Alert.alert(
          'Download Ready! 📥', 
          `${result.filename}\n\n📄 Contains all 3 pages: Disclaimer, Property Report, and Payment Timeline\n\n📤 Choose "Save to Files" or "Downloads" from the sharing options to save your PDF.\n\n💡 Tip: Look for the Files app or Downloads folder option.`,
          [{ text: 'Got it!' }]
        );
      } else if (result.location === 'Downloads folder') {
        Alert.alert(
          'Download Complete! 📥', 
          `${result.filename}\n\n✅ Saved to Downloads folder\n\n📁 You can find it in:\n• Files app → Downloads\n• Any file manager app`,
          [{ text: 'Great!' }]
        );
      } else {
        Alert.alert(
          'Download Ready 📄', 
          `${result.filename}\n\n📤 Please choose where to save your PDF from the sharing options.`,
          [{ text: 'OK' }]
        );
      }
      
    } catch (error) {
      console.error('PDF download error:', error);
      Alert.alert(
        'Download Error', 
        `Failed to download PDF: ${error.message || 'Unknown error'}\n\n💡 Please try again.`,
        [{ text: 'OK' }]
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F1115" />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>PDF Preview</Text>
            <View style={styles.controlsRow}>
              {/* PDF Format Selector */}
              <View style={styles.formatSelector}>
                <TouchableOpacity 
                  style={styles.formatButton}
                  onPress={() => setShowFormatDropdown(!showFormatDropdown)}
                >
                  <Text style={styles.formatText}>{pdfFormat} Format</Text>
                  <Ionicons 
                    name={showFormatDropdown ? "chevron-up" : "chevron-down"} 
                    size={16} 
                    color="#9CA3AF" 
                  />
                </TouchableOpacity>
                
                {showFormatDropdown && (
                  <View style={styles.formatDropdown}>
                    {pdfFormats.map((format) => (
                      <TouchableOpacity
                        key={format.id}
                        style={[
                          styles.formatOption,
                          pdfFormat === format.id && styles.formatOptionSelected
                        ]}
                        onPress={() => handleFormatSelect(format)}
                      >
                        <Text style={[
                          styles.formatOptionText,
                          pdfFormat === format.id && styles.formatOptionTextSelected
                        ]}>
                          {format.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>
          
          {/* Download Button */}
          <TouchableOpacity 
            style={[styles.downloadButton, isDownloading && styles.downloadButtonDisabled]} 
            onPress={handleDownloadPDF}
            disabled={isDownloading}
            activeOpacity={0.7}
          >
            <View style={styles.downloadButtonContent}>
              {isDownloading ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" style={styles.loadingIcon} />
                  <Text style={styles.downloadButtonText}>Downloading...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="download" size={20} color="#FFFFFF" style={styles.downloadIcon} />
                  <Text style={styles.downloadButtonText}>Download</Text>
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* PDF Preview Content */}
        <View style={{ flex: 1 }}>
          <PropertyPdf 
            project={project} 
            projectDetails={projectDetails} 
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#181A20',
    borderBottomWidth: 1,
    borderBottomColor: '#27292D',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#27292D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formatSelector: {
    position: 'relative',
  },
  formatButton: {
    backgroundColor: '#27292D',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3A3D45',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  formatText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  formatDropdown: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    backgroundColor: '#27292D',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3A3D45',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 1000,
    minWidth: 180,
  },
  formatOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3D45',
  },
  formatOptionSelected: {
    backgroundColor: '#FF6B00',
  },
  formatOptionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  formatOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  downloadButton: {
    backgroundColor: '#FF6B00',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 100,
    shadowColor: '#FF6B00',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  downloadButtonDisabled: {
    opacity: 0.7,
    shadowOpacity: 0.1,
  },
  downloadButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadIcon: {
    marginRight: 8,
  },
  loadingIcon: {
    marginRight: 8,
  },
  downloadButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default PdfModal;