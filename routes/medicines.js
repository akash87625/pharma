const express = require('express');
const { body, validationResult } = require('express-validator');
const Medicine = require('../models/Medicine');
const { auth } = require('../middleware/auth');
const { syncSupplierAlertsForUser } = require('../services/supplierAlertService');
const {
  getSuppliersForUser,
  updateSupplierByIdForUser
} = require('../services/supplierAlertService');

const router = express.Router();

// In-memory database fallback for medicines
let inMemoryMedicines = [];

// Check if using in-memory DB
const isInMemory = () => !require('mongoose').connection.readyState;

const syncAlertsIfMongo = async userId => {
  if (isInMemory()) return;
  const allMedicines = await Medicine.find({ user: userId });
  await syncSupplierAlertsForUser(userId, allMedicines);
};

// Get all medicines for user
router.get('/', auth, async (req, res) => {
  try {
    if (isInMemory()) {
      const medicines = inMemoryMedicines
        .filter(m => m.user === req.user._id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(medicines);
    }

    const medicines = await Medicine.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create medicine
router.post('/', auth, [
  body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
  body('category').isIn(['Antibiotic', 'Antidiabetic', 'Antihypertensive', 'Analgesic', 'Antacid', 'Antihistamine', 'Vitamin / Supplement', 'Cardiovascular', 'Respiratory', 'Other']),
  body('unit').isIn(['Tablets', 'Capsules', 'mL', 'Vials', 'Strips', 'Sachets', 'Bottles', 'Units']),
  body('quantity').isInt({ min: 0 }),
  body('threshold').isInt({ min: 1 }),
  body('expiry').isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (isInMemory()) {
      const newMedicine = {
        _id: 'med' + (inMemoryMedicines.length + 1),
        ...req.body,
        user: req.user._id,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryMedicines.push(newMedicine);
      return res.status(201).json(newMedicine);
    }

    const medicine = new Medicine({
      ...req.body,
      user: req.user._id
    });

    await medicine.save();
    await syncAlertsIfMongo(req.user._id);
    res.status(201).json(medicine);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update medicine
router.put('/:id', auth, [
  body('name').optional().trim().isLength({ min: 1 }),
  body('category').optional().isIn(['Antibiotic', 'Antidiabetic', 'Antihypertensive', 'Analgesic', 'Antacid', 'Antihistamine', 'Vitamin / Supplement', 'Cardiovascular', 'Respiratory', 'Other']),
  body('unit').optional().isIn(['Tablets', 'Capsules', 'mL', 'Vials', 'Strips', 'Sachets', 'Bottles', 'Units']),
  body('quantity').optional().isInt({ min: 0 }),
  body('threshold').optional().isInt({ min: 1 }),
  body('expiry').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (isInMemory()) {
      const medicineIndex = inMemoryMedicines.findIndex(m => m._id === req.params.id && m.user === req.user._id);
      if (medicineIndex === -1) {
        return res.status(404).json({ error: 'Medicine not found' });
      }
      inMemoryMedicines[medicineIndex] = {
        ...inMemoryMedicines[medicineIndex],
        ...req.body,
        updatedAt: new Date()
      };
      return res.json(inMemoryMedicines[medicineIndex]);
    }

    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }

    await syncAlertsIfMongo(req.user._id);
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete medicine
router.delete('/:id', auth, async (req, res) => {
  try {
    if (isInMemory()) {
      const medicineIndex = inMemoryMedicines.findIndex(m => m._id === req.params.id && m.user === req.user._id);
      if (medicineIndex === -1) {
        return res.status(404).json({ error: 'Medicine not found' });
      }
      inMemoryMedicines.splice(medicineIndex, 1);
      return res.json({ message: 'Medicine deleted successfully' });
    }

    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }

    await syncAlertsIfMongo(req.user._id);
    res.json({ message: 'Medicine deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get medicine stats
router.get('/stats', auth, async (req, res) => {
  try {
    let medicines;

    if (isInMemory()) {
      medicines = inMemoryMedicines.filter(m => m.user === req.user._id);
    } else {
      medicines = await Medicine.find({ user: req.user._id });
    }

    const stats = {
      total: medicines.length,
      ok: medicines.filter(m => {
        const today = new Date();
        const exp = new Date(m.expiry);
        const daysLeft = Math.round((exp - today) / 86400000);
        if (daysLeft < 0) return false;
        const pct = m.quantity / m.threshold;
        return pct >= 1;
      }).length,
      low: medicines.filter(m => {
        const today = new Date();
        const exp = new Date(m.expiry);
        const daysLeft = Math.round((exp - today) / 86400000);
        if (daysLeft < 0) return false;
        const pct = m.quantity / m.threshold;
        return pct < 1 && pct >= 0.2;
      }).length,
      critical: medicines.filter(m => {
        const today = new Date();
        const exp = new Date(m.expiry);
        const daysLeft = Math.round((exp - today) / 86400000);
        if (daysLeft < 0) return false;
        const pct = m.quantity / m.threshold;
        return pct < 0.2;
      }).length,
      expired: medicines.filter(m => {
        const today = new Date();
        const exp = new Date(m.expiry);
        return exp < today;
      }).length
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get supplier alerts for low/critical stock
router.get('/supplier-alerts', auth, async (req, res) => {
  try {
    if (isInMemory()) {
      return res.json([]);
    }
    const { getSupplierAlertsForUser } = require('../services/supplierAlertService');
    const alerts = await getSupplierAlertsForUser(req.user._id);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get supplier list from supplier database
router.get('/suppliers', auth, async (req, res) => {
  try {
    if (isInMemory()) {
      return res.json([]);
    }
    const suppliers = await getSuppliersForUser(req.user._id);
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Edit supplier details
router.put('/suppliers/:id', auth, [
  body('name').trim().isLength({ min: 1 }).withMessage('Supplier name is required'),
  body('contactEmail').optional({ nullable: true }).custom(v => !v || /\S+@\S+\.\S+/.test(v)).withMessage('Valid email required'),
  body('contactPhone').optional({ nullable: true }).custom(v => !v || String(v).trim().length >= 3).withMessage('Valid phone required')
], async (req, res) => {
  try {
    if (isInMemory()) {
      return res.status(400).json({ error: 'Supplier database unavailable in demo mode' });
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const supplier = await updateSupplierByIdForUser(req.user._id, req.params.id, req.body);
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    res.json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;