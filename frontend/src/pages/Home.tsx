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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import React, { useState } from "react";
import { useMutation } from "../core/api";
import { ProfileProps } from "../types/ProfileProps";
import { countryCodes } from "../util/CountryCodes";
import { RotatingMessageBlock } from "../components/MessageBubble";
import "../styles/LandingPage.css";

export default function Home(): JSX.Element {
  const [successfulSubscribe, setSuccessfulSubscribe] = useState(false);
  const [unsuccessfulSubscribe, setUnsuccessfulSubscribe] = useState(false);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [phoneNumberError, setPhoneNumberError] = useState(false);
  const [phoneNumberHelperText, setPhoneNumberHelperText] = useState("");
  const [loading, setLoading] = useState(false);
  const [goals, setGoals] = useState<string>("");
  const [frequency, setFrequency] = useState<string>("daily");
  const createProfile = useMutation("CreateProfile");

  const attemptContinue = async (e: any) => {
    e.preventDefault();

    try {
      setLoading(true);
      const profileInfo = {
        name: name,
        email: "",
        phone: countryCode + phoneNumber,
        active: true,
        sends: 0,
        goals: goals,
        messagingFrequency: frequency,
        createdAt: Date.now(),
        activePeriods: [{ start: Date.now(), end: Date.now() }],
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

      <Container className="signup-container">
        <Box className="signup-form" sx={{ textAlign: "center", mb: 4 }}>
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
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={4}>
                  <FormControl fullWidth>
                    <InputLabel id="country-code-label">
                      Country Code
                    </InputLabel>
                    <Select
                      labelId="country-code-label"
                      id="country-code"
                      value={countryCode}
                      label="Country Code"
                      onChange={(e) => setCountryCode(e.target.value)}
                    >
                      {countryCodes.map((country) => (
                        <MenuItem key={country.code} value={country.code}>
                          {country.code} ({country.country})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={8}>
                  <TextField
                    id="phoneNumber"
                    placeholder="Phone number"
                    type="tel"
                    name="phoneNumber"
                    onChange={(e) => {
                      let inputPhoneNumber = e.target.value;
                      inputPhoneNumber = inputPhoneNumber.replace(/\D/g, "");

                      if (inputPhoneNumber.length < 10) {
                        setPhoneNumberError(true);
                        setPhoneNumberHelperText(
                          "Please enter a valid phone number."
                        );
                        return;
                      }

                      setPhoneNumber(inputPhoneNumber);
                      setPhoneNumberError(false);
                      setPhoneNumberHelperText("");
                    }}
                    helperText={phoneNumberHelperText}
                    error={phoneNumberError}
                    variant="outlined"
                    fullWidth
                    required
                    InputProps={{ sx: { height: "56px" } }}
                  />
                </Grid>
              </Grid>
            </Box>
            <TextField
              id="goals"
              placeholder="Your goals"
              name="goals"
              onChange={(e) => {
                setGoals(e.target.value);
              }}
              multiline
              rows={4}
              margin="normal"
              variant="outlined"
              fullWidth
              required
              sx={{ mb: 2 }}
            />
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl sx={{ flex: 1 }}>
                <InputLabel id="frequency-label">Frequency</InputLabel>
                <Select
                  labelId="frequency-label"
                  id="frequency-code"
                  value={frequency}
                  label="Frequency"
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  <MenuItem key={"daily"} value={"daily"}>
                    Daily
                  </MenuItem>
                  <MenuItem key={"weekly"} value={"weekly"}>
                    Weekly
                  </MenuItem>
                  <MenuItem key={"monthly"} value={"monthly"}>
                    Monthly
                  </MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="contained"
                color="primary"
                sx={{ flex: 1 }}
                onClick={async (e) => {
                  await attemptContinue(e);
                }}
                disabled={loading}
              >
                Submit
              </Button>
            </Box>
          </Box>
        </Box>
        <RotatingMessageBlock />
      </Container>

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
