# hater

#### Overview

In `frontend`/`backend`, you'll find the full-stack app that allows users to sign-up for the mailing list

It was built using the MERN stack: MongoDB, Express, React, and Node JS.

# Backend

The backend was built using MongoDB, Express, and Node JS. Start by looking at
the `server.js` file, which instantiates a connection to the MongoDB database and
creates an Express-backed API which relies on the `routes.js` file to route
requests to their controllers. The controllers rely on the models to answer post/
put/get/update/delete requests.

Keys should be placed both in `env.yaml` (for GCP to recognize process.env.\_\_\_)
as well as `.env` for local development. The `.env` file keys should be listed as
`KEYNAME=value`. The `env.yaml` file keys should be listed as `KEYNAME: value`

Dependencies are handled by npm. If it's your first time running the backend
locally, do `npm install` and potentially `sudo npm install -g --force nodemon`.
This should be done from the backend directory

## Scripts:

`nodemon server`

which runs the backend in development mode at http://localhost:3001 and
reloads upon edit.
To ensure successful runs, make sure a MongoDB cluster is connected, and a
current IP address is whitelisted. This may mean your local IP or the IP of the
service in GCP

# Frontend

The frontend was built using React, which starts in the `public/index.html` file.
The `root` div is grabbed in `src/index.js` and replaced by App in `App.js`.
There, Main and NavBar components are rendered. Main routes users to the home
page, profile page, spot creation page, and trip creation page.

There are forms in the home, spot, and trip pages.
The home page lets users sign up for a new account. Password authentication is
done using bcrypt, which has a compareSync method. Password hashing is done by
bcrypt's hashSync method, which automatically generates a salt before hashing.

Note that the important typings that are copied from the backend are found in the following files:
`frontend/onourway/src/components/SpotInfo.tsx`
`pages/EditTrip.tsx`
`pages/Profile.tsx`

## Scripts:

For your first time, first install yarn, then run `yarn install` from `onourway/frontend/onourway``

`npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

## Deploying the Backend

The backend API server is hosted in GCP. It is built using Docker. The following commands are used (running from the `backend` folder):

```
<!-- This creates an image named backend -->
1  docker build -t backend .
<!-- This will show that the backend image has been created -->
2  docker images
<!-- This will run the image in a container -->
3  PORT=8080 && docker run --rm backend
4  gcloud run deploy --env-vars-file=env.yaml
<!-- Options: deploying from source w default name, us-west4 -->
<!-- Note: you need to have the GCP CLI installed & be authenticated for the given project (hater-428302 or smt) -->
```

## Deploying the Frontend

Vercel is used to serve the frontend. Vercel is mostly a frontend-oriented hosting service. It is automatically updated when the master branch is pushed-to. This connection was established from the Vercel dashboard.

## Deploying the twilio script

The script `dailySending/main.py` and any other future cron script can be deployed by deploying a cloud function & setting up an appropriate scheduler for it. Include all non-standard packages in a `requirements.txt` file

1. cloud function deployment for a function named "send_insult" (the name as it is in the main.py file as well as what the eventual gcp cloud function will be named):

```
gcloud functions deploy send_insult \
--runtime python39 \
--trigger-http \
--allow-unauthenticated \
--env-vars-file=env.yaml
```

2. scheduler configuration for the gcp cloud function named "send_insult":

```
gcloud scheduler jobs create http send_insult \
--schedule="0 9 * * *" \
--uri=https://us-central1-hater-428302.cloudfunctions.net/send_insult \
--http-method=GET \
--location=us-west4
```
