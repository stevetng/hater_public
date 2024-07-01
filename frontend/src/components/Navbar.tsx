import React from "react";
import { Link as NavLink, useNavigate } from "react-router-dom";
import { AppBar, AppBarProps, Box, Link, Toolbar } from "@mui/material";
export function NavBar(props: AppBarProps): JSX.Element {
  const { sx, ...other } = props;

  return (
    <>
      <AppBar
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, ...sx }}
        color="default"
        variant="outlined"
        {...other}
      >
        <Toolbar>
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Link
              color="inherit"
              underline="none"
              to="/home"
              component={NavLink}
              sx={{ pl: 2, pr: 2 }}
            >
              Home
            </Link>
          </Box>
        </Toolbar>
      </AppBar>
    </>
  );
}
