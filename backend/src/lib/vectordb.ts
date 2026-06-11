import { VertexAIEmbeddings } from "@langchain/google-vertexai";
import { PGVectorStore } from "@langchain/pgvector";

const embeddings = new VertexAIEmbeddings({
    model: "gemini-embedding-001",
});



export let vectorStoreConnection:PGVectorStore;



export const InitVectorStore = async () => {

    vectorStoreConnection = await PGVectorStore.initialize(embeddings, {
        postgresConnectionOptions: {
            connectionString: process.env.DATABASE_URL,
        },
        tableName: "langchain_pg_embedding",
        columns: {
            idColumnName: "id",
            vectorColumnName: "vector",
            contentColumnName: "content",
            metadataColumnName: "metadata",
        },
    });

}