import path from "path"
import { TextLoader } from "@langchain/classic/document_loaders/fs/text"
import { CSVLoader } from "@langchain/community/document_loaders/fs/csv"
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { Document } from "@langchain/core/documents";

export async function loadDocuments(filePaths: string[]) {

    const rawDoc: Document[] = []
    for (const filePath of filePaths) {

        const ext = path.extname(filePath).toLowerCase();
        let docs: Document[] = [];

        switch (ext) {
            case ".pdf":
                docs = await new PDFLoader(filePath).load();
                break;

            case ".txt":
                docs = await new TextLoader(filePath).load();
                break;

            case ".csv":
                docs = await new CSVLoader(filePath).load();
                break;

            default:
                console.log(`Unsupported file: ${filePath}`);
        }

        rawDoc.push(...docs);


    }
    return rawDoc;

}