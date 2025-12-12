import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import apiRoutes from "./routes/index.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Rutas principales
app.use("/api", apiRoutes);

// Ruta raíz útil para salud rápida
app.get("/", (_req, res) => {
  res.json({ ok: true, service: "CaosApp Backend", status: "running" });
});

// Manejador de errores básico
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error("Error no controlado:", err);
  res.status(500).json({ error: "Error interno", details: err.message });
});

export default app;

