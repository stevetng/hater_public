from twilio.rest import Client
import os
from dotenv import load_dotenv
import pymongo
import sys
from datetime import datetime

load_dotenv()

theAccountSid = os.getenv('ACCOUNT_SID')
theAuthToken = os.getenv('AUTH_TOKEN')
theTwilioNumber = os.getenv('TWILIO_NUMBER')
theAtlasConnectionString = os.getenv('ATLAS_CONNECTION_STRING')

def get_numbers():
    try:
        myClient = pymongo.MongoClient(theAtlasConnectionString)
    except pymongo.errors.ConfigurationError:
        print("An Invalid URI host error was received. Is your Atlas host name correct in your connection string?")
        sys.exit(1)

    myMongoDb = myClient.test
    myUserCollection = myMongoDb["users"]

    myUsers = myUserCollection.find()

    if not myUsers:
        print("No documents found.")

    return myUsers

def get_insult(aPhoneNumber):
    try:
        myClient = pymongo.MongoClient(theAtlasConnectionString)
    except pymongo.errors.ConfigurationError:
        print("An Invalid URI host error was received. Is your Atlas host name correct in your connection string?")
        sys.exit(1)

    myMongoDb = myClient.test
    myPhraseCollection = myMongoDb["messages"]
    myPhrase = myPhraseCollection.find_one({"deliveryDate": datetime.today().strftime("%Y-%m-%d"), "phone": aPhoneNumber})

    return myPhrase

# google cloud functions pass in a request to the function
def send_insult(_):
    client = Client(theAccountSid, theAuthToken)
    myUsers = get_numbers()

    for myUser in myUsers:
        if (myUser['active']):

            myInsult = get_insult(myUser['phone'])
            if not myInsult or myInsult == "":
                print("Out of insults") # or an off day (if user selected weekly/monthly messaging frequency)
                continue

            myUserPhone = myUser['phone']
            myUserName = myUser['name']
            print("sending %s to %s on %s" %(myInsult['content'], myUserName, myUserPhone))
            message = client.messages.create(
                to=myUserPhone,
                from_=theTwilioNumber,
                body=myInsult['content']
            )
    return "Done with sending messages"
    
# if __name__ == "__main__":
#     send_insult()