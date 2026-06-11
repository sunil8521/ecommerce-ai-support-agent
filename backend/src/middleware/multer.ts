import multer from "multer"
import path from "path"
import type { RequestHandler } from "express"

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    // const uniqueName = `${Date.now()}-${file.originalname}`
    const uniqueName = `${file.originalname}`

    cb(null, uniqueName)
  },
})

const multerUpload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 10 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = [".txt", ".pdf", ".csv"]
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) {
      cb(null, true)
    } else {
      cb(new Error(`Unsupported file type: ${ext}. Allowed: ${allowed.join(", ")}`))
    }
  },
})

export const uploadMultiple: RequestHandler = multerUpload.array("files", 5)