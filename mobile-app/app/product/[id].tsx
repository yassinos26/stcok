import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { productsAPI } from '../../src/services/api';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await productsAPI.getById(Number(id));
      setProduct(response.data.data);
    } catch (error) {
      Alert.alert('Error', 'Product not found');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await productsAPI.delete(Number(id));
              router.back();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to delete');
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!product) return null;

  const stockColor = getStockStatusColor(product.stock_status);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Product Header */}
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.productIcon}>
            <Ionicons name="cube" size={48} color={COLORS.secondary} />
          </View>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productSku}>SKU: {product.sku || 'N/A'}</Text>
          <View style={[styles.stockBadge, { backgroundColor: stockColor + '30' }]}>
            <View style={[styles.stockDot, { backgroundColor: stockColor }]} />
            <Text style={[styles.stockBadgeText, { color: stockColor }]}>
              {product.stock_status === 'out_of_stock' ? 'Out of Stock' :
               product.stock_status === 'low_stock' ? 'Low Stock' : 'In Stock'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Quantity Card */}
        <View style={styles.quantityCard}>
          <View style={styles.quantityItem}>
            <Text style={styles.quantityLabel}>Current Stock</Text>
            <Text style={[styles.quantityValue, { color: stockColor }]}>{product.quantity}</Text>
            <Text style={styles.quantityUnit}>{product.unit || 'pcs'}</Text>
          </View>
          <View style={styles.quantityDivider} />
          <View style={styles.quantityItem}>
            <Text style={styles.quantityLabel}>Min Stock</Text>
            <Text style={styles.quantityValue}>{product.min_quantity}</Text>
            <Text style={styles.quantityUnit}>{product.unit || 'pcs'}</Text>
          </View>
          <View style={styles.quantityDivider} />
          <View style={styles.quantityItem}>
            <Text style={styles.quantityLabel}>Max Stock</Text>
            <Text style={styles.quantityValue}>{product.max_quantity}</Text>
            <Text style={styles.quantityUnit}>{product.unit || 'pcs'}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.success }]}
            onPress={() => router.push({ pathname: '/stock/entry', params: { product_id: product.id, product_name: product.name } })}
          >
            <Ionicons name="arrow-down-circle" size={20} color={COLORS.white} />
            <Text style={styles.actionBtnText}>Stock IN</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.danger }]}
            onPress={() => router.push({ pathname: '/stock/exit', params: { product_id: product.id, product_name: product.name } })}
          >
            <Ionicons name="arrow-up-circle" size={20} color={COLORS.white} />
            <Text style={styles.actionBtnText}>Stock OUT</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.primary }]}
            onPress={() => router.push({ pathname: '/product/edit', params: { id: product.id } })}
          >
            <Ionicons name="create-outline" size={20} color={COLORS.white} />
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Product Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Product Information</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>{product.category_name || 'Uncategorized'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Barcode</Text>
            <Text style={styles.detailValue}>{product.barcode || 'N/A'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{product.location || 'N/A'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Unit</Text>
            <Text style={styles.detailValue}>{product.unit || 'pcs'}</Text>
          </View>
          {product.description && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Description</Text>
              <Text style={styles.detailValue}>{product.description}</Text>
            </View>
          )}
        </View>

        {/* Pricing */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Pricing</Text>
          <View style={styles.priceRow}>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Purchase Price</Text>
              <Text style={styles.purchasePrice}>${product.purchase_price}</Text>
            </View>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Sale Price</Text>
              <Text style={styles.salePrice}>${product.sale_price}</Text>
            </View>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Stock Value</Text>
              <Text style={styles.stockValue}>
                ${(product.quantity * product.purchase_price).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        {product.recent_transactions && product.recent_transactions.length > 0 && (
          <View style={styles.detailsCard}>
            <Text style={styles.cardTitle}>Recent Transactions</Text>
            {product.recent_transactions.map((tx: any, index: number) => (
              <View key={index} style={styles.txItem}>
                <View style={[styles.txIcon, {
                  backgroundColor: tx.type === 'IN' ? COLORS.successLight : COLORS.dangerLight
                }]}>
                  <Ionicons
                    name={tx.type === 'IN' ? 'arrow-down' : 'arrow-up'}
                    size={14}
                    color={tx.type === 'IN' ? COLORS.success : COLORS.danger}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txType}>{tx.type === 'IN' ? 'Stock Entry' : 'Stock Exit'}</Text>
                  <Text style={styles.txDate}>{new Date(tx.created_at).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.txQty, { color: tx.type === 'IN' ? COLORS.success : COLORS.danger }]}>
                  {tx.type === 'IN' ? '+' : '-'}{tx.quantity}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Delete Button */}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          <Text style={styles.deleteButtonText}>Delete Product</Text>
        </TouchableOpacity>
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
  header: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxxl,
    paddingHorizontal: SPACING.xl,
  },
  headerContent: {
    alignItems: 'center',
  },
  productIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  productName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  productSku: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.md,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockBadgeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
  },
  content: {
    padding: SPACING.xl,
    marginTop: -SPACING.xl,
  },
  quantityCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  quantityItem: {
    alignItems: 'center',
  },
  quantityLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  quantityValue: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  quantityUnit: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  quantityDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  actionBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONTS.sizes.sm,
  },
  detailsCard: {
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
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  detailLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    flex: 1,
  },
  detailValue: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  priceItem: {
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  purchasePrice: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  salePrice: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.success,
  },
  stockValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.primary,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  txIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  txInfo: {
    flex: 1,
  },
  txType: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  txDate: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  txQty: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    marginBottom: SPACING.xxxl,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: FONTS.sizes.md,
  },
});
