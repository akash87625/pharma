const mongoose = require('mongoose');

let supplierConnPromise;

function getSupplierConnection() {
  if (!supplierConnPromise) {
    const uri = process.env.SUPPLIER_MONGODB_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmaflow';
    const dbName = process.env.SUPPLIER_DB_NAME || 'pharmaflow_suppliers';
    supplierConnPromise = mongoose.createConnection(uri, {
      dbName,
      serverSelectionTimeoutMS: 5000
    }).asPromise();
  }
  return supplierConnPromise;
}

function computeStockStatus(medicine) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(medicine.expiry);
  exp.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((exp - today) / 86400000);
  if (daysLeft < 0) return 'expired';
  const pct = medicine.quantity / medicine.threshold;
  if (pct < 0.2) return 'critical';
  if (pct < 1) return 'low';
  return 'ok';
}

function buildMessage(medicine, status) {
  return `Dear ${medicine.supplier}, please dispatch ${medicine.name} (${medicine.unit}). Current stock: ${medicine.quantity}, minimum threshold: ${medicine.threshold}, status: ${status.toUpperCase()}.`;
}

async function getModels() {
  const conn = await getSupplierConnection();

  const Supplier =
    conn.models.Supplier ||
    conn.model(
      'Supplier',
      new mongoose.Schema(
        {
          userId: { type: String, required: true, index: true },
          name: { type: String, required: true },
          contactEmail: { type: String, default: '' },
          contactPhone: { type: String, default: '' },
          lastAlertAt: { type: Date }
        },
        { timestamps: true }
      )
    );

  const SupplierAlert =
    conn.models.SupplierAlert ||
    conn.model(
      'SupplierAlert',
      new mongoose.Schema(
        {
          userId: { type: String, required: true, index: true },
          medicineId: { type: String, required: true, index: true },
          medicineName: { type: String, required: true },
          supplierName: { type: String, required: true, index: true },
          status: { type: String, enum: ['low', 'critical'], required: true },
          message: { type: String, required: true },
          deliveryStatus: { type: String, enum: ['sent', 'resolved'], default: 'sent' },
          sentAt: { type: Date, default: Date.now },
          resolvedAt: { type: Date }
        },
        { timestamps: true }
      )
    );

  return { Supplier, SupplierAlert };
}

async function syncSupplierAlertsForUser(userId, medicines) {
  const { Supplier, SupplierAlert } = await getModels();
  const userKey = String(userId);
  const desiredKeys = new Set();

  for (const medicine of medicines) {
    const status = computeStockStatus(medicine);
    const supplierName = (medicine.supplier || '').trim();
    if (!supplierName) continue;
    if (status !== 'low') continue;

    const medicineId = String(medicine._id);
    const key = `${medicineId}:${status}`;
    desiredKeys.add(key);

    await Supplier.findOneAndUpdate(
      { userId: userKey, name: supplierName },
      { $set: { lastAlertAt: new Date() } },
      { upsert: true, new: true }
    );

    const existing = await SupplierAlert.findOne({
      userId: userKey,
      medicineId,
      status,
      resolvedAt: { $exists: false }
    });

    if (!existing) {
      const message = buildMessage(medicine, status);
      await SupplierAlert.create({
        userId: userKey,
        medicineId,
        medicineName: medicine.name,
        supplierName,
        status,
        message,
        deliveryStatus: 'sent',
        sentAt: new Date()
      });
      console.log(`Supplier alert sent for ${medicine.name} (${status}) to ${supplierName}`);
    }
  }

  const openAlerts = await SupplierAlert.find({
    userId: userKey,
    resolvedAt: { $exists: false }
  });

  for (const alert of openAlerts) {
    const key = `${alert.medicineId}:${alert.status}`;
    if (!desiredKeys.has(key)) {
      alert.resolvedAt = new Date();
      alert.deliveryStatus = 'resolved';
      await alert.save();
    }
  }
}

async function getSupplierAlertsForUser(userId) {
  const { SupplierAlert } = await getModels();
  const alerts = await SupplierAlert.find({ userId: String(userId) })
    .sort({ createdAt: -1 })
    .limit(200);
  return alerts;
}

async function getSuppliersForUser(userId) {
  const { Supplier } = await getModels();
  return Supplier.find({ userId: String(userId) }).sort({ createdAt: -1 });
}

async function upsertSupplierForUser(userId, supplierData) {
  const { Supplier } = await getModels();
  const payload = {
    name: (supplierData.name || '').trim(),
    contactEmail: (supplierData.contactEmail || '').trim(),
    contactPhone: (supplierData.contactPhone || '').trim()
  };
  if (!payload.name) {
    throw new Error('Supplier name is required');
  }

  return Supplier.findOneAndUpdate(
    { userId: String(userId), name: payload.name },
    { $set: payload },
    { upsert: true, new: true }
  );
}

async function updateSupplierByIdForUser(userId, supplierId, updates) {
  const { Supplier } = await getModels();
  const patch = {};
  if (updates.name !== undefined) patch.name = String(updates.name || '').trim();
  if (updates.contactEmail !== undefined) patch.contactEmail = String(updates.contactEmail || '').trim();
  if (updates.contactPhone !== undefined) patch.contactPhone = String(updates.contactPhone || '').trim();
  if (!patch.name) {
    throw new Error('Supplier name is required');
  }

  return Supplier.findOneAndUpdate(
    { _id: supplierId, userId: String(userId) },
    { $set: patch },
    { new: true }
  );
}

module.exports = {
  syncSupplierAlertsForUser,
  getSupplierAlertsForUser,
  getSuppliersForUser,
  upsertSupplierForUser,
  updateSupplierByIdForUser
};

