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

export default function StockEntryScreen() {
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const [form, setForm] = useState({
    quantity: '',
    unit_price: '',
    supplier: '',
    invoice_number: '',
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
      setForm(prev => ({ ...prev, unit_price: response.data.data.purchase_price?.toString() || '0' }));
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

    setLoading(true);
    try {
      await stockAPI.stockIn({
        product_id: selectedProduct.id,
        quantity: parseInt(form.quantity),
        unit_price: parseFloat(form.unit_price) || 0,
        supplier: form.supplier.trim() || undefined,
        invoice_number: form.invoice_number.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });

      Alert.alert(
        '✅ Stock Entry Recorded',
        `Successfully added ${form.quantity} units of "${selectedProduct.name}"`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to record stock entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <LinearGradient
        colors={[COLORS.success, '#059669']}
        style={styles.header}
      >
        <View style={styles.headerIcon}>
          <Ionicons name="arrow-down-circle" size={48} color={COLORS.white} />
        </View>
        <Text style={styles.headerTitle}>Stock Entry (IN)</Text>
        <Text style={styles.headerSubtitle}>Record incoming inventory</Text>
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
                    SKU: {selectedProduct.sku || 'N/A'} • Stock: {selectedProduct.quantity}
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
                        setForm(prev => ({ ...prev, unit_price: product.purchase_price?.toString() || '0' }));
                        setSearchResults([]);
                        setProductSearch('');
                      }}
                    >
                      <View>
                        <Text style={styles.searchResultName}>{product.name}</Text>
                        <Text style={styles.searchResultMeta}>
                          {product.sku || 'No SKU'} • Stock: {product.quantity}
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

        {/* Entry Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Entry Details</Text>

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

          <Text style={styles.fieldLabel}>Supplier</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="business-outline" size={18} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              value={form.supplier}
              onChangeText={(v) => setForm(prev => ({ ...prev, supplier: v }))}
              placeholder="Supplier name"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          <Text style={styles.fieldLabel}>Invoice Number</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="document-outline" size={18} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              value={form.invoice_number}
              onChangeText={(v) => setForm(prev => ({ ...prev, invoice_number: v }))}
              placeholder="INV-001"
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
              <Ionicons name="arrow-down-circle" size={22} color={COLORS.white} />
              <Text style={styles.submitButtonText}>Record Stock Entry</Text>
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
    backgroundColor: COLORS.infoLight,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.info,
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
  totalPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  totalLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.success,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: COLORS.success,
  },
  submitButton: {
    backgroundColor: COLORS.success,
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
