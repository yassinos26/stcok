import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { productsAPI, categoriesAPI } from '../../src/services/api';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  min_quantity: number;
  sale_price: number;
  purchase_price: number;
  category_name: string;
  category_color: string;
  location: string;
  stock_status: string;
  image_url?: string;
}

const STOCK_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Low Stock', value: 'low' },
  { label: 'Out of Stock', value: 'out' },
  { label: 'Normal', value: 'normal' },
];

export default function ProductsScreen() {
  const params = useLocalSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState(params.filter as string || '');
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchProducts = useCallback(async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      const response = await productsAPI.getAll({
        search: search || undefined,
        category_id: selectedCategory || undefined,
        stock_status: stockFilter || undefined,
        page: currentPage,
        limit: 20,
      });

      const newProducts = response.data.data;
      const pagination = response.data.pagination;

      if (reset) {
        setProducts(newProducts);
        setPage(2);
      } else {
        setProducts(prev => [...prev, ...newProducts]);
        setPage(prev => prev + 1);
      }

      setHasMore(currentPage < pagination.pages);
    } catch (error) {
      console.error('Fetch products error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [search, selectedCategory, stockFilter, page]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    fetchProducts(true);
  }, [search, selectedCategory, stockFilter]);

  useEffect(() => {
    categoriesAPI.getAll().then(res => setCategories(res.data.data));
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts(true);
  };

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      setLoadingMore(true);
      fetchProducts();
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await productsAPI.delete(product.id);
              setProducts(prev => prev.filter(p => p.id !== product.id));
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to delete product');
            }
          },
        },
      ]
    );
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'out_of_stock': return COLORS.danger;
      case 'low_stock': return COLORS.warning;
      default: return COLORS.success;
    }
  };

  const getStockStatusLabel = (status: string) => {
    switch (status) {
      case 'out_of_stock': return 'Out of Stock';
      case 'low_stock': return 'Low Stock';
      default: return 'In Stock';
    }
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push(`/product/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.productLeft}>
        <View style={[styles.productAvatar, { backgroundColor: item.category_color + '20' || COLORS.infoLight }]}>
          <Ionicons name="cube" size={24} color={item.category_color || COLORS.primary} />
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.productSku}>{item.sku || 'No SKU'} • {item.category_name || 'Uncategorized'}</Text>
          {item.location && (
            <Text style={styles.productLocation}>
              <Ionicons name="location-outline" size={10} /> {item.location}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.productRight}>
        <Text style={[styles.productQty, { color: getStockStatusColor(item.stock_status) }]}>
          {item.quantity}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStockStatusColor(item.stock_status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStockStatusColor(item.stock_status) }]}>
            {getStockStatusLabel(item.stock_status)}
          </Text>
        </View>
        <Text style={styles.productPrice}>${item.sale_price}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products, SKU, barcode..."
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
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => router.push('/scanner')}
        >
          <Ionicons name="scan" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Stock Status Filters */}
      <View style={styles.filterRow}>
        {STOCK_FILTERS.map(filter => (
          <TouchableOpacity
            key={filter.value}
            style={[styles.filterChip, stockFilter === filter.value && styles.filterChipActive]}
            onPress={() => setStockFilter(filter.value)}
          >
            <Text style={[styles.filterChipText, stockFilter === filter.value && styles.filterChipTextActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Products List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={COLORS.primary} style={{ padding: SPACING.lg }} /> : null}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={60} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No products found</Text>
              <TouchableOpacity
                style={styles.addFirstButton}
                onPress={() => router.push('/product/add')}
              >
                <Text style={styles.addFirstButtonText}>Add First Product</Text>
              </TouchableOpacity>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/product/add')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBar: {
    flex: 1,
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
  scanButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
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
    paddingBottom: 80,
  },
  productCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  productLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  productAvatar: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  productSku: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  productLocation: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  productRight: {
    alignItems: 'flex-end',
    marginLeft: SPACING.sm,
  },
  productQty: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    marginTop: 2,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  productPrice: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
  addFirstButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  addFirstButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONTS.sizes.md,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.xl,
    backgroundColor: COLORS.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
});
