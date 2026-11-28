import { registerFontMaps } from "@busy-app/busy-lib";
import * as fonts from "@busy-app/busy-lib/fonts";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

for (const map of Object.values(fonts)) registerFontMaps(map);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
