import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes.js";
import { sql } from "./config/db.js";



dotenv.config();
  
const app = express();

const PORT=process.env.PORT || 3000;
// Middlewares
app.use(express.json()); // Middleware to parse JSON bodies
app.use(cors()); // cors is a middleware that allow cross-origin requests
app.use(helmet());//helmet is a security middleware that helps secure express app by setting varoius HTTP headers
app.use(morgan("dev"));//morgan is a logging middleware that logs HTTP requests in

//apply rate-limit to all routes
// Apply rate-limit & bot protection middleware globally
app.use(async (req, res, next) => {
  try {
    // Each request consumes 1 token
    const decision = await aj.protect(req, { requested: 1 });

    // Denied requests handling
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({
          success: false,
          error: "Too many requests. Please try again later."
        });
      } else if (decision.reason.isBot()) {
        return res.status(403).json({
          success: false,
          error: "Bot access denied."
        });
      } else {
        return res.status(403).json({
          success: false,
          error: "Forbidden access."
        });
      }
    }

    // Spoofed bot detection (✅ fixed variable name)
    if (
      decision.results.some(
        (result) => result.reason.isBot() && result.reason.isSpoofed()
      )
    ) {
      return res.status(403).json({
        success: false,
        error: "Spoofed bot detected"
      });
    }

    // If everything is fine → forward request
    next();

  } catch (err) {
    console.log("Arcjet error", err);
    next(err);
  }
});

//Router
app.use("/api/products",productRoutes);
// Initialize DB
async function initDB() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        image VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    console.log("✅ Database connected successfully");
  } catch (error) {
    console.error("❌ Error in initDB:", error);
  }
}

// Start server after DB init
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
});
