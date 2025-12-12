import { Router } from "express";
import { admin, auth } from "../config/firebase.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Verifica un idToken enviado en el body (útil para login desde el cliente).
router.post("/login", async (req, res) => {
  const { idToken } = req.body || {};
  if (!idToken) {
    return res.status(400).json({ error: "Falta idToken" });
  }

  try {
    const decoded = await auth.verifyIdToken(idToken);
    return res.json({
      uid: decoded.uid,
      email: decoded.email || null,
      claims: decoded
    });
  } catch (err) {
    return res.status(401).json({ error: "Token inválido", details: err.message });
  }
});

// Devuelve el perfil del usuario autenticado.
router.get("/me", requireAuth, (req, res) => {
  const { uid, email, name } = req.user;
  res.json({ uid, email: email || null, name: name || null });
});

// Crea un custom token para un UID dado (útil para login desde backend).
router.post("/custom-token", async (req, res) => {
  const { uid, claims } = req.body || {};
  if (!uid) {
    return res.status(400).json({ error: "Falta uid" });
  }

  try {
    const token = await auth.createCustomToken(uid, claims || {});
    return res.json({ customToken: token });
  } catch (err) {
    return res.status(500).json({ error: "No se pudo crear el token", details: err.message });
  }
});

// Revoca todas las sesiones activas para un UID (logout forzado).
router.post("/revoke", requireAuth, async (req, res) => {
  try {
    await auth.revokeRefreshTokens(req.user.uid);
    const user = await auth.getUser(req.user.uid);
    return res.json({ revokedAt: new Date(user.tokensValidAfterTime).toISOString() });
  } catch (err) {
    return res.status(500).json({ error: "No se pudieron revocar tokens", details: err.message });
  }
});

// Endpoint opcional para asignar custom claims.
router.post("/claims", async (req, res) => {
  const { uid, claims } = req.body || {};
  if (!uid || !claims) {
    return res.status(400).json({ error: "Faltan uid o claims" });
  }

  try {
    await admin.auth().setCustomUserClaims(uid, claims);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "No se pudieron asignar claims", details: err.message });
  }
});

export default router;

