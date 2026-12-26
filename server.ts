import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

import { getStorage } from 'firebase-admin/storage';


// Initialize Firebase Admin lazily to avoid crashing on boot if missing
let db: any = null;

let storage = null;
function getStorageAdmin() {
  if (storage) return storage;
  if (!getDb()) return null; // Ensure initialized
  try {
    storage = getStorage();
    return storage;
  } catch (e) {
    return null;
  }
}

function getDb() {
  if (db) return db;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountJson) {
    console.warn("FIREBASE_SERVICE_ACCOUNT is not set. Admin SDK not initialized.");
    return null;
  }
  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    const app = initializeApp({
      credential: cert(serviceAccount)
    });
    db = getFirestore(app);
    return db;
  } catch (error) {
    console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT:", error);
    return null;
  }
}

const PAYSTACK_ALLOWED_CURRENCIES = new Set(['NGN', 'USD', 'GHS', 'ZAR', 'KES', 'GBP', 'EUR']);
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SAFE_REF_REGEX = /^[a-zA-Z0-9_-]{4,128}$/;

function isSafeCallbackUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProduction =
    process.env.NODE_ENV === "production" || process.env.RENDER === "true";
  
  app.use(express.json({
    limit: '1mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  }));
  app.use('/audio', express.static(path.join(process.cwd(), 'public/audio')));
  app.use(express.static(path.join(process.cwd(), 'public')));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Paystack Public Gateway Status (never exposes secret key)
  app.get("/api/paystack/config", (_req, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim() || "";
    const publicKey = process.env.PAYSTACK_PUBLIC_KEY?.trim() || "";
    const configured = Boolean(secretKey);
    const mode = !configured
      ? "unconfigured"
      : secretKey.startsWith("sk_live_")
        ? "live"
        : "test";

    res.json({
      configured,
      publicKeyConfigured: Boolean(publicKey),
      publicKey: publicKey || null,
      mode,
    });
  });

  // Paystack Transaction Initialization
  app.post("/api/paystack/initialize", async (req, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!secretKey) {
      return res.status(503).json({
        configured: false,
        error: "Paystack is not configured on the server yet. Add PAYSTACK_SECRET_KEY in Settings → Secrets.",
      });
    }

    const { orderId, email, amount, currency, reference, callbackUrl, metadata } = req.body || {};

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: "A valid customer email address is required." });
    }

    let authoritativeAmount = Number(amount);
    let authoritativeCurrency = typeof currency === "string" ? currency.toUpperCase() : "NGN";

    if (!Number.isFinite(authoritativeAmount) || authoritativeAmount <= 0 || authoritativeAmount > 100000000) {
      return res.status(400).json({ error: "Invalid payment amount." });
    }

    if (!PAYSTACK_ALLOWED_CURRENCIES.has(authoritativeCurrency)) {
      return res.status(400).json({ error: "Unsupported currency for Paystack checkout." });
    }

    const cleanReference =
      typeof reference === "string" && SAFE_REF_REGEX.test(reference)
        ? reference
        : `MB-${Date.now()}-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    // When Firebase Admin is configured, verify authoritative order total & currency from Firestore
    const firestore = getDb();
    if (firestore && typeof orderId === "string" && SAFE_REF_REGEX.test(orderId)) {
      try {
        const orderSnap = await firestore.collection("orders").doc(orderId).get();
        if (!orderSnap.exists) {
          return res.status(404).json({ error: "Order not found." });
        }
        const orderData = orderSnap.data();
        if (orderData.status === "PAID" || orderData.status === "COMPLETED") {
          return res.status(409).json({ error: "This order has already been paid." });
        }
        if (typeof orderData.totalAmount === "number" && orderData.totalAmount > 0) {
          authoritativeAmount = orderData.totalAmount;
        }
        if (typeof orderData.currency === "string" && PAYSTACK_ALLOWED_CURRENCIES.has(orderData.currency.toUpperCase())) {
          authoritativeCurrency = orderData.currency.toUpperCase();
        }
      } catch (dbErr) {
        console.error("Failed to verify order before Paystack init:", dbErr);
        return res.status(500).json({ error: "Unable to validate order details." });
      }
    }

    const amountInSubunit = Math.round(authoritativeAmount * 100);
    const safeCallback =
      isSafeCallbackUrl(callbackUrl) ||
      isSafeCallbackUrl(process.env.PAYSTACK_CALLBACK_URL);

    const paystackPayload: Record<string, any> = {
      email: email.trim(),
      amount: amountInSubunit,
      currency: authoritativeCurrency,
      reference: cleanReference,
      metadata: {
        orderId: typeof orderId === "string" ? orderId.slice(0, 128) : undefined,
        customerName:
          metadata && typeof metadata.customerName === "string"
            ? metadata.customerName.slice(0, 150)
            : undefined,
        itemCount:
          metadata && Number.isFinite(Number(metadata.itemCount))
            ? Number(metadata.itemCount)
            : undefined,
      },
    };
    if (safeCallback) {
      paystackPayload.callback_url = safeCallback;
    }

    try {
      const response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paystackPayload),
      });

      const data: any = await response.json();
      if (!response.ok || !data?.status || !data?.data?.authorization_url) {
        console.error("Paystack initialize failed:", data?.message || response.status);
        return res.status(502).json({
          configured: true,
          error: data?.message || "Paystack could not initialize the transaction.",
        });
      }

      return res.json({
        configured: true,
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
        reference: data.data.reference || cleanReference,
      });
    } catch (err) {
      console.error("Paystack initialize network error:", err);
      return res.status(502).json({
        configured: true,
        error: "Unable to reach Paystack gateway. Please try again.",
      });
    }
  });

  // Paystack Transaction Verification
  app.post("/api/paystack/verify", async (req, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!secretKey) {
      return res.status(503).json({
        verified: false,
        configured: false,
        error: "Paystack secret key is not configured on the server.",
      });
    }

    const { reference, orderId, expectedAmount, currency } = req.body || {};
    if (typeof reference !== "string" || !SAFE_REF_REGEX.test(reference)) {
      return res.status(400).json({ verified: false, error: "Invalid transaction reference." });
    }

    try {
      const response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${secretKey}`,
          },
        }
      );

      const data: any = await response.json();
      if (!response.ok || !data?.status || !data?.data) {
        return res.status(502).json({
          verified: false,
          error: data?.message || "Could not verify transaction with Paystack.",
        });
      }

      const tx = data.data;
      const paidAmountMajor = Number(tx.amount || 0) / 100;
      const txCurrency = String(tx.currency || "").toUpperCase();

      if (tx.status !== "success") {
        return res.json({
          verified: false,
          status: tx.status,
          reference: tx.reference || reference,
          gatewayResponse: tx.gateway_response || "",
          error: `Payment status is ${tx.status}.`,
        });
      }

      if (
        expectedAmount !== undefined &&
        Number.isFinite(Number(expectedAmount)) &&
        Math.round(Number(expectedAmount) * 100) !== Math.round(Number(tx.amount || 0))
      ) {
        return res.status(400).json({
          verified: false,
          error: "Verified amount does not match the order total.",
        });
      }

      if (
        typeof currency === "string" &&
        currency.trim() &&
        txCurrency &&
        txCurrency !== currency.trim().toUpperCase()
      ) {
        return res.status(400).json({
          verified: false,
          error: "Verified currency does not match the order currency.",
        });
      }

      // Atomically reconcile order when Firebase Admin SDK is configured
      const firestore = getDb();
      if (firestore) {
        const txRef = firestore.collection("transactions").doc(reference);
        const existingTx = await txRef.get();
        const targetOrderId =
          typeof orderId === "string" && SAFE_REF_REGEX.test(orderId)
            ? orderId
            : typeof tx.metadata?.orderId === "string" && SAFE_REF_REGEX.test(tx.metadata.orderId)
              ? tx.metadata.orderId
              : null;

        if (!existingTx.exists && targetOrderId) {
          const orderRef = firestore.collection("orders").doc(targetOrderId);
          const orderSnap = await orderRef.get();
          if (orderSnap.exists) {
            const batch = firestore.batch();
            batch.update(orderRef, {
              status: "PAID",
              paymentStatus: "PAID",
              paymentChannel: tx.channel || "paystack",
              paidAt: tx.paid_at || new Date().toISOString(),
              updatedAt: new Date(),
            });
            batch.set(txRef, {
              reference,
              orderId: targetOrderId,
              provider: "paystack",
              email: tx.customer?.email || "",
              amount: paidAmountMajor,
              currency: txCurrency,
              channel: tx.channel || "",
              paidAt: tx.paid_at || new Date().toISOString(),
              timestamp: new Date().toISOString(),
            });
            await batch.commit();
          }
        }
      }

      return res.json({
        verified: true,
        reference: tx.reference || reference,
        status: tx.status,
        amount: paidAmountMajor,
        currency: txCurrency,
        channel: tx.channel || "",
        paidAt: tx.paid_at || null,
        customerEmail: tx.customer?.email || "",
        gatewayResponse: tx.gateway_response || "Successful",
      });
    } catch (err) {
      console.error("Paystack verify error:", err);
      return res.status(502).json({
        verified: false,
        error: "Unable to reach Paystack verification service.",
      });
    }
  });

  // Paystack Webhook Endpoint (HMAC-SHA512 verified)
  app.post("/api/paystack/webhook", async (req: any, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!secretKey) {
      return res.status(500).json({ error: "Paystack secret not configured." });
    }

    const signature = req.headers["x-paystack-signature"];
    if (typeof signature !== "string" || !req.rawBody) {
      return res.status(401).json({ error: "Missing webhook signature." });
    }

    const expectedHash = crypto
      .createHmac("sha512", secretKey)
      .update(req.rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedHash, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(401).json({ error: "Invalid webhook signature." });
    }

    const event = req.body;
    if (event?.event !== "charge.success" || !event?.data?.reference) {
      return res.status(200).json({ received: true });
    }

    const tx = event.data;
    const reference = String(tx.reference);
    if (!SAFE_REF_REGEX.test(reference)) {
      return res.status(400).json({ error: "Invalid reference." });
    }

    const firestore = getDb();
    if (!firestore) {
      return res.status(200).json({ received: true, reconciled: false });
    }

    try {
      const txRef = firestore.collection("transactions").doc(reference);
      const txSnap = await txRef.get();
      if (txSnap.exists) {
        return res.status(200).json({ received: true, status: "duplicate" });
      }

      let orderDoc: any = null;
      const metaOrderId = tx.metadata?.orderId;
      if (typeof metaOrderId === "string" && SAFE_REF_REGEX.test(metaOrderId)) {
        const snap = await firestore.collection("orders").doc(metaOrderId).get();
        if (snap.exists) orderDoc = snap;
      }

      if (!orderDoc) {
        const matchQuery = await firestore
          .collection("orders")
          .where("paymentReference", "==", reference)
          .limit(1)
          .get();
        if (!matchQuery.empty) {
          orderDoc = matchQuery.docs[0];
        }
      }

      if (!orderDoc) {
        return res.status(200).json({ received: true, reconciled: false });
      }

      const orderData = orderDoc.data();
      const paidSubunit = Math.round(Number(tx.amount || 0));
      const orderSubunit = Math.round(Number(orderData.totalAmount || 0) * 100);
      if (paidSubunit !== orderSubunit || String(tx.currency || "").toUpperCase() !== String(orderData.currency || "").toUpperCase()) {
        return res.status(400).json({ error: "Amount or currency mismatch." });
      }

      const batch = firestore.batch();
      batch.update(orderDoc.ref, {
        status: "PAID",
        paymentStatus: "PAID",
        paymentChannel: tx.channel || "paystack",
        paidAt: tx.paid_at || new Date().toISOString(),
        updatedAt: new Date(),
      });
      batch.set(txRef, {
        reference,
        orderId: orderDoc.id,
        provider: "paystack",
        email: tx.customer?.email || "",
        amount: paidSubunit / 100,
        currency: String(tx.currency || "").toUpperCase(),
        channel: tx.channel || "",
        paidAt: tx.paid_at || new Date().toISOString(),
        timestamp: new Date().toISOString(),
      });
      await batch.commit();

      return res.status(200).json({ received: true, reconciled: true, orderId: orderDoc.id });
    } catch (err) {
      console.error("Paystack webhook processing error:", err);
      return res.status(500).json({ error: "Webhook processing failed." });
    }
  });

  // Selar Webhook Endpoint (via Zapier)
  app.post("/api/selar/webhook", async (req, res) => {
    const webhookSecret = process.env.SELAR_WEBHOOK_SECRET;
    
    // Webhook Verification
    if (!webhookSecret) {
      console.error("SELAR_WEBHOOK_SECRET is not configured.");
      return res.status(500).json({ error: "Server misconfiguration" });
    }

    const providedSecret = req.headers['x-webhook-secret'];
    if (providedSecret !== webhookSecret) {
      console.warn("Unauthorized webhook attempt.");
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { email, amount, currency, product_name, reference, status } = req.body;

    if (!email || !reference || status !== 'success') {
      return res.status(400).json({ error: "Invalid payload or non-success status" });
    }

    const firestore = getDb();
    if (!firestore) {
      return res.status(500).json({ error: "Database not configured" });
    }

    try {
      // Idempotency / Duplicate protection check
      const transactionRef = firestore.collection('transactions').doc(reference);
      const transactionDoc = await transactionRef.get();
      
      if (transactionDoc.exists) {
        console.log(`Duplicate webhook for reference ${reference}. Ignoring.`);
        return res.status(200).json({ received: true, status: "duplicate" });
      }

      // Order Reconciliation
      // Find pending orders for this email
      const ordersSnapshot = await firestore.collection('orders')
        .where('customerEmail', '==', email)
        .where('status', '==', 'PENDING')
        .get();

      if (ordersSnapshot.empty) {
        console.log(`No pending order found for email ${email}`);
        return res.status(404).json({ error: "Order not found" });
      }

      // If multiple, try to match by amount (allowing small floating point diffs)
      let matchedOrder = null;
      let matchedDoc = null;

      for (const doc of ordersSnapshot.docs) {
        const orderData = doc.data();
        // Strict equality or within a small delta
        // Strict equality for amount and currency
        if (Math.abs(orderData.totalAmount - Number(amount)) < 0.1 && orderData.currency === currency) {
          matchedOrder = orderData;
          matchedDoc = doc;
          break;
        }
      }

      // Fallback removed for security to prevent cross-order fulfillment.

      if (!matchedDoc) {
        console.log(`Could not definitively match order for email ${email}`);
        return res.status(400).json({ error: "Order mismatch" });
      }

      // Update Order and Create Transaction Log atomically
      const batch = firestore.batch();
      
      batch.update(matchedDoc.ref, {
        status: 'PAID',
        updatedAt: new Date().toISOString()
      });

      batch.set(transactionRef, {
        reference,
        orderId: matchedDoc.id,
        email,
        amount: Number(amount),
        currency,
        productName: product_name,
        timestamp: new Date().toISOString()
      });

      await batch.commit();
      console.log(`Successfully processed payment for order ${matchedDoc.id}`);
      
      res.status(200).json({ received: true, status: "success", orderId: matchedDoc.id });
    } catch (error) {
      console.error("Error processing webhook:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });


  // Secure Download Endpoint
  app.get("/api/download/:orderId/:productId", async (req, res) => {
    const { orderId, productId } = req.params;
    const { accessKey } = req.query;

    if (!accessKey) {
      return res.status(401).send("Missing access key.");
    }

    const firestore = getDb();
    const storage = getStorageAdmin();

    if (!firestore || !storage) {
      return res.status(500).send("Storage not configured.");
    }

    try {
      // 1. Verify Order
      const orderDoc = await firestore.collection('orders').doc(orderId).get();
      if (!orderDoc.exists) {
        return res.status(404).send("Order not found.");
      }

      const orderData = orderDoc.data();
      if (orderData.status !== 'PAID' && orderData.status !== 'COMPLETED') {
        return res.status(403).send("Order is not paid.");
      }

      if (orderData.accessKey !== accessKey) {
        return res.status(403).send("Invalid access key.");
      }

      // 2. Verify Product Entitlement
      const item = orderData.items.find((i: any) => i.product.id === productId);
      if (!item) {
        return res.status(403).send("Product not part of this order.");
      }

      // 3. Get Product Storage Path
      const productDoc = await firestore.collection('products').doc(productId).get();
      if (!productDoc.exists) {
        return res.status(404).send("Product no longer exists.");
      }
      
      const productData = productDoc.data();
      if (!productData.storagePath) {
        return res.status(404).send("No secure file associated with this product.");
      }

      // 4. Enforce Limits & Record Audit Log
      const downloadLogRef = firestore.collection('orders').doc(orderId).collection('downloads').doc(productId);
      const downloadLog = await downloadLogRef.get();
      const currentDownloads = downloadLog.exists ? downloadLog.data().count : 0;
      
      const MAX_DOWNLOADS = 5; // Configurable limit
      if (currentDownloads >= MAX_DOWNLOADS) {
        return res.status(429).send("Maximum download limit reached for this item.");
      }

      await downloadLogRef.set({
        count: currentDownloads + 1,
        lastDownloadedAt: new Date().toISOString()
      }, { merge: true });

      // 5. Generate Signed Temporary URL
      // (Optional: PDF watermarking could be intercepted here in the future before returning a URL)
      // Note: Admin SDK needs the default bucket configured, or we can parse it from storagePath if it contains gs://
      
      let bucketName = process.env.FIREBASE_STORAGE_BUCKET || 'first-project-326912.firebasestorage.app';
      let filePath = productData.storagePath;

      if (filePath.startsWith('gs://')) {
        const parts = filePath.replace('gs://', '').split('/');
        bucketName = parts.shift();
        filePath = parts.join('/');
      }

      const bucket = storage.bucket(bucketName);
      const file = bucket.file(filePath);

      const [exists] = await file.exists();
      if (!exists) {
        return res.status(404).send("File not found in storage.");
      }

      // URL valid for 1 hour
      const [url] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 60 * 60 * 1000,
      });

      // Redirect user to the secure temporary URL
      res.redirect(url);
    } catch (error) {
      console.error("Download generation error:", error);
      res.status(500).send("Internal server error generating download.");
    }
  });

  // Vite middleware for development; static bundle in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const cwdDist = path.join(process.cwd(), 'dist');
    const distPath = fs.existsSync(path.join(cwdDist, 'index.html'))
      ? cwdDist
      : __dirname;
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API endpoint not found.' });
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Server running on http://0.0.0.0:${PORT} (${isProduction ? "production" : "development"})`
    );
  });

  // Handle graceful shutdown signals sent by Render / container orchestrators
  const shutdown = (signal: string) => {
    console.log(`Received ${signal}. Closing HTTP server gracefully...`);
    server.close(() => {
      console.log("HTTP server closed cleanly.");
      process.exit(0);
    });
    setTimeout(() => {
      process.exit(0);
    }, 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
