import { Box, Container, Link, Typography } from "@mui/material";
import { Link as NavLink } from "react-router-dom";

export function Footer(): JSX.Element {
  return (
    <footer>
      <Box
        mt={4}
        bgcolor="fill.lighter"
        py={4}
        sx={{
          width: "100%",
          backgroundColor: "#333",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <Container>
          <Box
            sx={{ display: "flex", justifyContent: "center", gap: 2, mb: 2 }}
          >
            <Link color="inherit" underline="none" to="/" component={NavLink}>
              Home
            </Link>
            <Link
              color="inherit"
              underline="none"
              to="/about"
              component={NavLink}
            >
              About
            </Link>
            <Link
              color="inherit"
              underline="none"
              to="/terms"
              component={NavLink}
            >
              Terms of Use
            </Link>
          </Box>
          <Typography variant="body2">
            &copy; 2024 Automated Motivator. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </footer>
  );
}
