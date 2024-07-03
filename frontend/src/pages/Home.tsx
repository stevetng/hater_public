import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { useMutation } from "../core/api";
import { ProfileProps } from "../types/ProfileProps";

export default function Home(): JSX.Element {
  const [successfulSubscribe, setSuccessfulSubscribe] = useState(false);
  const [unsuccessfulSubscribe, setUnsuccessfulSubscribe] = useState(false);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const createProfile = useMutation("CreateProfile");

  const attemptContinue = async (e: any) => {
    e.preventDefault();

    try {
      setLoading(true);
      const profileInfo = {
        name: name,
        email: "",
        phone: phoneNumber,
        status: "",
        sends: 0,
        createdAt: Date.now(),
      } as ProfileProps;

      const createProfileResponse = await createProfile.commit(profileInfo);
      setLoading(false);
      setSuccessfulSubscribe(true);
      setTimeout(() => setSuccessfulSubscribe(false), 3000); // Hide the pop-up after 3 seconds
    } catch (err) {
      setLoading(false);
      setUnsuccessfulSubscribe(true);
      setTimeout(() => setUnsuccessfulSubscribe(false), 3000); // Hide the pop-up after 3 seconds
    }
  };

  return (
    <Container
      sx={{ p: 0, mr: 0, ml: 0 }}
      disableGutters
      maxWidth={false}
      id="home container"
    >
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h2" gutterBottom>
          Welcome to Daily Motivation
        </Typography>
        <Typography variant="h5">
          Your daily dose of inspiration, delivered straight to your phone.
        </Typography>
      </Box>

      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Opt-In for Daily Motivation SMS
        </Typography>
        <Typography variant="body1" gutterBottom>
          Enter your details below to receive daily motivational messages
          directly to your phone.
        </Typography>

        <Box p={4} component="form">
          <TextField
            id="name"
            placeholder="Name"
            name="name"
            onChange={(e) => {
              setName(e.target.value);
            }}
            autoComplete="name"
            margin="normal"
            variant="outlined"
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <TextField
            id="phoneNumber"
            placeholder="Phone number"
            type="tel"
            name="phoneNumber"
            onChange={(e) => setPhoneNumber(e.target.value)}
            margin="normal"
            variant="outlined"
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={async (e) => {
              await attemptContinue(e);
            }}
            disabled={loading}
          >
            Submit
          </Button>
        </Box>
      </Box>

      <Divider />

      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Why Choose Daily Motivation?
        </Typography>
        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                backgroundColor: "#fff",
                p: 2,
                borderRadius: 2,
                boxShadow: 2,
              }}
            >
              <Typography variant="h5" gutterBottom>
                Daily Inspiration
              </Typography>
              <Typography variant="body1">
                Receive motivational quotes and messages every day to keep you
                inspired and motivated.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                backgroundColor: "#fff",
                p: 2,
                borderRadius: 2,
                boxShadow: 2,
              }}
            >
              <Typography variant="h5" gutterBottom>
                Personalized Messages
              </Typography>
              <Typography variant="body1">
                Messages tailored to your preferences to ensure you get the most
                out of each day.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                backgroundColor: "#fff",
                p: 2,
                borderRadius: 2,
                boxShadow: 2,
              }}
            >
              <Typography variant="h5" gutterBottom>
                Easy Opt-In
              </Typography>
              <Typography variant="body1">
                Simple and quick sign-up process to start receiving messages
                right away.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>

      <>
        <Snackbar
          open={successfulSubscribe}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            severity="success"
            sx={{
              backgroundColor: "#fdecea",
              color: "#b71c1c",
              border: "1px solid #b71c1c",
            }}
          >
            Subscribed
          </Alert>
        </Snackbar>
        <Snackbar
          open={unsuccessfulSubscribe}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            severity="error"
            sx={{
              backgroundColor: "#fdecea",
              color: "#b71c1c",
              border: "1px solid #b71c1c",
            }}
          >
            Sorry, we were unable to subscribe you. Please try again.
          </Alert>
        </Snackbar>
      </>
    </Container>
  );
}
