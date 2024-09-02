import React from "react";
import "./App.css";
import { Box, Toolbar } from "@mui/material";
import { NavBar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Route, Routes } from "react-router-dom";
import { About, Home, OptOut, Terms } from "./pages/index";

function App() {
  return (
    <div className="app-wrapper">
      <Box
        sx={{
          background: "linear-gradient(to bottom right, #0000ff, #7fffd4)",
          padding: (x) => x.spacing(3),
          minHeight: "90vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <NavBar />
        <Toolbar />
        <div className="routes-wrapper">
          <Routes>
            <Route index element={<React.Suspense children={<Home />} />} />
            <Route
              path="/about"
              element={<React.Suspense children={<About />} />}
            />
            <Route
              path="/terms"
              element={<React.Suspense children={<Terms />} />}
            />
            <Route
              path="/optout"
              element={<React.Suspense children={<OptOut />} />}
            />
          </Routes>
        </div>
      </Box>

      <Footer />
    </div>
  );
}

export default App;
