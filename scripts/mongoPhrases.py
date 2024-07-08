from dotenv import load_dotenv
import pymongo
import sys
import os

load_dotenv()
theAtlasConnectionString = os.getenv('ATLAS_CONNECTION_STRING')


# generated via ChatGPT
# These are grouped into categories: Fitness, Family, Relationships, Friendship, Work, and Passion
# They are still ordered from those categories, meaning that the texts received will be a bit repetitive for a while.
# Optimally, we'd at least randomize the order (very easy)

# Other thoughts:
# we could easily ask for some categories that users want motivation for on original intake & only send them phrases from those categories
# alternatively, we could ask for personal details/goals & create per-user phrases on a daily basis
phrases = [
    "Sweat more, complain less",
    "Your body won't change if your effort doesn't",
    "You're only as strong as your weakest workout",
    "Skipping today? Someone else isn't",
    "Pain is temporary. Weakness is forever",
    "Results come to those who hustle, not those who hope",
    "You haven't earned a break yet. Keep pushing",
    "Don't just lift weights. Lift your standards",
    "Your family deserves better than your half-hearted effort",
    "Stop being a spectator in your own family's life",
    "Talk is cheap. Show your family you care through actions",
    "Be the person your family can rely on, not just the one who shows up",
    "Your family won't remember your excuses, only your dedication",
    "Step up for your family. They deserve your best",
    "Are you a burden or a blessing to your family?"
    "Prove your love through hard work and sacrifice",
    "Your family sees your true self. Make them proud",
    "Legacy is built on actions, not words",
    "Your partner deserves your full effort, not your leftovers",
    "Love is an action, not just a feeling",
    "You think you're a good partner? Show it every day",
    "Stop waiting for appreciation. Earn it",
    "Relationships thrive on effort, not convenience",
    "Don't just be present. Be engaged",
    "You haven't done enough until your partner feels it",
    "Take responsibility for your part in the relationship",
    "Your partner needs your best, not your excuses",
    "Prove your commitment through consistent effort",
    "Good friends don't tolerate mediocrity",
    "Be the friend who pushes others to be better",
    "Your friends see through your laziness. Step up",
    "Don't just be there for the good times. Be there for the hard times",
    "True friendship is earned through effort",
    "Are you inspiring your friends or dragging them down?"
    "Be the friend who holds others accountable",
    "Friendship is a two-way street. Contribute more",
    "Your friends deserve your best, not your excuses",
    "Push your friends to succeed, and they'll push you too",
    "Your job isn't finished until it's done perfectly",
    "Success at work is earned, not given",
    "Stop blaming others for your lack of success",
    "You think you're working hard? Double it",
    "Your career is your responsibility. Own it",
    "Excuses don't get promotions. Results do",
    "Be the hardest worker in the room, every room",
    "Your paycheck reflects your effort. Increase both",
    "Your work ethic should speak louder than your words",
    "Stop waiting for opportunities. Create them",
    "Your passion project deserves more than just your spare time",
    "Are you really passionate, or just pretending?"
    "Stop dreaming. Start doing",
    "You haven't done enough until your passion project succeeds",
    "Excuses kill dreams. Effort fuels them",
    "Be relentless in pursuing your passion",
    "Your passion project won't thrive on minimal effort",
    "Prove your passion through your dedication",
    "Stop talking about it. Start building it",
    "Your passion project needs your full commitment, not just your interest",
]

try:
    myClient = pymongo.MongoClient(theAtlasConnectionString)
except pymongo.errors.ConfigurationError:
    print("An Invalid URI host error was received. Is your Atlas host name correct in your connection string?")
    sys.exit(1)

myMongoDb = myClient.test
myCollection = myMongoDb["phrases"]

origDate = 20240710

for phrase in phrases:
    if origDate % 100 > 28:
        origDate += 72
    origDate += 1
    myCollection.insert_one({"phrase": phrase, "date": str(origDate)})