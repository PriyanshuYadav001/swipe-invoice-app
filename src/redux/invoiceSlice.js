import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  invoices: [],
  products: [],
  customers: [],
};

const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    setExtractedData: (state, action) => {
      state.invoices = action.payload.invoices || [];
      state.products = action.payload.products || [];
      state.customers = action.payload.customers || [];
    },
    updateProduct: (state, action) => {
      const { oldName, newName, qty, unitPrice, tax, priceWithTax } = action.payload;
      
      const productIndex = state.products.findIndex(p => p.name === oldName);
      if (productIndex !== -1) {
        state.products[productIndex] = { name: newName, qty, unitPrice, tax, priceWithTax };
      }

      // Real-time synchronization: Update corresponding fields in the Invoices tab
      state.invoices = state.invoices.map(inv => {
        if (inv.productName === oldName) {
          return { ...inv, productName: newName, qty, tax, totalAmount: priceWithTax };
        }
        return inv;
      });
    },
    updateCustomer: (state, action) => {
      const { oldName, newName, phoneNumber, totalPurchaseAmount } = action.payload;

      const customerIndex = state.customers.findIndex(c => c.customerName === oldName);
      if (customerIndex !== -1) {
        state.customers[customerIndex] = { customerName: newName, phoneNumber, totalPurchaseAmount };
      }

      // Real-time synchronization: Update corresponding fields in the Invoices tab
      state.invoices = state.invoices.map(inv => {
        if (inv.customerName === oldName) {
          return { ...inv, customerName: newName };
        }
        return inv;
      });
    },
    updateInvoiceField: (state, action) => {
      const { index, field, value } = action.payload;
      if (state.invoices[index]) {
        state.invoices[index][field] = value;
      }
    }
  },
});

export const { setExtractedData, updateProduct, updateCustomer, updateInvoiceField } = invoiceSlice.actions;
export default invoiceSlice.reducer;