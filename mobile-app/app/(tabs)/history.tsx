import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { stockAPI } from '../../src/services/api';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

export default function HistoryScreen() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchHistory = useCallback(async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      const response = await stockAPI.getHistory({
        type: typeFilter as 'IN' | 'OUT' | undefined || undefined,
        page: currentPage,
        limit: 20,
      });

      const newData = response.data.data;
      if (reset) {
        setTransactions(newData);
        setPage(2);
      } else {
        setTransactions(prev => [...prev, ...newData]);
        setPage(prev => prev + 1);
      }
      setHasMore(newData.length === 20);
    } catch (error) {
      console.error('Fetch history error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [typeFilter, page]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    fetchHistory(true);
  }, [typeFilter]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory(true);
  };

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      setLoadingMore(true);
      fetchHistory();
    }
  };

  const filteredTransactions = search
    ? transactions.filter(tx => tx.product_name?.toLowerCase().includes(search.toLowerCase()))
    : transactions;

  const renderTransaction = ({ item }: { item: any }) => (
    <View style={styles.transactionCard}>
      <View style={[styles.txIcon, {
        backgroundColor: item.type === 'IN' ? COLORS.successLight : COLORS.dangerLight
      }]}>
        <Ionicons
          name={item.type === 'IN' ? 'arrow-down' : 'arrow-up'}
          size={18}
          color={item.type === 'IN' ? COLORS.success : COLORS.danger}
        />
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txProduct} numberOfLines={1}>{item.product_name}</Text>
        <Text style={styles.txMeta}>{item.sku || 'No SKU'}</Text>
        <Text style={styles.txCounterpart}>{item.counterpart || 'N/A'} • {item.username}</Text>
      </View>
      <View style={styles.txRight}>
        <Text style={[styles.txQty, {
          color: item.type === 'IN' ? COLORS.success : COLORS.danger
        }]}>
          {item.type === 'IN' ? '+' : '-'}{item.quantity}
        </Text>
        {item.total_price > 0 && (
          <Text style={styles.txPrice}>${Number(item.total_price).toFixed(2)}</Text>
        )}
        <Text style={styles.txDate}>
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
        <View style={[styles.typeBadge, {
          backgroundColor: item.type === 'IN' ? COLORS.successLight : COLORS.dangerLight
        }]}>
          <Text style={[styles.typeBadgeText, {
            color: item.type === 'IN' ? COLORS.success : COLORS.danger
          }]}>
            {item.type}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by product name..."
            placeholderTextColor={COLORS.textLight}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Type Filters */}
      <View style={styles.filterRow}>
        {[
          { label: 'All', value: '' },
          { label: '⬇️ Stock IN', value: 'IN' },
          { label: '⬆️ Stock OUT', value: 'OUT' },
        ].map(f => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterChip, typeFilter === f.value && styles.filterChipActive]}
            onPress={() => setTypeFilter(f.value)}
          >
            <Text style={[styles.filterChipText, typeFilter === f.value && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item, index) => `${item.type}-${item.id}-${index}`}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={COLORS.primary} style={{ padding: SPACING.lg }} /> : null}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="time-outline" size={60} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No transactions found</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.lg,
    paddingBottom: 20,
  },
  transactionCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  txInfo: {
    flex: 1,
  },
  txProduct: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  txMeta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  txCounterpart: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  txRight: {
    alignItems: 'flex-end',
    marginLeft: SPACING.sm,
  },
  txQty: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
  },
  txPrice: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  txDate: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
    marginTop: 2,
  },
  typeBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    marginTop: 2,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
});
