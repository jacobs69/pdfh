import React, { forwardRef } from 'react';
import { View, StyleSheet } from 'react-native';
import ReportDisclaimer from './ReportDisclaimer';

// PropertyPdf component that wraps ReportDisclaimer for PDF generation
const PropertyPdf = forwardRef(({ project, projectDetails }, ref) => {
  return (
    <View style={styles.container} ref={ref}>
      <ReportDisclaimer project={project} projectDetails={projectDetails} />
    </View>
  );
});

PropertyPdf.displayName = 'PropertyPdf';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
});

export default PropertyPdf;