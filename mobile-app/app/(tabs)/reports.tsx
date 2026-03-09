import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-chart-kit';
import { reportsAPI } from '../../src/services/api';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PERIODS = [
  { label: 'Daily', value: 'daily' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
];

export default function ReportsScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState('monthly');

  const fetchReports = async () => {
    try {
      const response = await reportsAPI.getReports({ type: period });
      setData(response.data.data);
    } catch (error) {
      console.error('Reports error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchReports();
  }, [period]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  const handleExportCSV = async () => {
    Alert.alert('Export CSV', 'CSV export feature requires file system access. Available in the full mobile app.');
  };

  const handleExportPDF = async () => {
    Alert.alert('Export PDF', 'PDF export feature requires file system access. Available in the full mobile app.');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const chartData = {
    labels: data?.daily_movement?.slice(-7).map((d: any) =>
      new Date(d.date).toLocaleDateString('en', { weekday: 'short' })
    ) || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: data?.daily_movement?.slice(-7).map((d: any) => Number(d.qty_in) || 0) || [0, 0, 0, 0, 0, 0, 0],
        color: () => COLORS.success,
      },
    ],
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
    >
      <View style={styles.content}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {PERIODS.map(p => (
            <TouchableOpacity
              key={p.value}
              style={[styles.periodButton, period === p.value && styles.periodButtonActive]}
              onPress={() => setPeriod(p.value)}
            >
              <Text style={[styles.periodButtonText, period === p.value && styles.periodButtonTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { borderLeftColor: COLORS.success }]}>
            <Ionicons name="arrow-down-circle" size={24} color={COLORS.success} />
            <Text style={[styles.summaryValue, { color: COLORS.success }]}>
              {data?.entries_summary?.total_qty_in || 0}
            </Text>
            <Text style={styles.summaryLabel}>Units IN</Text>
            <Text style={styles.summarySubLabel}>{data?.entries_summary?.total_entries || 0} entries</Text>
          </View>

          <View style={[styles.summaryCard, { borderLeftColor: COLORS.danger }]}>
            <Ionicons name="arrow-up-circle" size={24} color={COLORS.danger} />
            <Text style={[styles.summaryValue, { color: COLORS.danger }]}>
              {data?.exits_summary?.total_qty_out || 0}
            </Text>
            <Text style={styles.summaryLabel}>Units OUT</Text>
            <Text style={styles.summarySubLabel}>{data?.exits_summary?.total_exits || 0} exits</Text>
          </View>

          <View style={[styles.summaryCard, { borderLeftColor: COLORS.primary }]}>
            <Ionicons name="cash" size={24} color={COLORS.primary} />
            <Text style={[styles.summaryValue, { color: COLORS.primary }]}>
              ${Number(data?.entries_summary?.total_value_in || 0).toFixed(0)}
            </Text>
            <Text style={styles.summaryLabel}>Value IN</Text>
          </View>

          <View style={[styles.summaryCard, { borderLeftColor: COLORS.secondary }]}>
            <Ionicons name="trending-up" size={24} color={COLORS.secondary} />
            <Text style={[styles.summaryValue, { color: COLORS.secondary }]}>
              ${Number(data?.exits_summary?.total_value_out || 0).toFixed(0)}
            </Text>
            <Text style={styles.summaryLabel}>Value OUT</Text>
          </View>
        </View>

        {/* Daily Movement Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>Daily Stock Movement (7 Days)</Text>
          <BarChart
            data={chartData}
            width={SCREEN_WIDTH - SPACING.xl * 2 - SPACING.xl}
            height={180}
            chartConfig={{
              backgroundColor: COLORS.white,
              backgroundGradientFrom: COLORS.white,
              backgroundGradientTo: COLORS.white,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
              labelColor: () => COLORS.textSecondary,
            }}
            style={styles.chart}
            yAxisLabel=""
            yAxisSuffix=""
          />
        </View>

        {/* Top Products */}
        {data?.top_products && data.top_products.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Top Products by Movement</Text>
            {data.top_products.map((p: any, index: number) => (
              <View key={p.id} style={styles.topProductItem}>
                <View style={[styles.rankBadge, { backgroundColor: index < 3 ? COLORS.secondary : COLORS.border }]}>
                  <Text style={[styles.rankText, { color: index < 3 ? COLORS.white : COLORS.textSecondary }]}>
                    {index + 1}
                  </Text>
                </View>
                <View style={styles.topProductInfo}>
                  <Text style={styles.topProductName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.topProductSku}>{p.sku || 'No SKU'}</Text>
                </View>
                <View style={styles.topProductStats}>
                  <Text style={[styles.topProductIn, { color: COLORS.success }]}>+{p.qty_in}</Text>
                  <Text style={[styles.topProductOut, { color: COLORS.danger }]}>-{p.qty_out}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Low Stock Report */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>⚠️ Low Stock Report</Text>
          {data?.low_stock_report && data.low_stock_report.length > 0 ? (
            data.low_stock_report.map((p: any) => (
              <View key={p.id} style={styles.lowStockItem}>
                <View style={styles.lowStockLeft}>
                  <View style={[styles.lowStockDot, {
                    backgroundColor: p.quantity === 0 ? COLORS.danger : COLORS.warning
                  }]} />
                  <View>
                    <Text style={styles.lowStockName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.lowStockMeta}>{p.sku || 'No SKU'} • {p.location || 'N/A'}</Text>
                  </View>
                </View>
                <View style={styles.lowStockRight}>
                  <Text style={[styles.lowStockQty, {
                    color: p.quantity === 0 ? COLORS.danger : COLORS.warning
                  }]}>
                    {p.quantity}
                  </Text>
                  <Text style={styles.lowStockMin}>/ {p.min_quantity}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle" size={40} color={COLORS.success} />
              <Text style={styles.emptyStateText}>All products are well stocked!</Text>
            </View>
          )}
        </View>

        {/* Export Buttons */}
        <View style={styles.exportButtons}>
          <TouchableOpacity style={[styles.exportButton, { borderColor: COLORS.success }]} onPress={handleExportCSV}>
            <Ionicons name="document-text-outline" size={20} color={COLORS.success} />
            <Text style={[styles.exportButtonText, { color: COLORS.success }]}>Export CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.exportButton, { borderColor: COLORS.danger }]} onPress={handleExportPDF}>
            <Ionicons name="document-outline" size={20} color={COLORS.danger} />
            <Text style={[styles.exportButtonText, { color: COLORS.danger }]}>Export PDF</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  periodButtonTextActive: {
    color: COLORS.white,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    ...SHADOWS.sm,
  },
  summaryValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    marginTop: SPACING.xs,
  },
  summaryLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  summarySubLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  cardTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  chart: {
    borderRadius: BORDER_RADIUS.md,
    marginLeft: -SPACING.md,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  topProductItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  rankText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '800',
  },
  topProductInfo: {
    flex: 1,
  },
  topProductName: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  topProductSku: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  topProductStats: {
    alignItems: 'flex-end',
  },
  topProductIn: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
  },
  topProductOut: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
  },
  lowStockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  lowStockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  lowStockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  lowStockName: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
    maxWidth: 180,
  },
  lowStockMeta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  lowStockRight: {
    alignItems: 'flex-end',
  },
  lowStockQty: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  lowStockMin: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyStateText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.success,
    fontWeight: '600',
    marginTop: SPACING.sm,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  exportButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
  },
  exportButtonText: {
    fontWeight: '700',
    fontSize: FONTS.sizes.sm,
  },
});
