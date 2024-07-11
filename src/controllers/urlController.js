import { shortenURL as shortenURLService, getOriginalURL as getOriginalURLService } from '../services/urlShortenerService.js';

export const createShortURL = async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "Missing url parameter" });

    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ error: "Invalid URL format" });
    }

    const result = await shortenURLService(url);
    
    res.status(200).json({
      message: result.message,
      status: result.status
    });

  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getOriginalURL = async (req, res) => {
  try {
    const { code } = req.params;
    if (!code) return res.status(400).json({ error: "Missing code parameter" });

    const original = await getOriginalURLService(code);
    if (!original) {
      return res.status(404).json({ error: "Shortened URL not found" });
    }

    res.status(200).json({ url: original });
    
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}; 