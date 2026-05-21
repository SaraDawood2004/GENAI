//langchain - library that provided tools and utility function
import {PDFLoader} from "@langchain/community/document_loaders/fs/pdf"; //importing document loader from langchain
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"; //importing text splitter from langchain
import * as dotenv from "dotenv"; //importing dotenv for environment variables, * -> evrything
dotenv.config(); //configuring dotenv

//community integration - pinecone
import { Pinecone } from "@pinecone-database/pinecone"; //importing pinecone , pinecone  is used to connect to pinecone database
import { PineconeStore } from "@langchain/pinecone"; //importing pinecone store from langchain, pinecone store is used to store the vectors and also we can search vectors in pinecone database
//it knows how too create and store vectors in pinecone database
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers"; //importing huggingface transformers embeddings from langchain, huggingface transformers embeddings is used to create vectors from the text using huggingface transformers model

async function indexDocument() {
    const PDF_PATH = "./data/sql.pdf"; //path to the pdf document

    //1. Load the document
    //loading the document
    const loader = new PDFLoader(PDF_PATH);
    //we cant directky pass the path to the splitter
    const rawDocs = await loader.load(); //loading the document using the loader, it returns an array of documents
    //As the above code is asynchronous, we need to use await to wait for the document to be loaded before we can use it
    // aslo we need to wait for teh document to be loaded as it using await fucntion. then only exceution will move to the next step
    // console.log("rawDocs", rawDocs);
    console.log("Pdf Loaded");


    //2. chunking
    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000, //size of each chunk
        chunkOverlap: 20, //overlap between chunks - it carries the previous 200 characters to the next chunk, it helps to maintain the context of the text, as the text is splitted into chunks, we need to maintain the context of the text and continuity.
    });
    const chunkedDocs = await textSplitter.splitDocuments(rawDocs); //splitting the document into chunks using the text splitter, it returns an array of chunked documents
    // console.log("chunkedDocs", chunkedDocs);
    console.log("length of chunkedDocs", chunkedDocs.length);
    console.log("Pdf Chunked");


    //3. create embeddings - free local
    const embeddings = new HuggingFaceTransformersEmbeddings({
        model: "Xenova/all-MiniLM-L6-v2" //model to create embeddings, you can choose any model from huggingface transformers
    });
    console.log("Embeddings model configured");

    //4.test the embeddings model
    //we are creating a vector from the text using the embeddings model, it returns an array of numbers which is the vector representation of the text
    const test = await embeddings.embedQuery("What is SQL?"); //creating a vector from the text using the embeddings model, it returns an array of numbers which is the vector representation of the text
    //embeQuery function is doing a async taks as it is it will take the text "What is SQL?" and pass it to the model to create a vector representation of the text, and it will return an array of numbers which is the vector representation of the text, we are storing that array in the variable test
    //proomise donot resolve immediately as it is doing a async task, it will take some time to create the vector representation of the text, so we need to use await to wait for the vector to be created before we can use it
    console.log("Vector created", test); //actual vectors
    console.log("length of vector", test.length);//length of the vector -> dimension that will represent the test text "What is SQL?"

    //5. configure pinecone - pinecone setup
    const pinecone = new Pinecone(); //creating an instance of pinecone, it will be used to connect to the pinecone database
    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME); //we have access to pinecone db
    console.log("Pinecone Configured");
    
    //6. store in pinecone
    //we are storing the chunked documents in the pinecone database using the pinecone store, it will create vectors from the chunked documents using the embeddings model and then it will store those vectors in the pinecone database, it also stores the metadata of the chunked documents in the pinecone database, so that we can retrieve the original chunked document when we search for a vector in the pinecone database
    await PineconeStore.fromDocuments(chunkedDocs, embeddings, {
        //when key and value are same, we only write the key
        pineconeIndex, //pinecone index to store the vectors
        maxConcurrency: 5, //max number of documents to process in parallel
        //at a time we take 5 vectors and store it in pinecone database.
    });
    console.log("Data Stored successfully in Pinecone");
}


indexDocument();