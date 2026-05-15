const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "submissions.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

const courses = [
  {
    id: "railway",
    title: "Railway Exam Preparation",
    duration: "Regular batches",
    level: "Government",
    tags: ["RRB", "NTPC", "Group D", "Practice Sets"],
    summary: "Complete preparation for Railway recruitment exams with math, reasoning, general awareness, and exam-wise mock tests."
  },
  {
    id: "ssc",
    title: "SSC Exam Preparation",
    duration: "Regular batches",
    level: "Government",
    tags: ["CGL", "CHSL", "MTS", "GD"],
    summary: "Structured coaching for SSC exams with concept classes, speed practice, previous year questions, and mock test analysis."
  },
  {
    id: "bank",
    title: "Bank Exam Preparation",
    duration: "Regular batches",
    level: "Government",
    tags: ["IBPS", "SBI", "RBI", "Quant"],
    summary: "Banking exam preparation focused on quantitative aptitude, reasoning, English, current affairs, and sectional timing."
  },
  {
    id: "psc",
    title: "PSC & State Exams",
    duration: "Regular batches",
    level: "Government",
    tags: ["WBPSC", "Clerkship", "Miscellaneous", "GK"],
    summary: "Preparation for PSC and state-level exams with Bengali and English support, general studies, arithmetic, and reasoning."
  },
  {
    id: "police",
    title: "Police Exam Preparation",
    duration: "Regular batches",
    level: "Government",
    tags: ["WBP", "KP", "SI", "Constable"],
    summary: "Focused preparation for police recruitment exams with written test guidance, current affairs, and practice support."
  },
  {
    id: "technical",
    title: "Technical Job Exam Preparation",
    duration: "Regular batches",
    level: "Technical",
    tags: ["Technical GK", "Trade", "Math", "Reasoning"],
    summary: "Guidance for technical job exams with subject-wise practice, fundamentals, and exam-oriented problem solving."
  },
  {
    id: "non-technical",
    title: "Non-Technical Job Exam Preparation",
    duration: "Regular batches",
    level: "Non-technical",
    tags: ["Clerk", "Office", "GK", "English"],
    summary: "Coaching for non-technical government job exams with syllabus coverage, daily practice, and exam strategy."
  },
  {
    id: "foundation",
    title: "Foundation Batch",
    duration: "Year-round",
    level: "Foundation",
    tags: ["Math", "Reasoning", "English", "Current Affairs"],
    summary: "A complete foundation course for beginners preparing for Railway, SSC, Bank, PSC, Police, and other government exams."
  }
];

const verificationRecords = {
  GURUKUL2026001: {
    name: "Sample Student",
    course: "Railway Exam Preparation",
    status: "Verified",
    issued: "2026-04-12"
  },
  GURUKULDS0125: {
    name: "Demo Learner",
    course: "SSC Exam Preparation",
    status: "Verified",
    issued: "2026-01-25"
  }
};

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ enquiries: [], admissions: [], visits: [] }, null, 2));
  }
}

function readStore() {
  ensureStore();
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeStore(store) {
  ensureStore();
  fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2));
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function clean(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function validateContact(payload) {
  const name = clean(payload.name);
  const phone = clean(payload.phone);
  const email = clean(payload.email);
  if (name.length < 2) return "Please enter a valid name.";
  if (!/^[0-9+\-\s]{8,16}$/.test(phone)) return "Please enter a valid phone number.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  return "";
}

function createSubmission(type, payload) {
  const baseError = validateContact(payload);
  if (baseError) return { error: baseError };

  const record = {
    id: crypto.randomUUID(),
    type,
    name: clean(payload.name),
    phone: clean(payload.phone),
    email: clean(payload.email),
    course: clean(payload.course),
    city: clean(payload.city),
    message: clean(payload.message),
    createdAt: new Date().toISOString()
  };

  const store = readStore();
  if (!Array.isArray(store[type])) store[type] = [];
  store[type].unshift(record);
  writeStore(store);

  return {
    reference: record.id.slice(0, 8).toUpperCase(),
    message: "Thanks. Your request has been received and the institute team can follow up from the saved submission."
  };
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, safePath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (!path.extname(filePath)) {
        serveStatic(req, res, "/index.html");
        return;
      }
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=3600"
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  try {
    if (req.method === "GET" && pathname === "/api/courses") {
      sendJson(res, 200, { courses });
      return;
    }

    if (req.method === "GET" && pathname === "/api/submissions") {
      const store = readStore();
      sendJson(res, 200, {
        enquiries: store.enquiries.length,
        admissions: store.admissions.length,
        visits: store.visits.length,
        latest: [...store.enquiries, ...store.admissions, ...store.visits]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 10)
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/verify") {
      const id = clean(url.searchParams.get("id")).toUpperCase();
      if (!id) {
        sendJson(res, 400, { error: "Enter a registration or batch number." });
        return;
      }
      const record = verificationRecords[id];
      if (!record) {
        sendJson(res, 404, { error: "No matching record was found in the demo verification database." });
        return;
      }
      sendJson(res, 200, { id, ...record });
      return;
    }

    if (req.method === "POST" && ["/api/enquiries", "/api/admissions", "/api/visits"].includes(pathname)) {
      const payload = await getBody(req);
      const type = pathname.split("/").pop();
      const result = createSubmission(type, payload);
      if (result.error) {
        sendJson(res, 422, result);
        return;
      }
      sendJson(res, 201, result);
      return;
    }

    if (req.method === "GET") {
      serveStatic(req, res, pathname);
      return;
    }

    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Something went wrong." });
  }
});

server.listen(PORT, () => {
  ensureStore();
  console.log(`Institute website running at http://localhost:${PORT}`);
});
