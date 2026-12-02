import React, { useState } from "react";
import { NavLink, Outlet, useOutletContext } from "react-router-dom";
import { Box, CssBaseline, styled, Alert, GlobalStyles } from "@mui/material";
import {
  useAuth,
  ProgressDelayed,
  SidebarNav,
} from "@diamondlightsource/sci-react-ui";
import {
  AppState,
  AppStatus,
  OutletContextType,
} from "../../../unified/src/types";
import TopBar from "./TopBar";
import { Cog, LucideLayoutDashboard } from "lucide-react";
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
      {/* <CssBaseline /> */}
      <GlobalStyles
        styles={{
          html: { height: "100%" },
          body: { height: "100%" },
          "#root": { height: "100%" },
        }}
      />
      <TopBar open={open} setOpen={setOpen} setAppStatus={setAppStatus} />
      <SidebarNav
        open={open}
        setOpen={setOpen}
        navigation={[
          {
            navItems: [
              {
                label: "Dashboard",
                icon: <LucideLayoutDashboard />,
                linkProps: {
                  to: "/dashboard",
                  component: NavLink,
                },
              },
              {
                label: "Post Processing",
                icon: <Cog />,
                linkProps: {
                  to: "/post-processing",
                  component: NavLink,
                },
              },
              {
                label: "Tomography",
                icon: <Cog />,
                linkProps: {
                  to: "/tomography",
                  component: NavLink,
                },
              },
              {
                label: "I14",
                icon: <Cog />,
                linkProps: {
                  to: "/i14",
                  component: NavLink,
                },
              },
              {
                label: "ePSIC",
                icon: <Cog />,
                linkProps: {
                  to: "/epsic",
                  component: NavLink,
                },
              },
            ],
          },
        ]}
      />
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
