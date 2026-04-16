require('dotenv').config();

const express = require('express');
const cors = require('cors');

const eventsRouter = require('./routes/events');
const visitorsRouter = require('./routes/visitors');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'Community Events API running' }));

app.use('/api/events', eventsRouter);
app.use('/api/visitors', visitorsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));