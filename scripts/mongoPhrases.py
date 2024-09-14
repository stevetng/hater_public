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
phrases = {
    "fitness": [
        "Sweat more, complain less, you lazy fuck",
        "Your body won't change if your effort doesn't, dipshit",
        "You're only as strong as your weakest workout, so stop being a pussy",
        "Skipping today? Someone else isn't, you fat slob",
        "Pain is temporary. Weakness is forever, weakling",
        "Results come to those who hustle, not those who hope, dumbass",
        "You haven't earned a break yet. Keep pushing, you pathetic excuse for an athlete",
        "Don't just lift weights. Lift your standards, you mediocre piece of shit",
        "Get off your ass and into the gym, you worthless couch potato",
        "No pain, no gain, motherfucker",
        "Sore today, strong tomorrow, or just a whiny bitch forever",
        "Your excuses are as weak as your muscles, loser",
        "Sweat is just your fat crying, so make it sob",
        "If it doesn't challenge you, it doesn't change you, you complacent fuck",
        "The only bad workout is the one that didn't happen, so stop being a lazy cunt",
        "Your body is a reflection of your lifestyle, you disgusting slob",
        "Fitness is not about being better than someone else, it's about being better than you used to be, you stagnant piece of shit",
        "The pain you feel today will be the strength you feel tomorrow, if you're not too much of a pussy to push through",
        "Don't wish for it, work for it, you entitled brat",
        "The hardest lift of all is lifting your fat ass off the couch",
        "If you still look good at the end of your workout, you didn't train hard enough, pretty boy",
        "Suck it up now, or suck it in forever, tubby",
        "Your body keeps score, and right now you're losing, fatass",
        "The only thing standing between you and your goal is the bullshit story you keep telling yourself, liar",
        "Fitness is like marriage, you can't cheat on it and expect it to work, you unfaithful bastard",
        "The difference between who you are and who you want to be is what you do, so do something, useless fuck",
        "Your body can stand almost anything. It's your mind you have to convince, you weak-willed bitch",
        "If you want to be a different fish, you've got to jump out of the school, you conformist pussy"
    ],
    "family": [
        "Your family deserves better than your half-assed effort, you selfish prick",
        "Stop being a spectator in your own family's life, you useless waste of space",
        "Talk is cheap. Show your family you care through actions, or shut the fuck up",
        "Be the person your family can rely on, not just the one who shows up, you unreliable bastard",
        "Your family won't remember your excuses, only your dedication, so stop making excuses, asshole",
        "Step up for your family. They deserve your best, not your pathetic leftovers",
        "Are you a burden or a blessing to your family? Right now, you're just dead weight",
        "Prove your love through hard work and sacrifice, or admit you're a shitty family member",
        "Your family sees your true self. Make them proud, or continue being a disappointment",
        "Stop neglecting your family, you self-centered piece of shit",
        "Your kids are watching you, so stop being such a fucking loser",
        "Family time isn't optional, dickhead. Make it a priority or lose them forever",
        "Your spouse deserves a partner, not another child to take care of, grow the fuck up",
        "Stop half-assing fatherhood, you deadbeat",
        "Your family needs a leader, not a lazy sack of shit",
        "Put down your phone and engage with your family, you antisocial fuck",
        "Your family's success is your responsibility. Stop shirking it, coward",
        "Be the role model your kids deserve, not the cautionary tale they'll tell their therapist",
        "Your family's love isn't unconditional. Earn it, you ungrateful bastard",
        "Stop treating your home like a hotel, you freeloading piece of shit",
        "Your family's respect is earned, not given. Right now, you're earning jack shit",
        "Be a fucking adult and take care of your family's needs",
        "Your family deserves more than your emotional unavailability, you cold-hearted bastard",
        "Stop making your spouse do all the emotional labor, you selfish prick",
        "Your family isn't a backdrop for your life. Make them the focus, you narcissistic asshole",
        "Be present when you're with your family, or don't bother showing up at all, you distracted fuck",
        "Your family needs your time and attention, not your fucking excuses",
        "Stop prioritizing work over family, you workaholic piece of shit"
    ],
    "love": [
        "Legacy is built on actions, not words, so shut up and do something, asshole",
        "Your partner deserves your full effort, not your leftovers, you selfish prick",
        "Love is an action, not just a feeling, so act like it, you lazy fuck",
        "You think you're a good partner? Show it every day, or admit you're a shitty one",
        "Stop waiting for appreciation. Earn it, you entitled brat",
        "Relationships thrive on effort, not convenience, so put in the fucking work",
        "Don't just be present. Be engaged, you emotionally distant asshole",
        "You haven't done enough until your partner feels it, so do more, dickhead",
        "Take responsibility for your part in the relationship, you blame-shifting bastard",
        "Your partner needs your best, not your excuses, so step up or step out",
        "Prove your commitment through consistent effort, or admit you're just playing house",
        "Stop taking your partner for granted, you ungrateful piece of shit",
        "Your relationship isn't a spectator sport. Get in the game, you passive fuck",
        "Be the partner you promised to be, not the disappointment you've become",
        "Your partner's happiness is your responsibility too, so stop being so fucking selfish",
        "Relationships don't run on autopilot, you lazy sack of shit",
        "Stop expecting your partner to read your mind, use your fucking words",
        "Your partner deserves more than your half-assed attempts at romance, try harder",
        "Be the reason your partner smiles, not the reason they cry, you insensitive prick",
        "Your relationship needs nurturing, not neglect, so stop being such a careless asshole",
        "Stop comparing your relationship to others and focus on improving your own, you envious fuck",
        "Your partner's trust is earned, not given. Right now, you're earning jack shit",
        "Be the partner you'd want to have, you hypocritical bastard",
        "Your relationship isn't a convenience, it's a commitment. Act like it, you fair-weather fuck",
        "Stop letting your ego ruin your relationship, you narcissistic piece of shit",
        "Your partner's needs come before your wants, so prioritize better, you selfish asshole",
        "Be vulnerable with your partner, or admit you're too much of a coward for real intimacy",
        "Your relationship deserves more than your emotional unavailability, you cold-hearted bastard"
    ],
    "friendship": [
        "Good friends don't tolerate mediocrity, so stop being such a fucking loser",
        "Be the friend who pushes others to be better, not the enabler of their bullshit",
        "Your friends see through your laziness. Step up, you useless sack of shit",
        "Don't just be there for the good times. Be there for the hard times, you fair-weather fuck",
        "True friendship is earned through effort, not your half-assed attempts",
        "Are you inspiring your friends or dragging them down? Right now, you're dead weight",
        "Be the friend who holds others accountable, not the one who lets them off the hook",
        "Friendship is a two-way street. Contribute more, you selfish prick",
        "Your friends deserve your best, not your excuses, so stop being such a flake",
        "Push your friends to succeed, and they'll push you too, or admit you're a shitty friend",
        "Stop being the toxic friend in the group, you manipulative asshole",
        "Your friends aren't your therapists, so stop dumping your shit on them",
        "Be the friend who shows up, not the one who always has an excuse",
        "Stop gossiping about your friends, you two-faced bitch",
        "Your friends' success isn't a threat to yours, so stop being such a jealous cunt",
        "Be honest with your friends, even when it's hard, you cowardly piece of shit",
        "Stop using your friends for favors and actually be there for them, you selfish bastard",
        "Your friends deserve more than your half-assed attention, so put down your fucking phone",
        "Be the friend who calls out bullshit, not the one who enables it",
        "Stop being the drama queen of your friend group, you attention-seeking whore",
        "Your friends aren't your personal audience, so stop making everything about you",
        "Be reliable or be gone, you flaky piece of shit",
        "Stop expecting your friends to always accommodate you, you entitled brat",
        "Your friends deserve your loyalty, not your conditional bullshit",
        "Be the friend who lifts others up, not the one who tears them down, you toxic asshole",
        "Stop using your friends as emotional punching bags, you unstable fuck",
        "Your friends aren't your competition, so stop trying to one-up them, you insecure prick",
        "Be the friend who remembers important dates, not the one who always forgets, you self-centered bastard"
    ],
    "career": [
        "Your job isn't finished until it's done perfectly, so stop half-assing it, you lazy fuck",
        "Success at work is earned, not given, so earn it or get the fuck out",
        "Stop blaming others for your lack of success, you incompetent piece of shit",
        "You think you're working hard? Double it, you mediocre bastard",
        "Your career is your responsibility. Own it, or admit you're a fucking failure",
        "Excuses don't get promotions. Results do, so shut up and produce",
        "Be the hardest worker in the room, every room, or be the first one fired",
        "Your paycheck reflects your effort. Increase both, or stay a broke loser",
        "Your work ethic should speak louder than your words, so let your actions do the talking",
        "Stop waiting for opportunities. Create them, you passive piece of shit",
        "Your job isn't just a paycheck, it's a fucking responsibility. Act like it",
        "Stop complaining about your job and do something to improve it, you whiny bitch",
        "Your career won't advance itself, so get off your ass and make it happen",
        "Be irreplaceable or be replaced, you expendable fuck",
        "Your mediocrity is holding you back. Strive for excellence or get left behind",
        "Stop watching the clock and start watching your output, you lazy bastard",
        "Your job performance is a reflection of your character, and right now it's shit",
        "Be the employee everyone wants to work with, not the one everyone avoids",
        "Your career goals won't achieve themselves, so stop procrastinating and start hustling",
        "Stop settling for average and push for extraordinary, you complacent fuck",
        "Your work isn't just about you, it affects the whole team. Stop being so selfish",
        "Be the solution, not the problem, you useless piece of shit",
        "Your career is a marathon, not a sprint. Pace yourself or burn out, dumbass",
        "Stop expecting praise for doing the bare minimum, you entitled prick",
        "Your attitude determines your altitude, and right now you're scraping the bottom",
        "Be proactive, not reactive, you passive aggressive fuck",
        "Your career success is directly proportional to the value you bring. Bring more or get out",
        "Stop playing office politics and focus on your damn job, you manipulative bastard"
    ],
    "passion": [
        "Your passion project deserves more than just your spare time, you half-assed fuck",
        "Are you really passionate, or just pretending? Stop lying to yourself, poser",
        "Stop dreaming. Start doing, you lazy piece of shit",
        "You haven't done enough until your passion project succeeds, so work harder, loser",
        "Excuses kill dreams. Effort fuels them. So fuel up or shut up",
        "Be relentless in pursuing your passion, or admit it's just a hobby, you casual fuck",
        "Your passion project won't thrive on minimal effort, so stop being such a lazy bastard",
        "Prove your passion through your dedication, or stop calling it a passion, you fraud",
        "Stop talking about it. Start building it, you all-talk-no-action piece of shit",
        "Your passion project needs your full commitment, not just your interest, you wishy-washy fuck",
        "Your passion doesn't give a shit about your excuses, so shut up and work",
        "Stop waiting for the 'right time' to pursue your passion. The time is now, you procrastinating fuck",
        "Your passion project isn't a side hustle, it's your fucking legacy. Treat it that way",
        "Be obsessed or be average, there's no in-between, you mediocre piece of shit",
        "Your passion doesn't care about your comfort zone, so get uncomfortable or get out",
        "Stop treating your passion like a hobby and start treating it like a business, you amateur fuck",
        "Your passion project deserves your best hours, not your leftover energy, you selfish prick",
        "Be willing to sacrifice for your passion, or admit it's not really your passion, you fair-weather fuck",
        "Your passion project won't build itself, so stop making excuses and start making progress",
        "Stop waiting for inspiration and start working, you lazy, unmotivated piece of shit",
        "Your passion should consume you, not just occupy you, you lukewarm bastard",
        "Be the person your passion project needs you to be, not the person you've settled for being",
        "Your passion project deserves consistency, not your sporadic attention, you unreliable fuck",
        "Stop letting fear hold you back from your passion, you cowardly piece of shit",
        "Your passion project is a reflection of you, so stop half-assing it, you mediocre bastard",
        "Be willing to fail for your passion, or you'll never truly succeed, you risk-averse pussy",
        "Your passion doesn't care about your comfort, your schedule, or your excuses. It only cares about results",
        "Stop treating your passion like a backup plan and start treating it like your main focus, you uncommitted fuck"
    ]
}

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