import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { initTheme } from "./theme";
import App from "./App";

initTheme();
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
