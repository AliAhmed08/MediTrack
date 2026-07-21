import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import { queryClient } from "./lib/queryClient.js";
import "./styles/global.css";

// Data fetching/caching is handled by React Query (see src/hooks/) instead
// of a hand-rolled Context - this is what gives the app
// stale-while-revalidate caching, optimistic updates, and real-time cache
// invalidation (see src/hooks/useRealtimeSync.js) with far less code than
// re-implementing all of that on top of useState/useContext.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
