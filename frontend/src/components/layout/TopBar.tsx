import { ApolloProvider } from "@apollo/client/react";
import {
  ColourSchemeButton,
  Logo,
  Navbar,
  useAuth,
  User,
} from "@diamondlightsource/sci-react-ui";
import {
  Box,
  Divider,
  IconButton,
  Stack,
  Theme,
  Typography,
} from "@mui/material";
import { Menu } from "lucide-react";
import { NavbarSessionSelector } from "../../../unified/src/components/NavbarSessionSelector";
import { apolloClientUlims } from "../../ApolloClient";
import { Dispatch } from "react";
import { AppStatus } from "../../../unified/src/types";
import { topBarHeight } from "./layoutConstants";

const TopBar = ({
  open,
  setOpen,
  setAppStatus,
}: {
  open: boolean;
  setOpen: Dispatch<boolean>;
  setAppStatus: Dispatch<AppStatus>;
}) => {
  const auth = useAuth();
  return (
    <Navbar
      surface="surface"
      variant="base"
      containerWidth={false}
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: topBarHeight,
        zIndex: (theme: Theme) => theme.zIndex.drawer + 1,
        borderBottom: (theme: Theme) =>
          `1px solid ${theme.palette.border.subtle}`,
      }}
      leftSlot={
        <Stack direction="row" alignItems="center">
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 2 }}
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </IconButton>

          <Box
            sx={{ mr: 2, width: 100, display: "flex", alignItems: "center" }}
          >
            <Logo />
          </Box>

          <Divider
            orientation="vertical"
            variant="middle"
            flexItem
            sx={{ borderColor: "currentColor", opacity: 0.3 }}
          />

          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ ml: 1.5, mr: 1.25 }}
          >
            ImagingHub
          </Typography>

          <Divider
            orientation="vertical"
            variant="middle"
            flexItem
            sx={{ borderColor: "currentColor", opacity: 0.3 }}
          />

          <ApolloProvider client={apolloClientUlims}>
            <NavbarSessionSelector setAppStatus={setAppStatus} />
          </ApolloProvider>
        </Stack>
      }
      rightSlot={
        <>
          <User auth={auth} />
          <ColourSchemeButton />
        </>
      }
    />
  );
};

export default TopBar;
