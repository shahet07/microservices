const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "mongodb://product-db:27017/products";

async function connectWithRetry(retries = 30, delayMs = 2000) {
  for (let i = 1; i <= retries; i += 1) {
    try {
      await mongoose.connect(MONGO_URI);
      return;
    } catch (err) {
      if (i === retries) throw err;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "General" },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "product-service" });
});

app.get("/products", async (req, res) => {
  const q = String(req.query.q || "").trim();
  const filter = q ? { name: { $regex: q, $options: "i" } } : {};
  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
  res.json(products);
});

app.get("/products/:id", async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  return res.json(product);
});

app.post("/products", async (req, res) => {
  const { name, description, category, price, stock } = req.body || {};
  if (!name || Number.isNaN(Number(price))) {
    return res.status(400).json({ error: "name and numeric price are required" });
  }

  const product = await Product.create({
    name: String(name).trim(),
    description: String(description || "").trim(),
    category: String(category || "General").trim(),
    price: Number(price),
    stock: Number.isNaN(Number(stock)) ? 0 : Number(stock),
  });

  return res.status(201).json({ message: "Product added", product });
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ error: err.message || "Internal server error" });
});

(async () => {
  await connectWithRetry();
  app.listen(5002, () => {
    console.log("Product service running on port 5002");
  });
})();
