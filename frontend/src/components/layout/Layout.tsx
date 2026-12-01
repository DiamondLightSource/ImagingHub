import React, { useState } from "react";
import {
  Outlet,
  NavLink as RouterNavLink,
  useOutletContext,
} from "react-router-dom";
import { Box, CssBaseline, styled, Alert, Stack, Divider } from "@mui/material";
import {
  ColourSchemeButton,
  Navbar,
  NavLink,
  NavLinks,
  User,
  useAuth,
  ProgressDelayed,
  SidebarNav,
} from "@diamondlightsource/sci-react-ui";
import { NavbarSessionSelector } from "../unified/src/components/NavbarSessionSelector";
import { apolloClientUlims } from "./ApolloClient";
import { ApolloProvider } from "@apollo/client/react";
import {
  AppState,
  AppStatus,
  OutletContextType,
} from "../../../unified/src/types";
import TopBar from "./TopBar";
import { LucideLayoutDashboard } from "lucide-react";
import { topBarHeight } from "./layoutConstants";

const MainContainer = styled(Box)({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minWidth: 0,
  minHeight: 0,
  overflow: "hidden",
});

const Layout = () => {
  const auth = useAuth();

  const [appStatus, setAppStatus] = useState<AppStatus>({
    state: AppState.LOADING,
  });

  const [open, setOpen] = useState<boolean>(true);

  if (auth.errors) {
    return <Alert severity="error">{auth.errors.join(", ")}</Alert>;
  }

  if (!auth.initialised) {
    return <ProgressDelayed />;
  }

  if (!auth.authenticated) {
    auth.login();
  }

  const ctx: OutletContextType = {
    appStatus: {
      appStatusVal: appStatus,
      setAppStatusVal: setAppStatus,
    },
  };

  return (
    <Box sx={{ display: "flex", height: "100%" }}>
      <CssBaseline />
      <TopBar open={open} setOpen={setOpen} setAppStatus={setAppStatus} />
      <SidebarNav
        open={open}
        setOpen={setOpen}
        navigation={[
          {
            name: "test",
            navItems: [
              {
                label: "Dashboard",
                icon: <LucideLayoutDashboard />,
                linkProps: {
                  to: "/",
                  component: NavLink,
                },
              },
            ],
          },
        ]}
      />
      {/* <Navbar
        logo="theme"
        containerWidth={false}
        position="sticky"
        leftSlot={
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            divider={<Divider orientation="vertical" flexItem />}
          >
            <NavLinks>
              <NavLink to="/" linkComponent={RouterNavLink}>
                Home
              </NavLink>
              <NavLink to="/post-processing" linkComponent={RouterNavLink}>
                Post Processing
              </NavLink>
              <NavLink to="/tomography" linkComponent={RouterNavLink}>
                Tomography
              </NavLink>
              <NavLink to="/i14" linkComponent={RouterNavLink}>
                I14
              </NavLink>
              <NavLink to="/ePSIC" linkComponent={RouterNavLink}>
                ePSIC
              </NavLink>
            </NavLinks>

            <ApolloProvider client={apolloClientUlims}>
              <NavbarSessionSelector setAppStatus={setAppStatus} />
            </ApolloProvider>
          </Stack>
        }
        rightSlot={
          <>
            <User color="white" auth={auth} />
            <ColourSchemeButton />
          </>
        }
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      /> */}
      <MainContainer>
        <Box height={topBarHeight} flexShrink={0} />
        <Outlet context={ctx satisfies OutletContextType} />
      </MainContainer>
    </Box>
  );
};

export function useOutletContextTyped() {
  return useOutletContext<OutletContextType>();
}

export default Layout;
