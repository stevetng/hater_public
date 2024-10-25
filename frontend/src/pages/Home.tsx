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
    <Container >
      <Grid container maxWidth="lg" spacing={8} alignItems="center" sx={{ padding: '24px 0' }}>
        {/* Left side - Hero text */}
        <Grid item xs={12} md={6}>
          <Box sx={{ textAlign: "left" }}>
            <Typography variant="h3" gutterBottom>
              Need more Haters?
            </Typography>
            <Typography variant="h3" gutterBottom>
              Say less.
            </Typography>
            <Typography variant="h5" gutterBottom>
              With Daily Hater, you receive a daily dose of inspiration, straight to your phone.
            </Typography>
            <RotatingMessageBlock />
          </Box>
        </Grid>
        <Grid item md={1} />
        {/* Right side - Form */}
        <Grid item xs={12} md={5}>
          <Box sx={{border: '0.5px solid #ccc', borderRadius: '12px', padding: '48px 0px 48px 0px'}}>
            <Box component="form">
              <Grid container spacing={2}>
                <Grid item xs={9} sx={{ margin: '0 auto' }}>
                  <Box sx={{ textAlign: "left" }}>
                      <Typography variant="h5" gutterBottom>
                        Opt-In for Daily Hater SMS
                      </Typography>
                    </Box>
                </Grid>
                
                <Grid item xs={9} sx={{ margin: '0 auto', borderRadius: '12px' }}>
                  <TextField
                    id="name"
                    placeholder="Name"
                    name="name"
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    margin="normal"
                    variant="outlined"
                    fullWidth
                    required
                  />
                </Grid>
  
                <Grid item xs={9} sx={{ margin: '0 auto', borderRadius: '12px' }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <FormControl sx={{ flex: 1 }}>
                      <InputLabel id="country-code-label">Country Code</InputLabel>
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

                    <TextField
                      id="phoneNumber"
                      placeholder="Phone number"
                      type="tel"
                      name="phoneNumber"
                      onChange={(e) => {
                        const inputPhoneNumber = e.target.value.replace(/\D/g, "");
                        const isValid = inputPhoneNumber.length >= 10;
                        
                        setPhoneNumber(isValid ? inputPhoneNumber : "");
                        setPhoneNumberError(!isValid);
                        setPhoneNumberHelperText(
                          isValid ? "" : "Please enter a valid phone number."
                        );
                      }}
                      helperText={phoneNumberHelperText}
                      error={phoneNumberError}
                      variant="outlined"
                      sx={{ flex: 2 }}
                      required
                      InputProps={{ sx: { height: "56px" } }}
                    />
                  </Box>
                </Grid>
  
                <Grid item xs={9} sx={{ margin: '0 auto', borderRadius: '12px' }}>
                  <TextField
                    id="goals"
                    placeholder="Your goals"
                    name="goals"
                    onChange={(e) => setGoals(e.target.value)}
                    multiline
                    rows={4}
                    margin="normal"
                    variant="outlined"
                    fullWidth
                    required
                    sx={{ mb: 2 }}
                  />
                </Grid>
  
                <Grid item xs={9} sx={{ margin: '0 auto', borderRadius: '12px' }}>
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
                        {["daily", "weekly", "monthly"].map((freq) => (
                          <MenuItem key={freq} value={freq}>
                            {freq.charAt(0).toUpperCase() + freq.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Button
                      variant="contained"
                      color="primary"
                      sx={{ flex: 1 }}
                      onClick={attemptContinue}
                      disabled={loading}
                    >
                      Submit
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Grid>
      </Grid>
  
      {/* Notifications */}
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
    </Container>
  );
}
