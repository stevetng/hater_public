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
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import React, { useState } from "react";
import { useMutation } from "../core/api";
import { ProfileProps } from "../types/ProfileProps";

export default function Home(): JSX.Element {
  const [successfulSubscribe, setSuccessfulSubscribe] = useState(false);
  const [unsuccessfulSubscribe, setUnsuccessfulSubscribe] = useState(false);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneNumberError, setPhoneNumberError] = useState(false);
  const [phoneNumberHelperText, setPhoneNumberHelperText] = useState("");
  const [loading, setLoading] = useState(false);
  const [topics, setTopics] = useState<string[]>([]);
  const createProfile = useMutation("CreateProfile");

  const handleTopicsChange = (event: any) => {
    const {
      target: { value },
    } = event;
    setTopics(typeof value === "string" ? value.split(",") : value);
  };

  const attemptContinue = async (e: any) => {
    e.preventDefault();

    try {
      setLoading(true);
      const profileInfo = {
        name: name,
        email: "",
        phone: phoneNumber,
        active: true,
        sends: 0,
        topics: topics,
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
      sx={{
        marginTop: (x) => x.spacing(3),
        marginBottom: (x) => x.spacing(3),
        backgroundColor: "#f0f4f8",
        padding: (x) => x.spacing(4),
        borderRadius: 2,
        boxShadow: 3,
      }}
    >
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h2" gutterBottom>
          Welcome to Daily Hater
        </Typography>
        <Typography variant="h5">
          Your daily dose of inspiration, delivered straight to your phone.
        </Typography>
      </Box>

      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Opt-In for Daily Hater SMS
        </Typography>
        <Typography variant="body1" gutterBottom>
          Enter your details below to receive daily messages directly to your
          phone.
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
            onChange={(e) => {
              let inputPhoneNumber = e.target.value;
              inputPhoneNumber = inputPhoneNumber.replace(/\D/g, "");
              if (inputPhoneNumber.length == 10) {
                inputPhoneNumber = "1" + inputPhoneNumber;
              }

              if (inputPhoneNumber.length != 11) {
                setPhoneNumberError(true);
                setPhoneNumberHelperText("Please enter a valid phone number.");
                return;
              }

              setPhoneNumber(inputPhoneNumber);
            }}
            helperText={phoneNumberHelperText}
            error={phoneNumberError}
            margin="normal"
            variant="outlined"
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel id="topics-label">Topics</InputLabel>
            <Select
              labelId="topics-label"
              id="topics"
              multiple
              value={topics}
              onChange={handleTopicsChange}
              renderValue={(selected) => selected.join(", ")}
              label="Topics"
            >
              <MenuItem value="Career">Career</MenuItem>
              <MenuItem value="Love">Love</MenuItem>
              <MenuItem value="Fitness">Fitness</MenuItem>
              <MenuItem value="Creativity">Creativity</MenuItem>
            </Select>
          </FormControl>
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
