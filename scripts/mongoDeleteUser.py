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
    myUserCollection = myMongoDb["users"]
    myConversationsCollection = myMongoDb["conversations"]
    myMessagesCollection = myMongoDb["messages"]

    # Delete all documents in the messages collection
    result = myUserCollection.delete_one({"phone": "1115551234"})
    print(f"Deleted {result.deleted_count} users from the users collection.")

    result = myConversationsCollection.delete_one({"phone": "1115551234"})
    print(f"Deleted {result.deleted_count} conversations from the conversations collection.")

    result = myMessagesCollection.delete_one({"phone": "1115551234"})
    print(f"Deleted {result.deleted_count} messages from the messages collection.")



if __name__ == "__main__":
    deleteAll()