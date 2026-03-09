import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { stockAPI, productsAPI } from '../../src/services/api';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

const REASONS = [
  { value: 'sale', label: 'Sale', icon: 'cart-outline' },
  { value: 'transfer', label: 'Transfer', icon: 'swap-horizontal-outline' },
  { value: 'damage', label: 'Damage', icon: 'warning-outline' },
  { value: 'expired', label: 'Expired', icon: 'time-outline' },
  { value: 'return', label: 'Return', icon: 'return-down-back-outline' },
  { value: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

export default function StockExitScreen() {
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [selectedReason, setSelectedReason] = useState('sale');

  const [form, setForm] = useState({
    quantity: '',
    unit_price: '',
    destination: '',
    notes: '',
  });

  useEffect(() => {
    if (params.product_id) {
      loadProduct(Number(params.product_id));
    }
  }, [params.product_id]);

  const loadProduct = async (id: number) => {
    try {
      const response = await productsAPI.getById(id);
      setSelectedProduct(response.data.data);
      setForm(prev => ({ ...prev, unit_price: response.data.data.sale_price?.toString() || '0' }));
    } catch (error) {
      console.error('Load product error:', error);
    }
  };

  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const response = await productsAPI.getAll({ search: query, limit: 10 });
      setSearchResults(response.data.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProduct) {
      Alert.alert('Error', 'Please select a product');
      return;
    }
    if (!form.quantity || parseInt(form.quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }
    if (parseInt(form.quantity) > selectedProduct.quantity) {
      Alert.alert(
        'Insufficient Stock',
        `Only ${selectedProduct.quantity} units available. You requested ${form.quantity}.`
      );
      return;
    }

    setLoading(true);
    try {
      await stockAPI.stockOut({
        product_id: selectedProduct.id,
        quantity: parseInt(form.quantity),
        unit_price: parseFloat(form.unit_price) || 0,
        destination: form.destination.trim() || undefined,
        reason: selectedReason,
        notes: form.notes.trim() || undefined,
      });

      Alert.alert(
        '✅ Stock Exit Recorded',
        `Successfully removed ${form.quantity} units of "${selectedProduct.name}"`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to record stock exit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <LinearGradient
        colors={[COLORS.danger, '#DC2626']}
        style={styles.header}
      >
        <View style={styles.headerIcon}>
          <Ionicons name="arrow-up-circle" size={48} color={COLORS.white} />
        </View>
        <Text style={styles.headerTitle}>Stock Exit (OUT)</Text>
        <Text style={styles.headerSubtitle}>Record outgoing inventory</Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Product Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Product</Text>

          {selectedProduct ? (
            <View style={styles.selectedProduct}>
              <View style={styles.selectedProductInfo}>
                <View style={styles.selectedProductIcon}>
                  <Ionicons name="cube" size={24} color={COLORS.primary} />
                </View>
                <View style={styles.selectedProductDetails}>
                  <Text style={styles.selectedProductName}>{selectedProduct.name}</Text>
                  <Text style={styles.selectedProductMeta}>
                    SKU: {selectedProduct.sku || 'N/A'} • Available: {selectedProduct.quantity}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setSelectedProduct(null);
                  setProductSearch('');
                }}
              >
                <Ionicons name="close-circle" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search product by name or SKU..."
                  placeholderTextColor={COLORS.textLight}
                  value={productSearch}
                  onChangeText={(text) => {
                    setProductSearch(text);
                    searchProducts(text);
                  }}
                />
                <TouchableOpacity onPress={() => router.push('/scanner')}>
                  <Ionicons name="scan" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>

              {searching && (
                <ActivityIndicator color={COLORS.primary} style={{ padding: SPACING.md }} />
              )}

              {searchResults.length > 0 && (
                <View style={styles.searchResults}>
                  {searchResults.map(product => (
                    <TouchableOpacity
                      key={product.id}
                      style={styles.searchResultItem}
                      onPress={() => {
                        setSelectedProduct(product);
                        setForm(prev => ({ ...prev, unit_price: product.sale_price?.toString() || '0' }));
                        setSearchResults([]);
                        setProductSearch('');
                      }}
                    >
                      <View>
                        <Text style={styles.searchResultName}>{product.name}</Text>
                        <Text style={[styles.searchResultMeta, product.quantity === 0 && { color: COLORS.danger }]}>
                          {product.sku || 'No SKU'} • Stock: {product.quantity}
                          {product.quantity === 0 ? ' (OUT OF STOCK)' : ''}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>

        {/* Exit Reason */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exit Reason</Text>
          <View style={styles.reasonGrid}>
            {REASONS.map(reason => (
              <TouchableOpacity
                key={reason.value}
                style={[styles.reasonButton, selectedReason === reason.value && styles.reasonButtonActive]}
                onPress={() => setSelectedReason(reason.value)}
              >
                <Ionicons
                  name={reason.icon as any}
                  size={20}
                  color={selectedReason === reason.value ? COLORS.white : COLORS.textSecondary}
                />
                <Text style={[styles.reasonLabel, selectedReason === reason.value && styles.reasonLabelActive]}>
                  {reason.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Exit Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exit Details</Text>

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Quantity *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="layers-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.input}
                  value={form.quantity}
                  onChangeText={(v) => setForm(prev => ({ ...prev, quantity: v }))}
                  placeholder="0"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="numeric"
                />
              </View>
              {selectedProduct && form.quantity && parseInt(form.quantity) > selectedProduct.quantity && (
                <Text style={styles.errorText}>
                  Max: {selectedProduct.quantity}
                </Text>
              )}
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Unit Price ($)</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="cash-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.input}
                  value={form.unit_price}
                  onChangeText={(v) => setForm(prev => ({ ...prev, unit_price: v }))}
                  placeholder="0.00"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          </View>

          {/* Total Preview */}
          {form.quantity && form.unit_price && (
            <View style={styles.totalPreview}>
              <Text style={styles.totalLabel}>Total Value:</Text>
              <Text style={styles.totalValue}>
                ${(parseInt(form.quantity || '0') * parseFloat(form.unit_price || '0')).toFixed(2)}
              </Text>
            </View>
          )}

          <Text style={styles.fieldLabel}>Destination</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              value={form.destination}
              onChangeText={(v) => setForm(prev => ({ ...prev, destination: v }))}
              placeholder="Customer / Location"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          <Text style={styles.fieldLabel}>Notes</Text>
          <View style={[styles.inputContainer, styles.multilineContainer]}>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={form.notes}
              onChangeText={(v) => setForm(prev => ({ ...prev, notes: v }))}
              placeholder="Additional notes..."
              placeholderTextColor={COLORS.textLight}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="arrow-up-circle" size={22} color={COLORS.white} />
              <Text style={styles.submitButtonText}>Record Stock Exit</Text>
            </>
          )}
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
  header: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxxl,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
  },
  headerIcon: {
    marginBottom: SPACING.md,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  content: {
    padding: SPACING.xl,
    marginTop: -SPACING.xl,
  },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  selectedProduct: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.dangerLight,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  selectedProductInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedProductIcon: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  selectedProductDetails: {
    flex: 1,
  },
  selectedProductName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  selectedProductMeta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    height: 46,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  searchResults: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.xs,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  searchResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  searchResultName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  searchResultMeta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  reasonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  reasonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reasonButtonActive: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  reasonLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  reasonLabelActive: {
    color: COLORS.white,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  halfField: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    height: 46,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  multilineContainer: {
    height: 80,
    alignItems: 'flex-start',
    paddingTop: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  multilineInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONTS.sizes.xs,
    marginTop: -SPACING.sm,
    marginBottom: SPACING.sm,
  },
  totalPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.dangerLight,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  totalLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.danger,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: COLORS.danger,
  },
  submitButton: {
    backgroundColor: COLORS.danger,
    borderRadius: BORDER_RADIUS.md,
    height: 54,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xxxl,
    ...SHADOWS.md,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
});
