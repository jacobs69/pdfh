import React, { forwardRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PropertyReport from "./PropertyReport";
import PaymentTimeline from "./PaymentTimeline";

const { height: screenHeight } = Dimensions.get("window");

import React, { forwardRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PropertyReport from "./PropertyReport";
import PaymentTimeline from "./PaymentTimeline";

const { height: screenHeight } = Dimensions.get("window");

const ReportDisclaimer = forwardRef(({ project, projectDetails, pageOnly }, ref) => {
  // If pageOnly is specified, render only that page
  if (pageOnly === 'disclaimer') {
    console.log('🎭 Rendering disclaimer page only');
    return (
      <View style={[styles.singlePage, styles.container]} ref={ref}>
        {/* Center Logo */}
        <View style={styles.centerBlock}>
          <View style={styles.logoImage}>
            <Text style={styles.brandText}>L</Text>
          </View>
          <Text style={styles.brandText}>LIYANTIS</Text>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerBlock}>
          <View style={styles.disclaimerHeader}>
            <Text style={styles.disclaimerTitle}>Disclaimer</Text>
            <View style={styles.disclaimerIcon}>
              <Ionicons name="information-circle" size={20} color="#9CA3AF" />
            </View>
          </View>
          <Text style={styles.disclaimerText}>
            All investment figures, estimates, and projections presented here are
            based on data available at the time of preparation and are subject to
            change due to market conditions, developer revisions, or agent
            assessment. Liyantis shall not be held responsible for any financial
            decisions made solely based on this report.
          </Text>
        </View>
      </View>
    );
  }

  if (pageOnly === 'report') {
    console.log('🎭 Rendering property report page only');
    return (
      <View style={styles.singlePage} ref={ref}>
        <PropertyReport project={project} projectDetails={projectDetails} />
      </View>
    );
  }

  if (pageOnly === 'timeline') {
    console.log('🎭 Rendering payment timeline page only');
    return (
      <View style={styles.singlePage} ref={ref}>
        <PaymentTimeline project={project} projectDetails={projectDetails} />
      </View>
    );
  }

  // Default: render all pages in ScrollView (for preview)
  return (
    <ScrollView 
      style={styles.scrollContainer} 
      showsVerticalScrollIndicator={false} 
      ref={ref}
      contentContainerStyle={styles.scrollContent}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0F1115" />
      
      {/* Page 1: Disclaimer */}
      <View style={[styles.previewPage, styles.container]}>
        {/* Page Header */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageNumber}>Page 1 of 3</Text>
          <Text style={styles.pageTitle}>Disclaimer</Text>
        </View>
        
        {/* Center Logo */}
        <View style={styles.centerBlock}>
          <View style={styles.logoImage}>
            <Text style={styles.brandText}>L</Text>
          </View>
          <Text style={styles.brandText}>LIYANTIS</Text>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerBlock}>
          <View style={styles.disclaimerHeader}>
            <Text style={styles.disclaimerTitle}>Disclaimer</Text>
            <View style={styles.disclaimerIcon}>
              <Ionicons name="information-circle" size={20} color="#9CA3AF" />
            </View>
          </View>
          <Text style={styles.disclaimerText}>
            All investment figures, estimates, and projections presented here are
            based on data available at the time of preparation and are subject to
            change due to market conditions, developer revisions, or agent
            assessment. Liyantis shall not be held responsible for any financial
            decisions made solely based on this report.
          </Text>
        </View>
      </View>

      {/* Page Separator */}
      <View style={styles.pageSeparator}>
        <View style={styles.separatorLine} />
        <Text style={styles.separatorText}>Page 2</Text>
        <View style={styles.separatorLine} />
      </View>

      {/* Page 2: Property Report */}
      <View style={styles.previewPage}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageNumber}>Page 2 of 3</Text>
          <Text style={styles.pageTitle}>Property Report</Text>
        </View>
        <PropertyReport project={project} projectDetails={projectDetails} />
      </View>

      {/* Page Separator */}
      <View style={styles.pageSeparator}>
        <View style={styles.separatorLine} />
        <Text style={styles.separatorText}>Page 3</Text>
        <View style={styles.separatorLine} />
      </View>

      {/* Page 3: Payment Timeline */}
      <View style={styles.previewPage}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageNumber}>Page 3 of 3</Text>
          <Text style={styles.pageTitle}>Payment Timeline</Text>
        </View>
        <PaymentTimeline project={project} projectDetails={projectDetails} />
      </View>
    </ScrollView>
  );
});

ReportDisclaimer.displayName = 'ReportDisclaimer';

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: "#0F1115",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  page: {
    height: screenHeight,
  },
  previewPage: {
    minHeight: screenHeight * 0.85, // 85% of screen height for better fit
    backgroundColor: "#0F1115",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#27292D",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  container: {
    flex: 1,
    backgroundColor: "#0F1115",
    paddingHorizontal: 24,
  },
  centerBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FF6B00",
    justifyContent: "center",
    alignItems: "center",
  },
  brandText: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "600",
    marginTop: 18,
    letterSpacing: 2,
  },
  disclaimerBlock: {
    paddingBottom: 40,
  },
  disclaimerHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  disclaimerTitle: {
    color: "#9CA3AF",
    fontSize: 14,
    fontWeight: "500",
  },
  disclaimerIcon: {
    width: 20,
    height: 20,
    marginLeft: 6,
  },
  disclaimerText: {
    color: "#6B7280",
    fontSize: 8,
    lineHeight: 12,
  },
  singlePage: {
    minHeight: screenHeight,
    backgroundColor: '#0F1115',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  pageSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 24,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#27292D',
  },
  separatorText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#181A20',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#27292D',
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#27292D',
  },
  pageNumber: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  pageTitle: {
    color: '#F1FE74',
    fontSize: 14,
    fontWeight: '600',
  },
});
export default ReportDisclaimer;