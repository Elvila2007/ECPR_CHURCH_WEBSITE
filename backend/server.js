require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const { auditLogger } = require('./middleware/auditLogger');
const scheduler = require('./controllers/schedulerController');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: 'Too many requests, please try again later.' } });
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);

app.get('/api/health', (req, res) => res.json({ success: true, message: 'ECPR API running', time: new Date().toISOString() }));

app.use('/api/events', auditLogger('events'));
app.use('/api/news', auditLogger('news'));
app.use('/api/projects', auditLogger('projects'));
app.use('/api/donations', auditLogger('donations'));
app.use('/api/sermons', auditLogger('sermons'));
app.use('/api/campaigns', auditLogger('campaigns'));
app.use('/api/slides', auditLogger('slides'));
app.use('/api/settings', auditLogger('settings'));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/doctrine', require('./routes/doctrineRoutes'));
app.use('/api/leaders', require('./routes/leaderRoutes'));
app.use('/api/ministries', require('./routes/ministryRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/news', require('./routes/newsRoutes'));
app.use('/api/gallery', require('./routes/galleryRoutes'));
app.use('/api/partners', require('./routes/partnerRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/prayer-requests', require('./routes/prayerRoutes'));
app.use('/api/donations', require('./routes/donationRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/newsletter', require('./routes/newsletterRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/giving', require('./routes/givingRoutes'));
app.use('/api/rsvps', require('./routes/rsvpRoutes'));
app.use('/api/sermons', require('./routes/sermonRoutes'));
app.use('/api/campaigns', require('./routes/campaignRoutes'));
app.use('/api/slides', require('./routes/slideRoutes'));
app.use('/api/portal', require('./routes/portalRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));
app.use('/api/impact', require('./routes/impactRoutes'));
app.use('/api/audit', require('./routes/auditRoutes'));
app.use('/api/scheduler', require('./routes/schedulerRoutes'));
app.get('/api/seo/sitemap.xml', require('./controllers/seoController').sitemap);

setInterval(() => { scheduler.runDue().catch(() => {}); }, 60 * 60 * 1000);
scheduler.runDue().catch(() => {});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
