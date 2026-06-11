import { Worker, Job } from "bullmq";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text"
import { CSVLoader } from "@langchain/community/document_loaders/fs/csv"
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { vectorStoreConnection } from "../lib/vectordb.js";
import path from "path"
import fs from "fs/promises"
import { io } from "../socket.js";
import { redisConnectionOptions } from "../lib/redis.js"



export let documentWorker: Worker;
export async function startDocumentWorker() {

  console.log("👷 Document Worker is starting up and listening for jobs...");

  documentWorker = new Worker(
    "DocumentProcessing",
    async (job: Job) => {
      console.log(`[Worker] Picked up job ${job.id} for processing.`);
      const { files } = job.data;

      const uploadsDir = path.join(process.cwd(), "uploads")

      io.to("admin-room").emit("job-started", { jobId: job.id, fileCount: files.length });

      try {
        console.log(`[Worker] Processing ${files.length} files...`);

        console.log(`Loading files from directory: ${uploadsDir}`)
        const loader = new DirectoryLoader(
          uploadsDir,
          {
            ".pdf": (filePath) => new PDFLoader(filePath),
            ".txt": (filePath) => new TextLoader(filePath),
            ".csv": (filePath) => new CSVLoader(filePath),
          }
        );
        const rawDocs = await loader.load();
        for (const doc of rawDocs) {
          const originalName = path.basename(doc.metadata.source);
          const extension = path.extname(originalName).toLowerCase();

          doc.metadata = {
            ...doc.metadata,
            source: originalName,
            fileType: extension,
            uploadedAt: new Date().toISOString(),
          }
        }

        const splitter = new RecursiveCharacterTextSplitter({
          chunkSize: 500,
          chunkOverlap: 50,
          separators: ["\n\n", "\n", ". ", " ", ""],
        })

        const chunks = await splitter.splitDocuments(rawDocs)


        const uploadedFilenames = [...new Set(chunks.map((c: any) => c.metadata.source))];

        for (const filename of uploadedFilenames) {
          console.log(`Deleting old vectors for: ${filename}`);
          await vectorStoreConnection.delete({
            filter: { source: filename }
          }).catch(() => console.log("No existing vectors found to delete, skipping."));
        }

        console.log(`Inserting ${chunks.length} new chunks into Supabase...`);
        await vectorStoreConnection.addDocuments(chunks);
        console.log("complete")

        io.to("admin-room").emit("job-completed", { 
          jobId: job.id, 
          message: `Successfully processed ${files.length} file(s) into ${chunks.length} chunks!` 
        });

        console.log(`[Worker] Successfully completed job ${job.id}`);
        return { success: true, processedFiles: files.length };
      } catch (error: any) {
        console.error(`[Worker] Failed to process job ${job.id}:`, error);

        io.to("admin-room").emit("job-failed", { 
          jobId: job.id, 
          error: error.message 
        });

        throw error;
      }

      finally {
        for (const file of files) {
          await fs.unlink(file.path).catch(() => console.log(`Failed to delete ${file.path}`));
        }
      }
    },
    {
      connection: redisConnectionOptions,
      concurrency: 1,
    }
  );


  documentWorker.on("completed", (job) => {
    console.log(`✅ [Worker] Job ${job.id} has completed!`);
  });

  documentWorker.on("failed", (job, err) => {
    console.log(`❌ [Worker] Job ${job?.id} has failed with error: ${err.message}`);
  });

}
