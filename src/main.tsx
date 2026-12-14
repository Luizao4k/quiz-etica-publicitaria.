
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { registrarTipoPonteiro } from "./presentation/utils/registrarTipoPonteiro.ts";

registrarTipoPonteiro();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
