import { Box, Container, Typography } from "@mui/material";
import React from "react";

export default function Home(): JSX.Element {
  return (
    <Container
      sx={{ p: 0, mr: 0, ml: 0 }}
      disableGutters
      maxWidth={false}
      id="home container"
    >
      <Box>
        <Typography>Welcome to Daily Motivation</Typography>
        <Typography>
          Your daily dose of inspiration, delivered straight to your phone.
        </Typography>
      </Box>

      <Box>
        <Typography>Opt-In for Daily Motivation SMS</Typography>
        <Typography>
          Enter your details below to receive daily motivational messages
          directly to your phone.
        </Typography>

        <form action="#" method="post">
          <label>Name:</label>
          <input type="text" id="name" name="name" required />

          <label>Phone Number:</label>
          <input type="tel" id="phone" name="phone" required />

          <button type="submit">Submit</button>
        </form>
      </Box>

      <Box>
        <Box>
          <Typography>Why Choose Daily Motivation?</Typography>
          <Box>
            <Typography>Daily Inspiration</Typography>
            <Typography>
              Receive motivational quotes and messages every day to keep you
              inspired and motivated.
            </Typography>
          </Box>
          <Box>
            <Typography>Personalized Messages</Typography>
            <Typography>
              Messages tailored to your preferences to ensure you get the most
              out of each day.
            </Typography>
          </Box>
          <Box>
            <Typography>Easy Opt-In</Typography>
            <Typography>
              Simple and quick sign-up process to start receiving messages right
              away.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
