import type { Request, Response, NextFunction } from "express"
import ERROR_CLASS, { ASYNC_HANDLER } from "../error/error.js"
import { documentProcessingQueue } from "../queues/documentQueue.js"


// ═══════════════════════════════════════════════════════
// POST /llm/upload
// ═══════════════════════════════════════════════════════
export const uploadDocuments = ASYNC_HANDLER(async (req: Request, res: Response, next: NextFunction) => {

  const files = req.files as Express.Multer.File[]

  if (!files || files.length === 0) {
    throw new ERROR_CLASS(400, "No files uploaded")
  }


  const job = await documentProcessingQueue.add("process-documents", {
    files
  });

  console.log(`[Queue] Job added with ID: ${job.id}`);
    res.status(202).json({
    success: true,
    message: `Background processing started for ${files.length} file(s)`,
    jobId: job.id,
  })



})






// import type { DocumentInterface } from "@langchain/core/documents"
// class DocumentProcessor {
//   private file: Express.Multer.File[]

//   constructor(files: Express.Multer.File[]) {
//     this.file = files
//     console.log(this.file)


//     const loader = new DirectoryLoader(
//       "../../uploads",
//       {
//         ".pdf": (path) => new PDFLoader(path),
//         ".txt": (path) => new TextLoader(path),
//         ".csv": (path) => new CSVLoader(path),
//       }

//     );
//     loader.load().then((val) => {

//       console.log(val)
//     }).catch((er) => {
//       console.log(er)

//     })


//   }

// get extension(): string {
//   return path.extname(this.file.originalname).toLowerCase()
// }

// get filename(): string {
//   return this.file.originalname
// }

// Pick the right loader based on file extension
// private getLoader() {
//   const filePath = this.file.path  // Multer disk storage already saved it

//   switch (this.extension) {
//     case ".txt":  return new TextLoader(filePath)
//     case ".pdf":  return new PDFLoader(filePath)
//     case ".csv":  return new CSVLoader(filePath)
//     default:      throw new ERROR_CLASS(400, `Unsupported file type: ${this.extension}`)
//   }
// }

// Main: Load → Add metadata → Chunk → Cleanup disk file
// async process(): Promise<DocumentInterface[]> {
//   try {
//     // 1. Load using the right loader (file is already on disk via Multer)
//     const loader = this.getLoader()
//     const docs = await loader.load()

//     // 2. Add metadata to each document
//     for (const doc of docs) {
//       doc.metadata = {
//         ...doc.metadata,
//         source: this.filename,
//         fileType: this.extension,
//         uploadedAt: new Date().toISOString(),
//       }
//     }

//     // 3. Split into chunks (skip for CSV — each row is already a doc)
//     if (this.extension === ".csv") return docs

//     const splitter = new RecursiveCharacterTextSplitter({
//       chunkSize: 500,
//       chunkOverlap: 50,
//       separators: ["\n\n", "\n", ". ", " ", ""],
//     })

//     return await splitter.splitDocuments(docs)
//   } finally {
//     // 4. Delete the uploaded file from disk after processing
//     await fs.unlink(this.file.path).catch(() => {})
//   }
// }
// }


// ═══════════════════════════════════════════════════════
// POST /llm/upload
// ═══════════════════════════════════════════════════════
// export const uploadDocuments = ASYNC_HANDLER(async (req: Request, res: Response, next: NextFunction) => {

//   const files = req.files as Express.Multer.File[]

//   if (!files || files.length === 0) {
//     throw new ERROR_CLASS(400, "No files uploaded")
//   }

//   const results = []

//   const processor = new DocumentProcessor(files)
//   // for (const file of files) {
//   // const chunks = await processor.process()