import express from 'express';
import {
  createShortURL,
  getOriginalURL,
} from "../controllers/urlController.js";

const router = express.Router();

router.post('/url', createShortURL);
router.get('/:code', getOriginalURL);

export default router; 