import { Worker, Job } from "bullmq";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text"
import { CSVLoader } from "@langchain/community/document_loaders/fs/csv"
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { vectorStoreConnection } from "../lib/vectordb.js";
import path from "path"
import fs from "fs/promises"
import { emitSocketEvent } from "../socket.js";
import { redisConnectionOptions } from "../lib/redis.js"
import { loadDocuments } from "../helpers/loadDocuments.js"
import { createChunks } from "../helpers/createChunks.js"
import { prisma } from "../lib/prisma.js";
export let documentLoadWorker: Worker;
export async function startDocumentLoadWorker() {

  console.log("👷 Document Load Worker is starting up and listening for jobs...");

  documentLoadWorker = new Worker(
    "DocumentLoadQueue",
    async (job: Job) => {
      const { documentIDs } = job.data;


      let filePaths: string[] = [];
      try {

        const documents = await prisma.document.findMany({
          where: {
            id: {
              in: documentIDs
            }
          }
        });

        // 2400
        // 900
        // 300
        // 1600

        filePaths = documents.map(
          doc => doc.filePath
        );

        await prisma.document.updateMany({
          where: {
            id: {
              in: documentIDs
            }
          },
          data: {
            status: "PROCESSING"
          }
        });
        
        emitSocketEvent("admin-room", "document-status-update", {
          documentIDs,
          status: "PROCESSING"
        });

        const rawDocs =
          await loadDocuments(filePaths);
        const fileMap = new Map(
          documents.map(doc => [
            path.basename(doc.filePath),
            doc.id
          ])
        );
        // console.log(rawDocs)
        for (const doc of rawDocs) {
          const originalName =
            path.basename(doc.metadata.source);

          doc.metadata = {
            ...doc.metadata,
            documentId:
              fileMap.get(originalName),
            source: originalName,
            uploadedAt:
              new Date().toISOString()
          };
        }





        const chunks = await createChunks(rawDocs); //chunk

        await prisma.document.updateMany({
          where: {
            id: {
              in: documentIDs
            }
          },
          data: {
            status: "CHUNKED"
          }
        });
        
        emitSocketEvent("admin-room", "document-status-update", {
          documentIDs,
          status: "CHUNKED"
        });

        await vectorStoreConnection
          .addDocuments(chunks);


        // for (const filename of uploadedFilenames) {  
        //   console.log(`Deleting old vectors for: ${filename}`);
        //   await vectorStoreConnection.delete({
        //     filter: { source: filename }
        //   }).catch(() => console.log("No existing vectors found to delete, skipping."));
        // }

        //   console.log(`Inserting ${chunks.length} new chunks into Supabase...`);
        //   await vectorStoreConnection.addDocuments(chunks);
        //   console.log("complete")


        await prisma.document.updateMany({
          where: {
            id: {
              in: documentIDs
            }
          },
          data: {
            status: "COMPLETED"
          }
        });

        emitSocketEvent("admin-room", "document-status-update", {
          documentIDs,
          status: "COMPLETED"
        });
        return { success: true };
      } catch (error: any) {
        await prisma.document.updateMany({
          where: {
            id: {
              in: documentIDs
            }
          },
          data: {
            status: "FAILED",
            error: error.message
          }
        });
        
        emitSocketEvent("admin-room", "document-status-update", {
          documentIDs,
          status: "FAILED"
        });
        
        emitSocketEvent("admin-room", "job-failed", {
          jobId: job.id,
          error: error.message
        });

        throw error;
      }

      finally {
        for (const filePath of filePaths) {
          await fs.unlink(filePath)
            .catch(() => { });
        }
      }
    },
    {
      connection: redisConnectionOptions,
      concurrency: 1,
    }
  );


  documentLoadWorker.on("completed", (job) => {
    console.log(`✅ [Worker] Job ${job.id} has completed!`);
  });

  documentLoadWorker.on("failed", (job, err) => {
    console.log(`❌ [Worker] Job ${job?.id} has failed with error: ${err.message}`);
  });

}
