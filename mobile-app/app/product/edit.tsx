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
import { productsAPI, categoriesAPI } from '../../src/services/api';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../src/constants/theme';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    barcode: '',
    description: '',
    category_id: '',
    purchase_price: '0',
    sale_price: '0',
    min_quantity: '5',
    max_quantity: '1000',
    unit: 'pcs',
    location: '',
  });

  useEffect(() => {
    Promise.all([
      productsAPI.getById(Number(id)),
      categoriesAPI.getAll(),
    ]).then(([productRes, catRes]) => {
      const p = productRes.data.data;
      setForm({
        name: p.name || '',
        sku: p.sku || '',
        barcode: p.barcode || '',
        description: p.description || '',
        category_id: p.category_id?.toString() || '',
        purchase_price: p.purchase_price?.toString() || '0',
        sale_price: p.sale_price?.toString() || '0',
        min_quantity: p.min_quantity?.toString() || '5',
        max_quantity: p.max_quantity?.toString() || '1000',
        unit: p.unit || 'pcs',
        location: p.location || '',
      });
      setCategories(catRes.data.data);
      if (p.category_id) {
        const cat = catRes.data.data.find((c: any) => c.id === p.category_id);
        setSelectedCategory(cat || null);
      }
    }).catch(() => {
      Alert.alert('Error', 'Failed to load product');
      router.back();
    }).finally(() => setFetchLoading(false));
  }, [id]);

  const updateForm = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      Alert.alert('Validation Error', 'Product name is required');
      return;
    }

    setLoading(true);
    try {
      await productsAPI.update(Number(id), {
        name: form.name.trim(),
        sku: form.sku.trim() || undefined,
        barcode: form.barcode.trim() || undefined,
        description: form.description.trim() || undefined,
        category_id: form.category_id ? parseInt(form.category_id) : undefined,
        purchase_price: parseFloat(form.purchase_price) || 0,
        sale_price: parseFloat(form.sale_price) || 0,
        min_quantity: parseInt(form.min_quantity) || 5,
        max_quantity: parseInt(form.max_quantity) || 1000,
        unit: form.unit || 'pcs',
        location: form.location.trim() || undefined,
      });

      Alert.alert('Success', 'Product updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const InputField = ({ label, value, onChangeText, placeholder, keyboardType = 'default', multiline = false, icon }: any) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputContainer, multiline && styles.multilineContainer]}>
        {icon && <Ionicons name={icon} size={18} color={COLORS.textSecondary} style={styles.inputIcon} />}
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
        />
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <InputField label="Product Name *" value={form.name} onChangeText={(v: string) => updateForm('name', v)} placeholder="Enter product name" icon="cube-outline" />
          <View style={styles.row}>
            <View style={styles.halfField}>
              <InputField label="SKU" value={form.sku} onChangeText={(v: string) => updateForm('sku', v)} placeholder="SKU-001" icon="barcode-outline" />
            </View>
            <View style={styles.halfField}>
              <InputField label="Barcode" value={form.barcode} onChangeText={(v: string) => updateForm('barcode', v)} placeholder="1234567890" keyboardType="numeric" icon="scan-outline" />
            </View>
          </View>
          <InputField label="Description" value={form.description} onChangeText={(v: string) => updateForm('description', v)} placeholder="Product description..." multiline icon="document-text-outline" />

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Category</Text>
            <TouchableOpacity style={styles.pickerButton} onPress={() => setShowCategoryPicker(!showCategoryPicker)}>
              <Ionicons name="grid-outline" size={18} color={COLORS.textSecondary} />
              <Text style={[styles.pickerText, !selectedCategory && styles.pickerPlaceholder]}>
                {selectedCategory ? selectedCategory.name : 'Select category...'}
              </Text>
              <Ionicons name={showCategoryPicker ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
            {showCategoryPicker && (
              <View style={styles.categoryList}>
                <TouchableOpacity style={styles.categoryItem} onPress={() => { setSelectedCategory(null); updateForm('category_id', ''); setShowCategoryPicker(false); }}>
                  <Text style={styles.categoryItemText}>None</Text>
                </TouchableOpacity>
                {categories.map(cat => (
                  <TouchableOpacity key={cat.id} style={[styles.categoryItem, selectedCategory?.id === cat.id && styles.categoryItemActive]}
                    onPress={() => { setSelectedCategory(cat); updateForm('category_id', cat.id.toString()); setShowCategoryPicker(false); }}>
                    <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                    <Text style={[styles.categoryItemText, selectedCategory?.id === cat.id && styles.categoryItemTextActive]}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <View style={styles.row}>
            <View style={styles.halfField}>
              <InputField label="Purchase Price ($)" value={form.purchase_price} onChangeText={(v: string) => updateForm('purchase_price', v)} placeholder="0.00" keyboardType="decimal-pad" icon="pricetag-outline" />
            </View>
            <View style={styles.halfField}>
              <InputField label="Sale Price ($)" value={form.sale_price} onChangeText={(v: string) => updateForm('sale_price', v)} placeholder="0.00" keyboardType="decimal-pad" icon="cash-outline" />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stock Settings</Text>
          <View style={styles.row}>
            <View style={styles.halfField}>
              <InputField label="Min Quantity" value={form.min_quantity} onChangeText={(v: string) => updateForm('min_quantity', v)} placeholder="5" keyboardType="numeric" />
            </View>
            <View style={styles.halfField}>
              <InputField label="Max Quantity" value={form.max_quantity} onChangeText={(v: string) => updateForm('max_quantity', v)} placeholder="1000" keyboardType="numeric" />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.halfField}>
              <InputField label="Unit" value={form.unit} onChangeText={(v: string) => updateForm('unit', v)} placeholder="pcs, kg, m..." icon="cube-outline" />
            </View>
            <View style={styles.halfField}>
              <InputField label="Location" value={form.location} onChangeText={(v: string) => updateForm('location', v)} placeholder="A-01-01" icon="location-outline" />
            </View>
          </View>
        </View>

        <TouchableOpacity style={[styles.submitButton, loading && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
          {loading ? <ActivityIndicator color={COLORS.white} /> : (
            <>
              <Ionicons name="checkmark-circle" size={22} color={COLORS.white} />
              <Text style={styles.submitButtonText}>Update Product</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  section: { backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.lg, ...SHADOWS.sm },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.lg, paddingBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  fieldContainer: { marginBottom: SPACING.md },
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary, marginBottom: SPACING.xs },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: SPACING.md, height: 46 },
  multilineContainer: { height: 80, alignItems: 'flex-start', paddingTop: SPACING.sm },
  inputIcon: { marginRight: SPACING.sm },
  input: { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.text },
  multilineInput: { height: 60, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: SPACING.sm },
  halfField: { flex: 1 },
  pickerButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: SPACING.md, height: 46, gap: SPACING.sm },
  pickerText: { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.text },
  pickerPlaceholder: { color: COLORS.textLight },
  categoryList: { backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.border, marginTop: SPACING.xs, overflow: 'hidden', ...SHADOWS.sm },
  categoryItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, gap: SPACING.sm },
  categoryItemActive: { backgroundColor: COLORS.infoLight },
  categoryDot: { width: 12, height: 12, borderRadius: 6 },
  categoryItemText: { fontSize: FONTS.sizes.md, color: COLORS.text },
  categoryItemTextActive: { color: COLORS.primary, fontWeight: '700' },
  submitButton: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, height: 54, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: SPACING.sm, ...SHADOWS.md },
  submitButtonDisabled: { opacity: 0.7 },
  submitButtonText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
});
