import { Box, Link, Typography } from "@mui/material";
import { Link as NavLink } from "react-router-dom";

export function Footer(): JSX.Element {
  return (
    <footer>
      <Box
        mt={4}
        bgcolor="fill.lighter"
        pl="auto"
        pr="auto"
        sx={{
          width: "100%",
        }}
      >
        <Link color="inherit" underline="none" to="/" component={NavLink}>
          Home
        </Link>
        <Link color="inherit" underline="none" to="/about" component={NavLink}>
          About
        </Link>
        <Link color="inherit" underline="none" to="/terms" component={NavLink}>
          Terms of Use
        </Link>

        <Typography p={4}>Copyright Automated Motivator</Typography>
      </Box>
    </footer>
  );
}
