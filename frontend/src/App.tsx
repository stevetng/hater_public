import React from "react";
import "./App.css";
import { Toolbar } from "@mui/material";
import { NavBar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Route, Routes } from "react-router-dom";
import { About, Home, Terms } from "./pages/index";

function App() {
  return (
    <div className="app-wrapper">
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
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default App;
