import express from 'express';
import multer from 'multer';
import Property from '../models/Property.js';
import auth from '../middleware/auth.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Create property (auth required)
router.post('/', auth, upload.array('images', 10), async (req, res) => {
  try {
    const { title, description, price, location, interiors } = req.body;
    const interiorsArr = interiors ? (Array.isArray(interiors) ? interiors : interiors.split(',').map(s => s.trim())) : [];
    const images = req.files ? req.files.map(f => `/uploads/${path.basename(f.path)}`) : [];
    const property = await Property.create({
      title,
      description,
      price: Number(price),
      location,
      interiors: interiorsArr,
      images,
      createdBy: req.user.id,
    });
    res.status(201).json(property);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Read/list properties with filtering
// Query params: minBudget, maxBudget, interiors (comma separated)
router.get('/', async (req, res) => {
  try {
    const { minBudget, maxBudget, interiors } = req.query;
    const filter = {};
    if (minBudget || maxBudget) {
      filter.price = {};
      if (minBudget) filter.price.$gte = Number(minBudget);
      if (maxBudget) filter.price.$lte = Number(maxBudget);
    }
    if (interiors) {
      const arr = interiors.split(',').map(s => s.trim());
      // require properties to include all specified interiors
      filter.interiors = { $all: arr };
    }
    const props = await Property.find(filter).sort({ createdAt: -1 });
    res.json(props);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get by id
router.get('/:id', async (req, res) => {
  try {
    const prop = await Property.findById(req.params.id);
    if (!prop) return res.status(404).json({ message: 'Not found' });
    res.json(prop);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update property (auth required, owner only)
router.put('/:id', auth, upload.array('images', 10), async (req, res) => {
  try {
    const prop = await Property.findById(req.params.id);
    if (!prop) return res.status(404).json({ message: 'Not found' });
    if (prop.createdBy?.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    const { title, description, price, location, interiors } = req.body;
    if (title) prop.title = title;
    if (description) prop.description = description;
    if (price) prop.price = Number(price);
    if (location) prop.location = location;
    if (interiors) prop.interiors = Array.isArray(interiors) ? interiors : interiors.split(',').map(s=>s.trim());
    if (req.files && req.files.length) {
      const images = req.files.map(f => `/uploads/${path.basename(f.path)}`);
      prop.images = prop.images.concat(images);
    }
    await prop.save();
    res.json(prop);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete property (auth required, owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const prop = await Property.findById(req.params.id);
    if (!prop) return res.status(404).json({ message: 'Not found' });
    if (prop.createdBy?.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    await prop.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
