const LearningContent = require('../models/LearningContent');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// -------------------- Multer setup --------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/';
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  },
});

const upload = multer({ storage });

exports.upload = upload.single('file');

// -------------------- Controller functions --------------------

// Create guide
const createGuide = async (req, res) => {
  try {
    // req.user is populated by authMiddleware
    const user = req.user;
    if (!user) return res.status(401).json({ success: false, message: 'User not authenticated' });

    const { title, content, type, language } = req.body;

    if (!title || !type || !language)
      return res.status(400).json({ success: false, message: 'Title, type, and language are required' });

    const media_url = req.file ? `/uploads/${req.file.filename}` : null;

    const guide = await LearningContent.create({
      title,
      content: type === 'article' ? content : null,
      type,
      language,
      media_url,
      created_by: user.id,
    });

    res.status(201).json({ success: true, guide });
  } catch (err) {
    console.error('CreateGuide error:', err);
    res.status(500).json({ success: false, message: 'Failed to create guide', error: err.message });
  }
};

// Get all guides
const getGuides = async (req, res) => {
  try {
    const guides = await LearningContent.findAll({
      include: [{ model: User, as: 'creator', attributes: ['id', 'full_name', 'email'] }],
    });
    res.json({ success: true, guides });
  } catch (err) {
    console.error('GetGuides error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch guides', error: err.message });
  }
};

// Update guide
const updateGuide = async (req, res) => {

  try {
    const { id } = req.params;

    // Ensure req.body exists before destructuring
    if (!req.body) {
      return res.status(400).json({ success: false, message: 'No data provided' });
    }
    
     console.log('req.body:', req.body);
console.log('req.file:', req.file);

    const { title, content, type, language } = req.body;

    const guide = await LearningContent.findByPk(id);
    if (!guide) return res.status(404).json({ success: false, message: 'Guide not found' });

    if (req.file) {
      if (guide.media_url) {
        const oldPath = path.join(__dirname, '..', guide.media_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      guide.media_url = `/uploads/${req.file.filename}`;
    }

    guide.title = title ?? guide.title;
    guide.content = type === 'article' ? content ?? guide.content : null;
    guide.type = type ?? guide.type;
    guide.language = language ?? guide.language;

    await guide.save();
    res.json({ success: true, guide });
  } catch (err) {
    console.error('UpdateGuide error:', err);
    res.status(500).json({ success: false, message: 'Failed to update guide', error: err.message });
  }
};

// Delete guide
const deleteGuide = async (req, res) => {
  try {
    const { id } = req.params;
    const guide = await LearningContent.findByPk(id);
    if (!guide) return res.status(404).json({ success: false, message: 'Guide not found' });

    if (guide.media_url) {
      const filePath = path.join(__dirname, '..', guide.media_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await guide.destroy();
    res.json({ success: true, message: 'Guide deleted successfully' });
  } catch (err) {
    console.error('DeleteGuide error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete guide', error: err.message });
  }
};

const getCitizenLearningContent = async (req, res) => {
  try {
    const { language } = req.query;

    const whereClause = {}; // no status column in your model
    if (language) whereClause.language = language;

    const contents = await LearningContent.findAll({
      where: whereClause,
      attributes: [
        'id',
        'title',
        'content',
        'type',
        'media_url',
        'language',
        'created_at'
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ success: true, contents });
  } catch (err) {
    console.error('GetCitizenLearningContent error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch learning content',
      error: err.message,
    });
  }
};

module.exports = {
  upload: upload.single('file'),
  createGuide,
  getGuides,
  updateGuide,
  deleteGuide,
  getCitizenLearningContent
};
