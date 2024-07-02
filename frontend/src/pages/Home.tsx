import {
  Box,
  Button,
  Container,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import React from "react";

export default function Home(): JSX.Element {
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

        <form
          action="#"
          method="post"
          style={{ display: "inline-block", textAlign: "left" }}
        >
          <TextField
            label="Name"
            variant="outlined"
            id="name"
            name="name"
            required
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Phone Number"
            variant="outlined"
            id="phone"
            name="phone"
            type="tel"
            required
            fullWidth
            sx={{ mb: 2 }}
          />
          <Button variant="contained" color="primary" type="submit" fullWidth>
            Submit
          </Button>
        </form>
      </Box>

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
    </Container>
  );
}
