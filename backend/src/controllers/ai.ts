import type { Request, Response, NextFunction } from "express"
import ERROR_CLASS, { ASYNC_HANDLER } from "../error/error.js"
import { documentLoadQueue } from "../queues/documentQueue.js"
import { prisma } from "../lib/prisma.js"
import { vectorStoreConnection } from "../lib/vectordb.js"
import fs from "fs/promises"
import path from "path"

// ═══════════════════════════════════════════════════════
// POST /llm/upload
// ═══════════════════════════════════════════════════════
export const uploadDocuments = ASYNC_HANDLER(async (req: Request, res: Response, next: NextFunction) => {

  const files = req.files as Express.Multer.File[]

  if (!files || files.length === 0) {
    throw new ERROR_CLASS(400, "No files uploaded")
  }

  const documentRecords = await Promise.all(
    files.map(file =>
      prisma.document.create({
        data: {
          filename: file.originalname,
          filePath: file.path,
          status: "UPLOADED"
        }
      })
    )
  );
  const documentIDs = documentRecords.map((val) => val.id)


  await documentLoadQueue.add("load-document", {
    filePaths: files.map((file) => file.path)
    , documentIDs
  });

  res.status(202).json({
    success: true,
    message: `Background processing started for ${files.length} file(s)`,
  })



})

// ═══════════════════════════════════════════════════════
// GET /llm/documents
// ═══════════════════════════════════════════════════════
export const getDocuments = ASYNC_HANDLER(async (req: Request, res: Response, next: NextFunction) => {
  const documents = await prisma.document.findMany({
    orderBy: { createdAt: "desc" }
  });

  res.status(200).json({
    success: true,
    documents
  });
})

// ═══════════════════════════════════════════════════════
// DELETE /llm/documents/:id
// ═══════════════════════════════════════════════════════
export const deleteDocument = ASYNC_HANDLER(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params as { id: string };

  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) {
    throw new ERROR_CLASS(404, "Document not found");
  }

  // Delete from vector store
  await vectorStoreConnection.delete({
    filter: { documentId: id }
  }).catch((err) => console.log("No existing vectors found to delete, skipping.", err));

  // Delete from database
  await prisma.document.delete({ where: { id } });

  // Delete physical file if exists
  await fs.unlink(document.filePath).catch(() => { });

  res.status(200).json({
    success: true,
    message: "Document deleted successfully",
  });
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