import { GoogleGenerativeAI } from '@google/generative-ai';
import * as XLSX from 'xlsx';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || "DUMMY_KEY");

const fileToGenerativePart = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result.split(',')[1];
      resolve({
        inlineData: { data: base64Data, mimeType: file.type },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const safeParseJSON = (responseText) => {
  let cleanText = responseText.trim();
  
  if (cleanText.includes("```")) {
    cleanText = cleanText.replace(/```json/gi, "").replace(/```/g, "").trim();
  }
  
  const startIdx = cleanText.indexOf('{');
  const endIdx = cleanText.lastIndexOf('}');
  
  if (startIdx === -1 || endIdx === -1) {
    throw new Error("The model response did not contain a valid JSON object structure.");
  }
  
  cleanText = cleanText.substring(startIdx, endIdx + 1);
  return JSON.parse(cleanText);
};

export const processUploadedFile = async (file) => {
    
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

  const promptText = `
    You are an expert data extraction engine. Process the attached document file and extract data into a structured schema.
    If any piece of information (like a product price, total, serial number, or customer name) cannot be found in the document, explicitly output its value as null so it can be visually flagged in the UI.
    
    CRITICAL: You must return the response as a single, valid JSON object matching the exact schema shape below. Do not add conversational text.
    
    JSON Schema:
    {
      "invoices": [{ "serialNumber": "string or null", "customerName": "string or null", "productName": "string or null", "qty": 0, "tax": 0, "totalAmount": 0, "date": "string or null" }],
      "products": [{ "name": "string or null", "qty": 0, "unitPrice": 0, "tax": 0, "priceWithTax": 0 }],
      "customers": [{ "customerName": "string or null", "phoneNumber": "string or null", "totalPurchaseAmount": 0 }]
    }
  `;

  if (file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || file.type === "application/vnd.ms-excel" || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });
    let sheetText = "";
    workbook.SheetNames.forEach(name => {
      sheetText += `\nSheetName: ${name}\n` + XLSX.utils.sheet_to_txt(workbook.Sheets[name]);
    });
    
    const result = await model.generateContent([promptText, `Excel Content:\n${sheetText}`]);
    return safeParseJSON(result.response.text());
  } 
  else {
    const visualPart = await fileToGenerativePart(file);
    const result = await model.generateContent([promptText, visualPart]);
    return safeParseJSON(result.response.text());
  }
};