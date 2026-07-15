import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { processUploadedFile } from './utils/gemini';
import { setExtractedData, updateProduct, updateCustomer, updateInvoiceField } from './redux/invoiceSlice';
import { AlertCircle, Upload } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('invoices');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const dispatch = useDispatch();
  const { invoices, products, customers } = useSelector(state => state.invoice);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const result = await processUploadedFile(file);
      dispatch(setExtractedData(result));
    } catch (err) {
      setError("Extraction failed. Check file types or your Gemini API Key configuration.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderCell = (value, onSave, isNumeric = false) => {
    const isMissing = value === null || value === undefined || value === "";
    return (
      <td className={`p-3 border text-sm ${isMissing ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-700'}`}>
        <input
          type={isNumeric ? "number" : "text"}
          defaultValue={value || ""}
          placeholder={isMissing ? "⚠️ Missing Data" : ""}
          className="bg-transparent w-full focus:bg-white focus:ring-1 focus:ring-blue-500 rounded px-1 outline-none"
          onBlur={(e) => onSave(isNumeric ? Number(e.target.value) : e.target.value)}
        />
      </td>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Automated Data Extraction Dashboard</h1>
        <p className="text-gray-500 mb-6 text-sm">Automate extraction of invoices data across multiple file formats[cite: 1].</p>
        
        <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center bg-gray-50 hover:bg-gray-100 transition relative mb-6">
          <input type="file" accept=".pdf, .png, .jpg, .jpeg, .xlsx, .xls" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" disabled={loading} />
          <Upload className="mx-auto h-10 w-10 text-gray-400 mb-2" />
          <p className="text-sm font-medium text-gray-600">Drag & drop or click to upload Invoices[cite: 1]</p>
        </div>

        {loading && <div className="text-blue-600 text-center animate-pulse font-medium mb-4">AI extraction in progress...[cite: 1]</div>}
        {error && <div className="text-red-600 bg-red-50 p-3 rounded mb-4 flex items-center gap-2"><AlertCircle size={18}/> {error}</div>}

        <div className="flex border-b mb-4">
          {['invoices', 'products', 'customers'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`py-2 px-6 font-medium capitalize border-b-2 transition-all ${activeTab === tab ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-gray-500'}`}>
              {tab}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'invoices' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                  <th className="p-3 border">Serial Number</th><th className="p-3 border">Customer Name</th><th className="p-3 border">Product Name</th><th className="p-3 border">Qty</th><th className="p-3 border">Tax</th><th className="p-3 border">Total Amount</th><th className="p-3 border">Date</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    {renderCell(inv.serialNumber, (val) => dispatch(updateInvoiceField({ index: idx, field: 'serialNumber', value: val })))}
                    {renderCell(inv.customerName, (val) => dispatch(updateInvoiceField({ index: idx, field: 'customerName', value: val })))}
                    {renderCell(inv.productName, (val) => dispatch(updateInvoiceField({ index: idx, field: 'productName', value: val })))}
                    {renderCell(inv.qty, (val) => dispatch(updateInvoiceField({ index: idx, field: 'qty', value: val })), true)}
                    {renderCell(inv.tax, (val) => dispatch(updateInvoiceField({ index: idx, field: 'tax', value: val })), true)}
                    {renderCell(inv.totalAmount, (val) => dispatch(updateInvoiceField({ index: idx, field: 'totalAmount', value: val })), true)}
                    {renderCell(inv.date, (val) => dispatch(updateInvoiceField({ index: idx, field: 'date', value: val })))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'products' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                  <th className="p-3 border">Name</th><th className="p-3 border">Quantity</th><th className="p-3 border">Unit Price</th><th className="p-3 border">Tax</th><th className="p-3 border">Price with Tax</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    {renderCell(p.name, (val) => dispatch(updateProduct({ oldName: p.name, newName: val, qty: p.qty, unitPrice: p.unitPrice, tax: p.tax, priceWithTax: p.priceWithTax })))}
                    {renderCell(p.qty, (val) => dispatch(updateProduct({ ...p, oldName: p.name, newName: p.name, qty: val })), true)}
                    {renderCell(p.unitPrice, (val) => dispatch(updateProduct({ ...p, oldName: p.name, newName: p.name, unitPrice: val })), true)}
                    {renderCell(p.tax, (val) => dispatch(updateProduct({ ...p, oldName: p.name, newName: p.name, tax: val })), true)}
                    {renderCell(p.priceWithTax, (val) => dispatch(updateProduct({ ...p, oldName: p.name, newName: p.name, priceWithTax: val })), true)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'customers' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                  <th className="p-3 border">Customer Name</th><th className="p-3 border">Phone Number</th><th className="p-3 border">Total Purchase Amount</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    {renderCell(c.customerName, (val) => dispatch(updateCustomer({ oldName: c.customerName, newName: val, phoneNumber: c.phoneNumber, totalPurchaseAmount: c.totalPurchaseAmount })))}
                    {renderCell(c.phoneNumber, (val) => dispatch(updateCustomer({ ...c, oldName: c.customerName, newName: c.customerName, phoneNumber: val })))}
                    {renderCell(c.totalPurchaseAmount, (val) => dispatch(updateCustomer({ ...c, oldName: c.customerName, newName: c.customerName, totalPurchaseAmount: val })), true)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}