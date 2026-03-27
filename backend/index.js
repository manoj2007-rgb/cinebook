import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

// Load movie/theater data from project shared file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Adjust path if backend is nested inside workspace
let dataFilePath = path.resolve(__dirname, '../src/data.js');
const dataFileUrl = pathToFileURL(dataFilePath).href;
console.log('dataFilePath', dataFilePath);
console.log('dataFileUrl', dataFileUrl);

// The data file uses ES modules and named exports.
const { MOVIES, THEATERS } = await import(dataFileUrl);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/movies', (req, res) => {
  res.json(MOVIES);
});

app.get('/api/theaters', (req, res) => {
  res.json(THEATERS);
});

app.get('/api/movies/:id', (req, res) => {
  const movie = MOVIES.find(m => m.id == req.params.id);
  if (movie) {
    res.json(movie);
  } else {
    res.status(404).json({ message: 'Movie not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});