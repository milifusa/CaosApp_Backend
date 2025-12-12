import { Router } from "express";
import { admin, db, messaging } from "../config/firebase.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const collection = db.collection("userDevices");

// Registra un token de FCM asociado al usuario autenticado.
router.post("/token", requireAuth, async (req, res) => {
  const { fcmToken, metadata } = req.body || {};
  if (!fcmToken) {
    return res.status(400).json({ error: "Falta fcmToken" });
  }

  const docRef = collection.doc(req.user.uid);

  try {
    await db.runTransaction(async (trx) => {
      const snap = await trx.get(docRef);
      const existing = snap.exists ? snap.data().tokens || [] : [];
      const unique = Array.from(new Set([...existing, fcmToken]));
      trx.set(
        docRef,
        {
          tokens: unique,
          lastRegisteredAt: admin.firestore.FieldValue.serverTimestamp(),
          metadata: metadata || {}
        },
        { merge: true }
      );
    });

    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "No se pudo guardar el token", details: err.message });
  }
});

// Envía una notificación push a los tokens del usuario autenticado.
router.post("/send", requireAuth, async (req, res) => {
  const { title, body, data } = req.body || {};
  if (!title || !body) {
    return res.status(400).json({ error: "Faltan title o body" });
  }

  try {
    const snap = await collection.doc(req.user.uid).get();
    const tokens = snap.exists ? snap.data().tokens || [] : [];

    if (!tokens.length) {
      return res.status(404).json({ error: "No hay tokens registrados para este usuario" });
    }

    const response = await messaging.sendEachForMulticast({
      tokens,
      notification: { title, body },
      data: data || {}
    });

    return res.json({
      ok: true,
      successCount: response.successCount,
      failureCount: response.failureCount
    });
  } catch (err) {
    return res.status(500).json({ error: "No se pudo enviar la notificación", details: err.message });
  }
});

export default router;

