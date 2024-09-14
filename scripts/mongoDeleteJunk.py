from twilio.rest import Client
import os
from dotenv import load_dotenv
import pymongo
import sys

load_dotenv()

theAtlasConnectionString = os.getenv('ATLAS_CONNECTION_STRING')

def deleteAll():
    try:
        myClient = pymongo.MongoClient(theAtlasConnectionString)
    except pymongo.errors.ConfigurationError:
        print("An Invalid URI host error was received. Is your Atlas host name correct in your connection string?")
        sys.exit(1)

    myMongoDb = myClient.test
    myCollection = myMongoDb["users"]

    # Delete all documents in the messages collection
    result = myCollection.delete_many({})
    print(f"Deleted {result.deleted_count} documents from the messages collection.")



if __name__ == "__main__":
    deleteAll()