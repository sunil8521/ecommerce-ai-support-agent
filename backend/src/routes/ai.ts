import { Router } from "express"
import { uploadDocuments, getDocuments, deleteDocument } from "../controllers/ai.js"
import  {uploadMultiple}  from "../middleware/multer.js"
const AiRoutes: Router = Router()

AiRoutes.post("/upload",uploadMultiple,uploadDocuments)
AiRoutes.get("/documents", getDocuments)
AiRoutes.delete("/documents/:id", deleteDocument)

export default AiRoutes