import { auth } from "../config/firebase.js";

export const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer (.+)$/);

  if (!match) {
    return res.status(401).json({ error: "Falta token Bearer" });
  }

  try {
    const decoded = await auth.verifyIdToken(match[1]);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Token inválido", details: err.message });
  }
};

