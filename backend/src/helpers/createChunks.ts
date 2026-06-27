import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { Document } from "@langchain/core/documents";

export async function createChunks(rawDocs: Document[]) {

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 50,
    separators: ["\n\n", "\n", ". ", " ", ""],
  })

  const chunks = await splitter.splitDocuments(rawDocs)

  return chunks
}
