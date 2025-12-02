import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import linksRouter from './routes/links.js';
import statsRouter from './routes/stats.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Log request để debug
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// Mount routers
app.use("/api/links", linksRouter);
app.use("/api/stats", statsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
