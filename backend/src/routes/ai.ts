import { Router } from "express"
import {uploadDocuments} from "../controllers/ai.js"
import  {uploadMultiple}  from "../middleware/multer.js"
const AiRoutes: Router = Router()


AiRoutes.post("/upload",uploadMultiple,uploadDocuments)



export default AiRoutes