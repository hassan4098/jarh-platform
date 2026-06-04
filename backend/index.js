import express from "express";
import cors from "cors";
import knexLib from "knex";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "jarh-platform-secret-key-2026";

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const FRONTEND_DIST = join(__dirname, "..", "frontend", "dist");

app.use(express.static(FRONTEND_DIST));

const isProduction = process.env.NODE_ENV === "production" || !!process.env.DATABASE_URL;

const db = knexLib({
  client: isProduction ? "pg" : "better-sqlite3",
  connection: isProduction
    ? process.env.DATABASE_URL
    : { filename: join(__dirname, "database.sqlite") },
  useNullAsDefault: !isProduction,
  pool: isProduction ? { min: 0, max: 10 } : undefined,
});

await db.schema
  .createTable("users", (table) => {
    table.increments("id");
    table.string("username").unique().notNullable();
    table.string("email").unique().notNullable();
    table.string("password").notNullable();
    table.string("role").defaultTo("user");
    table.string("avatar").defaultTo("");
    table.timestamp("created_at").defaultTo(db.fn.now());
  })
  .createTable("books", (table) => {
    table.increments("id");
    table.string("title").notNullable().defaultTo("");
    table.string("author").notNullable().defaultTo("");
    table.integer("author_death_year");
    table.text("general_approach").defaultTo("");
    table.text("jarh_taadil_phrases").defaultTo("");
    table.text("sources_references").defaultTo("");
    table.text("additional_notes").defaultTo("");
    table.integer("user_id").references("id").inTable("users").onDelete("SET NULL");
    table.timestamp("created_at").defaultTo(db.fn.now());
    table.timestamp("updated_at").defaultTo(db.fn.now());
  })
  .createTable("custom_fields", (table) => {
    table.increments("id");
    table.integer("book_id").notNullable().references("id").inTable("books").onDelete("CASCADE");
    table.string("field_name").notNullable();
    table.string("field_type").notNullable().defaultTo("text");
    table.text("field_value").defaultTo("");
    table.integer("is_required").defaultTo(0);
  })
  .createTable("field_definitions", (table) => {
    table.increments("id");
    table.integer("book_id").notNullable().references("id").inTable("books").onDelete("CASCADE");
    table.string("field_name").notNullable();
    table.string("field_type").notNullable().defaultTo("text");
    table.integer("is_required").defaultTo(0);
  })
  .catch(() => {});

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
}

app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const existing = await db("users").where("email", email).orWhere("username", username).first();
    if (existing) return res.status(409).json({ error: "User already exists" });
    const hashed = bcrypt.hashSync(password, 10);
    const [user] = await db("users").insert({ username, email, password: hashed }).returning(["id", "username", "email", "role"]);
    const token = jwt.sign({ id: user.id, username, email }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
    const user = await db("users").where("email", email).first();
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/me", authenticateToken, async (req, res) => {
  const user = await db("users").select("id", "username", "email", "role", "avatar", "created_at").where("id", req.user.id).first();
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

app.get("/api/books", async (req, res) => {
  try {
    const { search } = req.query;
    let query = db("books").orderBy("created_at", "desc");
    if (search) {
      query = query.where(function () {
        this.where("title", "like", `%${search}%`).orWhere("author", "like", `%${search}%`);
      });
    }
    const books = await query;
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/books/:id", async (req, res) => {
  try {
    const book = await db("books").where("id", req.params.id).first();
    if (!book) return res.status(404).json({ error: "Book not found" });
    const customFields = await db("custom_fields").where("book_id", req.params.id);
    const fieldDefs = await db("field_definitions").where("book_id", req.params.id);
    res.json({ ...book, custom_fields: customFields, field_definitions: fieldDefs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/books", authenticateToken, async (req, res) => {
  try {
    const { title, author, author_death_year, general_approach, jarh_taadil_phrases, sources_references, additional_notes, custom_fields, field_definitions } = req.body;
    const [bookId] = await db("books").insert({
      title: title || "", author: author || "", author_death_year: author_death_year || null,
      general_approach: general_approach || "", jarh_taadil_phrases: jarh_taadil_phrases || "",
      sources_references: sources_references || "", additional_notes: additional_notes || "",
      user_id: req.user.id,
    });
    if (field_definitions?.length) {
      const defs = field_definitions.map((d) => ({ book_id: bookId, field_name: d.field_name, field_type: d.field_type || "text", is_required: d.is_required ? 1 : 0 }));
      await db("field_definitions").insert(defs);
    }
    if (custom_fields?.length) {
      const fields = custom_fields.map((f) => ({ book_id: bookId, field_name: f.field_name, field_type: f.field_type || "text", field_value: f.field_value || "", is_required: f.is_required ? 1 : 0 }));
      await db("custom_fields").insert(fields);
    }
    const book = await db("books").where("id", bookId).first();
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/books/:id", authenticateToken, async (req, res) => {
  try {
    const book = await db("books").where("id", req.params.id).first();
    if (!book) return res.status(404).json({ error: "Book not found" });
    const { title, author, author_death_year, general_approach, jarh_taadil_phrases, sources_references, additional_notes, custom_fields, field_definitions } = req.body;
    await db("books").where("id", req.params.id).update({
      title: title ?? book.title, author: author ?? book.author,
      author_death_year: author_death_year != null ? author_death_year : book.author_death_year,
      general_approach: general_approach ?? book.general_approach,
      jarh_taadil_phrases: jarh_taadil_phrases ?? book.jarh_taadil_phrases,
      sources_references: sources_references ?? book.sources_references,
      additional_notes: additional_notes ?? book.additional_notes,
      updated_at: db.fn.now(),
    });
    if (field_definitions) {
      await db("field_definitions").where("book_id", req.params.id).del();
      const defs = field_definitions.map((d) => ({ book_id: Number(req.params.id), field_name: d.field_name, field_type: d.field_type || "text", is_required: d.is_required ? 1 : 0 }));
      if (defs.length) await db("field_definitions").insert(defs);
    }
    if (custom_fields) {
      await db("custom_fields").where("book_id", req.params.id).del();
      const fields = custom_fields.map((f) => ({ book_id: Number(req.params.id), field_name: f.field_name, field_type: f.field_type || "text", field_value: f.field_value || "", is_required: f.is_required ? 1 : 0 }));
      if (fields.length) await db("custom_fields").insert(fields);
    }
    const updated = await db("books").where("id", req.params.id).first();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/books/:id", authenticateToken, async (req, res) => {
  try {
    const book = await db("books").where("id", req.params.id).first();
    if (!book) return res.status(404).json({ error: "Book not found" });
    await db("books").where("id", req.params.id).del();
    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/users/:id/books", authenticateToken, async (req, res) => {
  try {
    const books = await db("books").where("user_id", req.params.id).orderBy("created_at", "desc");
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("*", (req, res) => {
  res.sendFile(join(FRONTEND_DIST, "index.html"));
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} (${isProduction ? "PostgreSQL" : "SQLite"})`);
});
