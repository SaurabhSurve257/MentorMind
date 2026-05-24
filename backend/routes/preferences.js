import express from 'express';
import Preference from '../models/Preference.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Create preference for authenticated user
router.post('/', auth, async (req, res) => {
  try {
    const { interiors, minBudget, maxBudget, notes } = req.body;
    const pref = await Preference.create({
      user: req.user.id,
      interiors: interiors ? (Array.isArray(interiors) ? interiors : interiors.split(',').map(s=>s.trim())) : [],
      minBudget: minBudget ? Number(minBudget) : 0,
      maxBudget: maxBudget ? Number(maxBudget) : 0,
      notes,
    });
    res.status(201).json(pref);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user's preferences
router.get('/', auth, async (req, res) => {
  try {
    const prefs = await Preference.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(prefs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update preference
router.put('/:id', auth, async (req, res) => {
  try {
    const pref = await Preference.findById(req.params.id);
    if (!pref) return res.status(404).json({ message: 'Not found' });
    if (pref.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    const { interiors, minBudget, maxBudget, notes } = req.body;
    if (interiors) pref.interiors = Array.isArray(interiors) ? interiors : interiors.split(',').map(s=>s.trim());
    if (minBudget !== undefined) pref.minBudget = Number(minBudget);
    if (maxBudget !== undefined) pref.maxBudget = Number(maxBudget);
    if (notes !== undefined) pref.notes = notes;
    await pref.save();
    res.json(pref);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete preference
router.delete('/:id', auth, async (req, res) => {
  try {
    const pref = await Preference.findById(req.params.id);
    if (!pref) return res.status(404).json({ message: 'Not found' });
    if (pref.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    await pref.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
