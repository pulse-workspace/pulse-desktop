import React from "react";
import ReactDOM from "react-dom/client";
import { I18nProvider } from "./i18n/context";
import { AppRoutes } from "./routes/AppRoutes";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <I18nProvider>
      <AppRoutes />
    </I18nProvider>
  </React.StrictMode>
);

