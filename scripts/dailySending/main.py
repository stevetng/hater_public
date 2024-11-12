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

def get_active_users_messages(myMongoDbClient):
    myMongoDb = myMongoDbClient.test
    myUserCollection = myMongoDb["users"]

    myPreparedMessages = list(myUserCollection.aggregate([
        {"$match": {"active": True}},
        # Join with myPhraseCollection based on phone number
        {"$lookup": {
            "from": "messages",
            "localField": "phone",
            "foreignField": "phone",
            "as": "phrases"
        }},
        # Unwind the phrases to work with them individually
        {"$unwind": "$phrases"},
        # Filter phrases by today's date
        {"$match": {"phrases.deliveryDate": datetime.today().strftime("%Y-%m-%d")}},
        {"$project": {
            "phone": 1,
            "phrases": 1
        }}
    ]))

    return myPreparedMessages

def send_active_users_messages(myTwilioClient, aPreparedMessages):
    for myPreparedMessage in aPreparedMessages:
        print("sending %s to %s on %s" %(myPreparedMessage['phrases']['content'], myPreparedMessage['phrases']['username'], myPreparedMessage['phrases']['phone']))
        message = myTwilioClient.messages.create(
            to=myPreparedMessage['phrases']['phone'],
            from_=theTwilioNumber,
            body=myPreparedMessage['phrases']['content']
        )

def update_sent_messages(myMongoDbClient, aPreparedMessages):
    myMongoDb = myMongoDbClient.test
    myConversationsCollection = myMongoDb["conversations"]

    for myPreparedMessage in aPreparedMessages:
        myConversationsCollection.update_one({"phone": myPreparedMessage['phrases']['phone']}, {"$push": {"messages": {"content": myPreparedMessage['phrases']['content'], "createdAt": datetime.now(), "sentBy": "system"}}})


def get_active_users_with_no_future_messages(myMongoDbClient):
    myMongoDb = myMongoDbClient.test
    myUserCollection = myMongoDb["users"]

    myUsersWithoutMessages = list(myUserCollection.aggregate([
        {"$match": {"active": True}},
        # Join with myPhraseCollection based on phone number
        {"$lookup": {
            "from": "messages",
            "localField": "phone",
            "foreignField": "phone",
            "as": "phrases"
        }},
        {"$addFields": {
            "unsentMessages": {
                "$filter": {
                    "input": "$phrases",
                    "as": "phrase",
                    "cond": {"$gt": ["$$phrase.deliveryDate", datetime.today().strftime("%Y-%m-%d")]}
                }
            }
        }},
        # Match users with no unsent messages (empty unsentMessages array)
        {"$match": {"unsentMessages": {"$size": 0}}},
        {"$project": {
            "phone": 1,
            "name": 1
        }}
    ]))

    return myUsersWithoutMessages

def send_and_update_message_renewals(myMongoDbClient, myTwilioClient, aUsersWithoutMessages):
    for myUser in aUsersWithoutMessages:
        print("sending renewal message to %s" %(myUser['phone']))
        message = myTwilioClient.messages.create(
            to=myUser['phone'],
            from_=theTwilioNumber,
            body="What're your new goals"
        )
    update_renewal_messages(myMongoDbClient, aUsersWithoutMessages)

def update_renewal_messages(myMongoDbClient, aUsersWithoutMessages):
    myMongoDb = myMongoDbClient.test
    myConversationsCollection = myMongoDb["conversations"]

    for myUser in aUsersWithoutMessages:
        myConversationsCollection.update_one({"phone": myUser['phone']}, {"$push": { "messages": {"content": "What're your new goals", "createdAt": datetime.now(), "sentBy": "system"}}})

# google cloud functions pass in a request to the function
def send_insult(_):
    myTwilioClient = Client(theAccountSid, theAuthToken)

    try:
        myMongoDbClient = pymongo.MongoClient(theAtlasConnectionString)
    except pymongo.errors.ConfigurationError:
        print("An Invalid URI host error was received. Is your Atlas host name correct in your connection string?")
        sys.exit(1)

    # get all messages to be sent today where the user is active
    myPreparedMessages = get_active_users_messages(myMongoDbClient)

    # send the messages to the users
    send_active_users_messages(myTwilioClient, myPreparedMessages)

    # update the sent messages in the database
    update_sent_messages(myMongoDbClient, myPreparedMessages)

    # get all active users where there are no more messages to be sent in the future
    myUsersWithoutMessages = get_active_users_with_no_future_messages(myMongoDbClient)

    # send a message to the user asking if they want to continue receiving messages
    # update the sent messages in the database
    print('users without messages', len(myUsersWithoutMessages))
    send_and_update_message_renewals(myMongoDbClient, myTwilioClient, myUsersWithoutMessages)

    return "Done with sending messages"
    
# if __name__ == "__main__":
#     send_insult()