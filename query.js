import readlineSync from 'readline-sync'; // which allows the user to type the input in terminal and sync means it will wait for the user to input before moving on to the next line of code
import * as dotenv from 'dotenv'; 
dotenv.config(); 

import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';
import { HuggingFaceTransformersEmbeddings } from '@langchain/community/embeddings/huggingface_transformers';


//creating embedding model object
const embeddings = new HuggingFaceTransformersEmbeddings({
    model: "Xenova/all-MiniLM-L6-v2" //model used in indexing
});

//write logic for getting input from user and providing response
async function chatting(question) {
    //initialize pinecone - setup pinecone for establishing connection
    const pinecone = new Pinecone();
    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME); //we have access to pinecone db

    //we need to load the stored vector
    const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
       //object
       //key value pair
        pineconeIndex, //pinecone index to store the vectors --> looking for the existing index in pinecone database
    });

    //fetch top 5 results
    console.log("Fetching top 5 results");
    
    const result = await vectorStore.similaritySearch(question, 5); //similarity search is used to search for the similar vectors in the pinecone database, it takes the input text and creates a vector from it using the embeddings model, then it searches for the similar vectors in the pinecone database and returns the top 5 similar vectors, we are storing those vectors in the variable result
// semantic searching - finding teh nearest closest vector , we are passing query and how many results we want 
    //extract the txt alone form the result -> that is the metadata


    const onlyText = result.map((doc, index) => ({   
        //getting one document and its index at a time 
        rank: index + 1, //rank of the result -> it will start from 1 and increment by 1 for each result
        text: doc.pageContent, //getting the text from the document
    }));

    console.log("Printing top 5 Documents");
    // console.log(onlyText);
    onlyText.forEach((elem) => {
        console.log(`Rank ${elem.rank}`);
        console.log(elem.text);
    });
      return onlyText;  
    }

    async function main() {
        const question = readlineSync.question("Ask me Anything about SQL: ");
        const response = await chatting(question); //as chatting function is doing async task, we need to use await to wait for the response before we can print it
        console.log("\n Final Response:");
        console.log(response);
        //loop
        main();
    }

    main();