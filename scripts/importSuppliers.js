const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const XLSX = require('xlsx');
require('dotenv').config();

const { upsertSupplierForUser } = require('../services/supplierAlertService');
const User = require('../models/User');

function normalizeHeader(header) {
  return String(header || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function pick(row, headers, aliases) {
  for (const alias of aliases) {
    const idx = headers.findIndex(h => h === alias || h.includes(alias) || alias.includes(h));
    if (idx >= 0) {
      return String(row[idx] || '').trim();
    }
  }
  return '';
}

function resolveInputPath() {
  const envPath = process.env.SUPPLIER_IMPORT_FILE;
  const candidates = [
    envPath,
    path.join(process.cwd(), 'Dummy_Medicine_Supplier_List.xlsx'),
    path.join(process.cwd(), 'Dummy_Medicine_Supplier_List.xls'),
    path.join(path.dirname(process.cwd()), 'Dummy_Medicine_Supplier_List.xlsx'),
    path.join(path.dirname(process.cwd()), 'Dummy_Medicine_Supplier_List.xls')
  ].filter(Boolean);

  const found = candidates.find(p => fs.existsSync(p));
  if (!found) {
    throw new Error('Supplier file not found. Put Dummy_Medicine_Supplier_List.xlsx in project folder or set SUPPLIER_IMPORT_FILE');
  }
  return found;
}

async function run() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmaflow';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });

  const userEmail = process.env.SUPPLIER_IMPORT_USER_EMAIL || 'sarah.johnson@cityclinic.com';
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw new Error(`Import user not found for email: ${userEmail}`);
  }

  const filePath = resolveInputPath();
  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' })
    .filter(r => Array.isArray(r) && r.some(c => String(c || '').trim() !== ''));

  if (rows.length < 2) {
    throw new Error('Supplier sheet must have header + rows');
  }

  const headers = rows[0].map(normalizeHeader);
  const dataRows = rows.slice(1);
  let imported = 0;
  let skipped = 0;

  for (const row of dataRows) {
    const name = pick(row, headers, ['suppliername', 'supplier', 'vendorname', 'vendor', 'company', 'name']);
    const contactEmail = pick(row, headers, ['email', 'supplieremail', 'vendoremail', 'contactemail']);
    const contactPhone = pick(row, headers, ['phone', 'mobileno', 'contactno', 'contactnumber', 'supplierphone', 'vendorphone']);

    if (!name) {
      skipped++;
      continue;
    }

    await upsertSupplierForUser(user._id, { name, contactEmail, contactPhone });
    imported++;
  }

  console.log(`Supplier import done. Imported: ${imported}, Skipped: ${skipped}`);
  await mongoose.connection.close();
}

run().catch(async err => {
  console.error(err.message);
  try { await mongoose.connection.close(); } catch (_) {}
  process.exit(1);
});

