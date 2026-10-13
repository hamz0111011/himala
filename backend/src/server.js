const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const newsRoutes = require('./routes/news.routes');
const membersRoutes = require('./routes/members.routes');
const settingsRoutes = require('./routes/settings.routes');
const eventsRoutes = require('./routes/events.routes');

const app = express();

app.use(cors());
app.use(express.json());


app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/events', eventsRoutes);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
