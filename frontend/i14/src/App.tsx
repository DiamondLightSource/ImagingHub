import { ApolloProvider } from "@apollo/client/react";

import { apolloClientUlims } from "./../../src/ApolloClient";
import { WorkflowForm } from "./components/workflows/WorkflowForm";
import { Container } from "@mui/material";

export const App: React.FC = () => {
  return (
    <Container sx={{ mt: 3 }}>
      <ApolloProvider client={apolloClientUlims}>
        <WorkflowForm />
      </ApolloProvider>
    </Container>
  );
};
