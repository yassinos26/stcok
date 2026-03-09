import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { dashboardAPI } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DashboardData {
  summary: {
    total_products: number;
    low_stock_count: number;
    out_of_stock_count: number;
    total_stock_value: number;
    total_sale_value: number;
    entries_today: number;
    exits_today: number;
    qty_in_today: number;
    qty_out_today: number;
  };
  low_stock_products: any[];
  recent_transactions: any[];
  monthly_movement: any[];
  category_distribution: any[];
}

export default function DashboardScreen() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuthStore();

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await dashboardAPI.getSummary();
      setData(response.data.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const formatCurrency = (value: number) => {
    return `$${Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const quickActions = [
    { icon: 'add-circle', label: 'Add Product', color: COLORS.primary, route: '/product/add' },
    { icon: 'scan', label: 'Scan', color: COLORS.info, route: '/scanner' },
    { icon: 'arrow-down-circle', label: 'Stock IN', color: COLORS.success, route: '/stock/entry' },
    { icon: 'arrow-up-circle', label: 'Stock OUT', color: COLORS.danger, route: '/stock/exit' },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  const chartData = {
    labels: data?.monthly_movement?.map(m => m.month_label?.split(' ')[0] || '') || [],
    datasets: [
      {
        data: data?.monthly_movement?.map(m => Number(m.stock_in) || 0) || [0],
        color: () => COLORS.success,
        strokeWidth: 2,
      },
      {
        data: data?.monthly_movement?.map(m => Number(m.stock_out) || 0) || [0],
        color: () => COLORS.danger,
        strokeWidth: 2,
      },
    ],
    legend: ['Stock IN', 'Stock OUT'],
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
    >
      {/* Welcome Header */}
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.first_name || user?.username} 👋</Text>
          </View>
          <View style={styles.headerBadge}>
            <Ionicons name="notifications-outline" size={24} color={COLORS.white} />
            {(data?.summary?.low_stock_count || 0) > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{data?.summary?.low_stock_count}</Text>
              </View>
            )}
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: COLORS.primary }]}
            onPress={() => router.push('/(tabs)/products')}
          >
            <View style={[styles.statIcon, { backgroundColor: COLORS.infoLight }]}>
              <Ionicons name="cube" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.statValue}>{data?.summary?.total_products || 0}</Text>
            <Text style={styles.statLabel}>Total Products</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: COLORS.warning }]}
            onPress={() => router.push({ pathname: '/(tabs)/products', params: { filter: 'low' } })}
          >
            <View style={[styles.statIcon, { backgroundColor: COLORS.warningLight }]}>
              <Ionicons name="warning" size={24} color={COLORS.warning} />
            </View>
            <Text style={[styles.statValue, { color: COLORS.warning }]}>
              {data?.summary?.low_stock_count || 0}
            </Text>
            <Text style={styles.statLabel}>Low Stock</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: COLORS.success }]}
          >
            <View style={[styles.statIcon, { backgroundColor: COLORS.successLight }]}>
              <Ionicons name="trending-up" size={24} color={COLORS.success} />
            </View>
            <Text style={[styles.statValue, { color: COLORS.success }]}>
              {data?.summary?.qty_in_today || 0}
            </Text>
            <Text style={styles.statLabel}>In Today</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: COLORS.danger }]}
          >
            <View style={[styles.statIcon, { backgroundColor: COLORS.dangerLight }]}>
              <Ionicons name="trending-down" size={24} color={COLORS.danger} />
            </View>
            <Text style={[styles.statValue, { color: COLORS.danger }]}>
              {data?.summary?.qty_out_today || 0}
            </Text>
            <Text style={styles.statLabel}>Out Today</Text>
          </TouchableOpacity>
        </View>

        {/* Stock Value Card */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          style={styles.valueCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.valueCardContent}>
            <View>
              <Text style={styles.valueCardLabel}>Total Stock Value</Text>
              <Text style={styles.valueCardAmount}>
                {formatCurrency(data?.summary?.total_stock_value || 0)}
              </Text>
            </View>
            <View style={styles.valueCardRight}>
              <Text style={styles.valueCardLabel}>Sale Value</Text>
              <Text style={styles.valueCardSale}>
                {formatCurrency(data?.summary?.total_sale_value || 0)}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickActionButton}
                onPress={() => router.push(action.route as any)}
                activeOpacity={0.7}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                  <Ionicons name={action.icon as any} size={28} color={action.color} />
                </View>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Monthly Chart */}
        {data?.monthly_movement && data.monthly_movement.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Stock Movement (6 Months)</Text>
            <View style={styles.chartContainer}>
              <LineChart
                data={chartData}
                width={SCREEN_WIDTH - SPACING.xl * 2 - SPACING.xl}
                height={200}
                chartConfig={{
                  backgroundColor: COLORS.white,
                  backgroundGradientFrom: COLORS.white,
                  backgroundGradientTo: COLORS.white,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(30, 58, 95, ${opacity})`,
                  labelColor: () => COLORS.textSecondary,
                  style: { borderRadius: BORDER_RADIUS.md },
                  propsForDots: { r: '4', strokeWidth: '2' },
                }}
                bezier
                style={styles.chart}
              />
            </View>
          </View>
        )}

        {/* Low Stock Alert */}
        {data?.low_stock_products && data.low_stock_products.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⚠️ Low Stock Alert</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/products')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {data.low_stock_products.slice(0, 5).map((product: any) => (
              <TouchableOpacity
                key={product.id}
                style={styles.lowStockItem}
                onPress={() => router.push(`/product/${product.id}`)}
              >
                <View style={styles.lowStockLeft}>
                  <View style={[styles.lowStockDot, {
                    backgroundColor: product.quantity === 0 ? COLORS.danger : COLORS.warning
                  }]} />
                  <View>
                    <Text style={styles.lowStockName} numberOfLines={1}>{product.name}</Text>
                    <Text style={styles.lowStockSku}>{product.sku || 'No SKU'}</Text>
                  </View>
                </View>
                <View style={styles.lowStockRight}>
                  <Text style={[styles.lowStockQty, {
                    color: product.quantity === 0 ? COLORS.danger : COLORS.warning
                  }]}>
                    {product.quantity}
                  </Text>
                  <Text style={styles.lowStockMin}>/ {product.min_quantity} min</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Transactions */}
        {data?.recent_transactions && data.recent_transactions.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {data.recent_transactions.slice(0, 5).map((tx: any, index: number) => (
              <View key={index} style={styles.transactionItem}>
                <View style={[styles.txIcon, {
                  backgroundColor: tx.type === 'IN' ? COLORS.successLight : COLORS.dangerLight
                }]}>
                  <Ionicons
                    name={tx.type === 'IN' ? 'arrow-down' : 'arrow-up'}
                    size={16}
                    color={tx.type === 'IN' ? COLORS.success : COLORS.danger}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txProduct} numberOfLines={1}>{tx.product_name}</Text>
                  <Text style={styles.txMeta}>{tx.counterpart || 'N/A'} • {tx.username}</Text>
                </View>
                <View style={styles.txRight}>
                  <Text style={[styles.txQty, {
                    color: tx.type === 'IN' ? COLORS.success : COLORS.danger
                  }]}>
                    {tx.type === 'IN' ? '+' : '-'}{tx.quantity}
                  </Text>
                  <Text style={styles.txDate}>
                    {new Date(tx.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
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
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  headerGradient: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FONTS.sizes.md,
  },
  userName: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
  },
  headerBadge: {
    position: 'relative',
    padding: SPACING.sm,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  content: {
    padding: SPACING.xl,
    marginTop: -SPACING.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    ...SHADOWS.sm,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  valueCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
    ...SHADOWS.md,
  },
  valueCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valueCardLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  valueCardAmount: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
  },
  valueCardRight: {
    alignItems: 'flex-end',
  },
  valueCardSale: {
    color: COLORS.secondary,
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
  },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  seeAll: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  quickActionLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  chartContainer: {
    alignItems: 'center',
    marginTop: -SPACING.sm,
  },
  chart: {
    borderRadius: BORDER_RADIUS.md,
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
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    maxWidth: 180,
  },
  lowStockSku: {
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
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  txInfo: {
    flex: 1,
  },
  txProduct: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  txMeta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txQty: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  txDate: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
});
