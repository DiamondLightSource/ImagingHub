import { Route, BrowserRouter, Routes, Navigate } from "react-router-dom";
import { default as TomographyApp } from "../tomography/src/App";
import { App as I14App } from "../i14/src/App";
import { App as EpsicApp } from "../ePSIC/src/App";
import { AppWrapper as UnifiedAppWrapper } from "../unified/src/AppWrapper";
import { App as UnifiedApp } from "../unified/src/App";
import { default as Dashboard } from "../dashboard/src/App";
import { default as Layout } from "./components/layout/Layout";
import { apolloClientUlims } from "./ApolloClient";
import { ApolloProvider } from "@apollo/client/react";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index={true} element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard/*" element={<Dashboard />} />
          <Route path="tomography/*" element={<TomographyApp />} />
          <Route path="i14/*" element={<I14App />} />
          <Route path="ePSIC/*" element={<EpsicApp />} />
          <Route
            path="post-processing/*"
            element={
              <ApolloProvider client={apolloClientUlims}>
                <UnifiedAppWrapper
                  // App wrapper is decoupled from app to make testing easier
                  // Use render prop to pass `InstrumentSession` data from wrapper to app
                  // https://react.dev/reference/react/cloneElement#passing-data-with-a-render-prop
                  renderItem={(session) => <UnifiedApp session={session} />}
                ></UnifiedAppWrapper>
              </ApolloProvider>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
