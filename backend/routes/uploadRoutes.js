// FIX: Converted from CommonJS to ESM — project uses "type":"module" in package.json
import express from 'express';
import multer from 'multer';
import cloudinary from 'cloudinary';
import streamifier from 'streamifier';
import dotenv from 'dotenv';
dotenv.config();

// FIX: Access cloudinary.v2 correctly in ESM named import
const cloudinaryV2 = cloudinary.v2;

cloudinaryV2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error("Missing Cloudinary environment variables");
      return res.status(500).json({ error: "Cloudinary not configured on server. Check .env." });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "No file uploaded or file buffer is empty." });
    }

    const fileBuffer = req.file.buffer;
    const filenameBase = (req.file.originalname || "upload").split(".")[0];

    const streamUpload = (buffer) =>
      new Promise((resolve, reject) => {
        const stream = cloudinaryV2.uploader.upload_stream(
          {
            folder: "ecommerce_images",
            resource_type: "auto",
            public_id: `${filenameBase}-${Date.now()}`,
            overwrite: false,
          },
          (error, result) => {
            if (error) {
              return reject(error);
            }
            resolve(result);
          }
        );
        streamifier.createReadStream(buffer).pipe(stream);
      });

    const result = await streamUpload(fileBuffer);
    return res.status(200).json({ imageUrl: result.secure_url, public_id: result.public_id });
  } catch (error) {
    console.error("Upload Error:", error && (error.stack || error.message || error));
    return res.status(500).json({ error: "Internal server error", details: error.message || error });
  }
});

// FIX: ESM default export replaces module.exports
export default router;
