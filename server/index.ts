import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { setupTelegramWebhook } from "./webhookSetup";

const app = express();

// Add security headers for Privy authentication
app.use((req, res, next) => {
  // Allow Privy authentication iframes and content
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', 
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://auth.privy.io https://*.privy.io https://api.privy.io https://verify.walletconnect.com https://verify.walletconnect.org https://registry.walletconnect.org https://telegram.org https://*.telegram.org https://www.solana.com https://*.solana.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://auth.privy.io https://*.privy.io; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: blob: https:; " +
    "connect-src 'self' https://auth.privy.io https://*.privy.io https://api.privy.io https://relay.walletconnect.com https://relay.walletconnect.org wss://relay.walletconnect.com wss://relay.walletconnect.org https://registry.walletconnect.org https://explorer-api.walletconnect.com https://pulse.walletconnect.org https://rpc.walletconnect.org https://eth.llamarpc.com https://api.web3modal.org https://api.web3modal.com https://rpc.walletconnect.com https://mainnet.infura.io https://cloudflare-eth.com https://api.mainnet-beta.solana.com https://*.solana.com; " +
    "frame-src 'self' https://auth.privy.io https://*.privy.io https://api.privy.io https://verify.walletconnect.com https://verify.walletconnect.org https://telegram.org https://*.telegram.org; " +
    "frame-ancestors 'self' https://web.telegram.org https://telegram.org https://*.telegram.org https://auth.privy.io https://*.privy.io; " +
    "worker-src 'self' blob:; " +
    "object-src 'none'; " +
    "base-uri 'self';"
  );
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${port}`);
    
    // Initialize default activities
    const { storage } = await import("./storage");
    try {
      await storage.initializeDefaultActivities();
    } catch (error) {
      console.error('Failed to initialize default activities:', error);
    }
    
    // Set up Telegram webhook after server starts
    if (process.env.TELEGRAM_BOT_TOKEN) {
      setTimeout(async () => {
        try {
          await setupTelegramWebhook();
        } catch (error) {
          console.error('Failed to set up webhook:', error);
        }
      }, 2000);
    }
  });
})();
