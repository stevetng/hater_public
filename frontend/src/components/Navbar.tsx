import React, { useState, useEffect } from "react";
import { Link as NavLink, useNavigate } from "react-router-dom";
import {
  AppBar,
  AppBarProps,
  Box,
  Link,
  Toolbar,
  useTheme,
} from "@mui/material";

export function NavBar(props: AppBarProps): JSX.Element {
  const { sx, ...other } = props;
  const [show, setShow] = useState(true);
  let lastScrollY = window.scrollY;
  const theme = useTheme();

  const controlNavbar = () => {
    if (window.scrollY > lastScrollY) {
      setShow(false);
    } else {
      setShow(true);
    }
    lastScrollY = window.scrollY;
  };

  useEffect(() => {
    window.addEventListener("scroll", controlNavbar);
    return () => {
      window.removeEventListener("scroll", controlNavbar);
    };
  }, []);

  return (
    <>
      <AppBar
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: "rgba(0, 0, 0, 0)",
          backdropFilter: "blur(5px)",
          color: "black",
          transition: "top 0.3s",
          top: show ? "0" : "-64px",
          boxShadow: "none",
          ...sx,
        }}
        position="fixed"
        {...other}
      >
        <Toolbar sx={{ borderBottom: '0.5px solid black' }}>
          <Box sx={{ display: { xs: "none", sm: "block"} }}>
            <Link
              color="inherit"
              underline="none"
              to="/"
              component={NavLink}
              sx={{ pl: 2, pr: 2 }}
            >
              Home
            </Link>
            <Link
              color="inherit"
              underline="none"
              to="/optout"
              component={NavLink}
              sx={{ pl: 2, pr: 2 }}
            >
              Opt Out
            </Link>
          </Box>
        </Toolbar>
      </AppBar>
    </>
  );
}
