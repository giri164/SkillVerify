import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import mongoose from "mongoose";
import crypto from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));
const uploadsDir = path.resolve("uploads");
fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir));

const userSchema = new mongoose.Schema({
  uid: { type: String, unique: true, index: true },
  email: String,
  name: String,
  role: { type: String, enum: ["freelancer", "client", "admin"], default: "freelancer" },
  status: { type: String, default: "Active" }
}, { timestamps: true });
const assessmentConfigSchema = new mongoose.Schema({
  skill: { type: String, unique: true, index: true }, duration: Number,
  status: { type: String, default: "Published" },
  mcq: mongoose.Schema.Types.Mixed, theory: mongoose.Schema.Types.Mixed,
  coding: mongoose.Schema.Types.Mixed, practical: mongoose.Schema.Types.Mixed
}, { timestamps: true });
const skillCatalogSchema = new mongoose.Schema({
  name: { type: String, unique: true }, category: String, short: String,
  duration: String, sections: Number, status: { type: String, default: "Active" }
}, { timestamps: true });
const clientSettingsSchema = new mongoose.Schema({
  uid: { type: String, unique: true, index: true }, name: String, company: String,
  email: String, visibility: { type: String, default: "Private" }, updates: { type: Boolean, default: true }
}, { timestamps: true });
const profileSchema = new mongoose.Schema({
  uid: { type: String, unique: true, index: true },
  headline: String, education: String, experience: String,
  technicalSkills: String, certifications: String, github: String, portfolio: String
}, { timestamps: true });
const projectSchema = new mongoose.Schema({
  uid: { type: String, index: true }, name: String, description: String,
  tags: [String], github: String, demo: String
}, { timestamps: true });
const skillSchema = new mongoose.Schema({
  uid: { type: String, index: true }, name: String, score: Number,
  level: String, verified: Boolean, date: String
}, { timestamps: true });
const assessmentSchema = new mongoose.Schema({
  uid: { type: String, index: true }, skill: String, score: Number,
  level: String, verified: Boolean, answers: mongoose.Schema.Types.Mixed,
  breakdown: mongoose.Schema.Types.Mixed,
  aiAnalysis: mongoose.Schema.Types.Mixed, certificateId: String
}, { timestamps: true });
const questionSchema = new mongoose.Schema({
  title: String, skill: String, type: String, difficulty: String,
  status: { type: String, default: "Active" }, prompt: String,
  options: [String], answer: String, testCases: mongoose.Schema.Types.Mixed
}, { timestamps: true });
const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, unique: true }, uid: String, skill: String,
  score: Number, level: String, hash: String, issuedAt: Date
}, { timestamps: true });
const User = mongoose.model("User", userSchema);
const Profile = mongoose.model("Profile", profileSchema);
const Project = mongoose.model("Project", projectSchema);
const Skill = mongoose.model("Skill", skillSchema);
const Assessment = mongoose.model("Assessment", assessmentSchema);
const AssessmentConfig = mongoose.model("AssessmentConfig", assessmentConfigSchema);
const SkillCatalog = mongoose.model("SkillCatalog", skillCatalogSchema);
const ClientSettings = mongoose.model("ClientSettings", clientSettingsSchema);
const Question = mongoose.model("Question", questionSchema);
const Certificate = mongoose.model("Certificate", certificateSchema);
const uploadStorage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadsDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage: uploadStorage, limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, /\.(zip|pdf|png)$/i.test(file.originalname))
});
const zipUpload = multer({
  storage: uploadStorage, limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, /\.zip$/i.test(file.originalname))
});

async function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ error: "Authentication required." });
    const decoded = await verifyFirebaseToken(token);
    let user = await User.findOne({ uid: decoded.uid });
    if (!user) {
      const requestedRole = req.body?.role;
      const role = decoded.role === "admin" || (decoded.emailVerified && decoded.email === process.env.ADMIN_EMAIL)
        ? "admin"
        : requestedRole === "client" ? "client" : "freelancer";
      // Atomic upsert: two first-time requests can arrive together.
      user = await User.findOneAndUpdate(
        { uid: decoded.uid },
        { $setOnInsert: { uid: decoded.uid, email: decoded.email, name: decoded.name, role } },
        { upsert: true, new: true }
      );
    }
    async function runConfiguredTests(code, tests) {
      const marker = crypto.randomUUID();
      const harness = tests.map(t => `try:\n    print("${marker}", ${t[0]})\nexcept Exception:\n    print("${marker}", "error")`).join("\n");
      try {
        const result = await runOnJudge0({ source_code: `${code}\n\n${harness}` });
        const lines = String(result.stdout || "").split("\n").filter(l => l.startsWith(marker)).map(l => l.slice(marker.length + 1).trim());
        return tests.map((t, i) => lines[i] === t[1]);
      } catch (error) {
        console.error(error.message);
        return null;
      }
    }
    function rubricScore(answer, rubric) {
      const text = String(answer || "").trim().toLowerCase();
      const words = text.split(/\s+/).filter(Boolean);
      if (!words.length) return 0;
      const criteria = rubric?.criteria || [];
      const coverage = criteria.length ? criteria.reduce((sum, criterion) => {
        const hits = (criterion.keywords || []).filter(k => text.includes(String(k).toLowerCase())).length;
        return sum + (criterion.keywords?.length ? hits / criterion.keywords.length : 0);
      }, 0) / criteria.length : 0;
      const expected = rubric?.expectedWords || 80;
      const lengthScore = words.length >= expected ? 1 : words.length >= expected * .5 ? .7 : words.length >= 20 ? .4 : .2;
      const structure = (text.match(/[.!?](?:\s|$)/g) || []).length >= 2 ? 1 : .5;
      return Math.round((coverage * 70 + lengthScore * 20 + structure * 10));
    }
    function publicConfig(config) {
      const clean = { skill: config.skill, duration: config.duration, status: config.status,
        mcq: config.mcq.map(q => ({ prompt:q.prompt, options:q.options })),
        theory: { prompt:config.theory.prompt, rubric:{criteria:config.theory.rubric.criteria.map(c=>({label:c.label,points:c.points}))} },
        coding: { prompt:config.coding.prompt, starter:config.coding.starter, visibleTests:config.coding.visibleTests },
        practical: { prompt:config.practical.prompt, rubric:{criteria:config.practical.rubric.criteria.map(c=>({label:c.label,points:c.points}))} }
      };
      return clean;
    }
    if (user.status === "Suspended") return res.status(403).json({ error: "Account suspended." });
    if (decoded.role === "admin" && user.role !== "admin") {
      user.role = "admin";
      await user.save();
    }
    req.user = { uid: decoded.uid, email: decoded.email, role: user.role, name: decoded.name };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired Firebase token." });
  }
}
let certCache = { certs: null, expiresAt: 0 };
async function googleCerts() {
  if (certCache.certs && Date.now() < certCache.expiresAt) return certCache.certs;
  const response = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");
  if (!response.ok) throw new Error("Certificate service unavailable.");
  const maxAge = Number(response.headers?.get("cache-control")?.match(/max-age=(\d+)/)?.[1]) || 3600;
  certCache = { certs: await response.json(), expiresAt: Date.now() + maxAge * 1000 };
  return certCache.certs;
}
async function verifyFirebaseToken(token) {
  const [headerEncoded, payloadEncoded, signatureEncoded] = token.split(".");
  if (!headerEncoded || !payloadEncoded || !signatureEncoded) throw new Error("Malformed token.");
  const header = JSON.parse(Buffer.from(headerEncoded, "base64url").toString());
  const payload = JSON.parse(Buffer.from(payloadEncoded, "base64url").toString());
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported token.");
  const certs = await googleCerts();
  const certificate = certs[header.kid];
  if (!certificate) throw new Error("Unknown signing key.");
  const verified = crypto.verify(
    "RSA-SHA256",
    Buffer.from(`${headerEncoded}.${payloadEncoded}`),
    certificate,
    Buffer.from(signatureEncoded, "base64url")
  );
  if (!verified) throw new Error("Invalid signature.");
  const projectId = process.env.FIREBASE_PROJECT_ID || "skillverfiy";
  if (payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error("Invalid issuer/audience.");
  if (!payload.sub || payload.exp * 1000 <= Date.now()) throw new Error("Expired token.");
  return {
    uid: payload.sub,
    email: payload.email,
    emailVerified: payload.email_verified === true,
    name: payload.name || payload.email?.split("@")[0],
    role: payload.role
  };
}
function allow(...roles) {
  return (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ error: "Forbidden." });
}
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const pick = (body, keys) => Object.fromEntries(keys.filter(k => body?.[k] !== undefined).map(k => [k, body[k]]));
const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const httpError = (status, message) => Object.assign(new Error(message), { status, expose: true });
const PROFILE_FIELDS = ["headline", "education", "experience", "technicalSkills", "certifications", "github", "portfolio"];
const SKILLS = ["Python", "Java", "React.js", "Node.js", "SQL", "UI/UX Design"];
const CATALOG = [
  ["Python","Programming","Py","75 min",3],["Java","Programming","Ja","75 min",3],
  ["React.js","Web","Re","70 min",3],["Node.js","Web","No","70 min",3],
  ["SQL","Data","SQ","60 min",3],["UI/UX Design","Design","UI","90 min",2]
];
const CONFIGS = {
  "Python": { duration:75, theory:"Explain the difference between a process and a thread.", coding:"Write a Python function two_sum(nums, target) that returns the indices of two numbers adding to target.", practical:"Build a filterable product list with loading, empty and error states.", mcq:[["What does a list comprehension return?","A generator","A new list","A tuple","The original list"],["Which keyword defines a function?","func","function","def","lambda"],["Which structure stores key-value pairs?","List","Tuple","Dictionary","Set"],["What is len([2,4,6])?","2","3","4","6"]], keys:[1,2,2,1], tests:[["two_sum([2,7,11,15],9)","[0, 1]"],["two_sum([3,2,4],6)","[1, 2]"]], hidden:[["two_sum([1,5,8,10],15)","[1, 3]"],["two_sum([-3,4,7,10],7)","[0, 2]"]] },
  "Java": { duration:75, theory:"Explain JVM, JRE and JDK and how Java achieves platform independence.", coding:"Write a Python function java_concepts(value) that returns the number of Java keywords in a comma-separated string.", practical:"Build a Java service design with validation, error handling and logging.", mcq:[["What does JVM do?","Compiles Java","Runs bytecode","Creates HTML","Stores databases"],["Which keyword creates inheritance?","implements","extends","inherits","super"],["Which collection has unique elements?","List","Set","Map","Queue"],["Java is primarily?","Compiled to bytecode","Interpreted HTML","A database","A stylesheet"]], keys:[1,1,1,0], tests:[["java_concepts('class,public,static')","3"],["java_concepts('hello,world')","0"]], hidden:[["java_concepts('if,else,for,while')","4"],["java_concepts('public,class,private,extends')","4"]] },
  "React.js": { duration:70, theory:"Explain reconciliation, virtual DOM and when to use useEffect.", coding:"Write a Python function react_state(events) that counts state updates and effects in a comma-separated React code token list.", practical:"Build a React product list with search, category filters and clear loading/error/empty states.", mcq:[["What is JSX?","A database","JavaScript XML syntax","CSS","A server"],["Which hook stores state?","useEffect","useState","useMemo","useRef"],["What is reconciliation?","Diffing render trees","Database join","HTTP retry","CSS reset"],["Keys help React identify?","List items","CSS classes","URLs","Cookies"]], keys:[1,1,0,0], tests:[["react_state('state,effect,state')","2"],["react_state('effect')","0"]], hidden:[["react_state('state,state,state,effect')","3"],["react_state('')","0"]] },
  "Node.js": { duration:70, theory:"Explain the Node.js event loop and non-blocking I/O.", coding:"Write a Python function node_pipeline(events) that counts asynchronous events in a comma-separated token list.", practical:"Build a Node.js API with validation, authentication, error handling and rate limits.", mcq:[["Node.js is built on?","V8","JVM","Dart","Ruby"],["Which module reads files?","fs","http","url","path"],["Which function starts an event loop task?","setImmediate","setTimeout","both","neither"],["Node.js is primarily?","Synchronous only","Event-driven","A database","A browser"]], keys:[0,0,2,1], tests:[["node_pipeline('async,io,async')","2"],["node_pipeline('sync')","0"]], hidden:[["node_pipeline('async,async,io,io')","4"],["node_pipeline('')","0"]] },
  "SQL": { duration:60, theory:"Explain normalization, indexes and transaction isolation.", coding:"Write a Python function sql_query(tokens) that counts SELECT, JOIN and WHERE tokens in a comma-separated SQL token list.", practical:"Design a SQL reporting query with joins, grouping, filtering and safe parameterization.", mcq:[["Which command retrieves rows?","INSERT","SELECT","UPDATE","DELETE"],["Which join keeps unmatched left rows?","INNER","LEFT","CROSS","SELF"],["Which constraint enforces uniqueness?","PRIMARY KEY","CHECK","NOT NULL","DEFAULT"],["An index primarily improves?","Write speed","Read lookup","Disk size","Network"]], keys:[1,1,0,1], tests:[["sql_query('SELECT,JOIN,WHERE')","3"],["sql_query('INSERT,UPDATE')","0"]], hidden:[["sql_query('SELECT,SELECT,JOIN,WHERE')","4"],["sql_query('')","0"]] },
  "UI/UX Design": { duration:90, theory:"Explain usability testing, accessibility and information architecture.", coding:"Write a Python function ux_tokens(tokens) that counts usability, accessibility and hierarchy tokens in a comma-separated design token list.", practical:"Create a responsive accessible product flow with user research, wireframes and usability findings.", mcq:[["What does usability testing measure?","Server speed","User task performance","Database size","Code coverage"],["WCAG primarily addresses?","Accessibility","Database","Security","Deployment"],["A wireframe focuses on?","Structure","Final colors","Production data","Server config"],["Information architecture organizes?","Content","CPU","Packets","SQL indexes"]], keys:[1,0,0,0], tests:[["ux_tokens('usability,accessibility,hierarchy')","3"],["ux_tokens('color')","0"]], hidden:[["ux_tokens('usability,usability,accessibility,hierarchy')","4"],["ux_tokens('')","0"]] }
};
async function seedDatabase() {
  for (const [name,category,short,duration,sections] of CATALOG) {
    await SkillCatalog.updateOne({ name }, { $setOnInsert:{name,category,short,duration,sections,status:"Active"} }, { upsert:true });
  }
  for (const skill of SKILLS) {
    const c = CONFIGS[skill];
    const mcq = c.mcq.map((q,i)=>({ prompt:q[0], options:q.slice(1), answer:String(c.keys[i]) }));
    const theoryKeywords = {
      "Python":["process","thread","memory","cpu","context"],"Java":["jvm","jre","jdk","bytecode","platform","independence"],
      "React.js":["reconciliation","virtual dom","useeffect","render","state"],"Node.js":["event loop","non-blocking","i/o","callback","async"],
      "SQL":["normalization","index","transaction","isolation","constraint"],"UI/UX Design":["usability","accessibility","information architecture","testing","wcag"]
    }[skill];
    const practicalKeywords = {
      "Python":["search","filter","loading","empty","error"],"Java":["service","validation","error","logging","design"],
      "React.js":["react","search","filter","loading","error","empty"],"Node.js":["api","authentication","validation","error","rate limit"],
      "SQL":["query","join","group","filter","parameter"],"UI/UX Design":["responsive","accessible","research","wireframe","usability"]
    }[skill];
    const theoryCriteria = [
      {label:"Core concepts",points:40,keywords:theoryKeywords},
      {label:"Comparison and examples",points:35,keywords:["difference","example","because","however","independent"]},
      {label:"Clarity and structure",points:25,keywords:["because","therefore","however","for example"]}
    ];
    const practicalCriteria = [
      {label:"Requirements",points:40,keywords:practicalKeywords},
      {label:"Structure and readability",points:25,keywords:["component","function","structure","readable"]},
      {label:"Edge cases",points:20,keywords:["empty","invalid","error","fallback"]},
      {label:"Accessibility and responsive",points:15,keywords:["accessibility","responsive","label","keyboard"]}
    ];
    const config = {
      skill, duration:c.duration, status:"Published",
      mcq, theory:{prompt:c.theory,rubric:{expectedWords:80,criteria:theoryCriteria}},
      coding:{prompt:c.coding,starter:{
        "Python":"def two_sum(nums, target):\n    return []","Java":"def java_concepts(value):\n    return 0","React.js":"def react_state(events):\n    return 0","Node.js":"def node_pipeline(events):\n    return 0","SQL":"def sql_query(tokens):\n    return 0","UI/UX Design":"def ux_tokens(tokens):\n    return 0"
      }[skill],visibleTests:c.tests.map(t=>({call:t[0],expected:t[1]})),hiddenTests:c.hidden.map(t=>({call:t[0],expected:t[1]}))},
      practical:{prompt:c.practical,rubric:{expectedWords:100,criteria:practicalCriteria}}
    };
    await AssessmentConfig.updateOne({ skill }, { $setOnInsert:config }, { upsert:true });
    for (let i=0;i<mcq.length;i++) {
      await Question.updateOne({ skill, title:mcq[i].prompt }, { $setOnInsert:{skill,title:mcq[i].prompt,type:"Multiple choice",difficulty:"Medium",status:"Active",prompt:mcq[i].prompt,options:mcq[i].options,answer:mcq[i].answer} }, { upsert:true });
    }
  }
}
const CERT_SECRET = process.env.CERTIFICATE_SECRET
  || (process.env.NODE_ENV === "production" ? null : "development-secret");
if (!CERT_SECRET) throw new Error("CERTIFICATE_SECRET must be set in production.");

async function runOnJudge0({ source_code, language_id = 71, stdin = "" }) {
  const response = await fetch(`${process.env.JUDGE0_URL || "https://ce.judge0.com"}/submissions?base64_encoded=false&wait=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(process.env.JUDGE0_API_KEY ? { "X-RapidAPI-Key": process.env.JUDGE0_API_KEY } : {}) },
    body: JSON.stringify({ source_code, language_id, stdin }),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("Code runner unavailable.");
  return response.json();
}
async function analyse(skill, score) {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    const prompt = `Analyze this skill assessment score ${score}/100 for ${skill}. Return only JSON with strengths, weaknesses, proficiencyLevel, and recommendations.`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.5-flash"}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text = (data.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    try { return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "")); } catch { return { summary: text }; }
  } catch (error) {
    console.error("Gemini analysis failed:", error.message);
    return null; // analysis is optional; never lose the submission over it
  }
}

app.get("/api/health", (_, res) => res.json({ ok: true }));
app.post("/api/auth/me", auth, (req, res) => res.json({ uid: req.user.uid, email: req.user.email, name: req.user.name, role: req.user.role }));
app.get("/api/profile", auth, asyncRoute(async (req, res) => res.json(await Profile.findOne({ uid: req.user.uid }) || {})));
app.put("/api/profile", auth, asyncRoute(async (req, res) => {
  const profile = await Profile.findOneAndUpdate({ uid: req.user.uid }, { ...pick(req.body, PROFILE_FIELDS), uid: req.user.uid }, { upsert: true, new: true, runValidators: true });
  res.json(profile);
}));
app.get("/api/portfolio", auth, asyncRoute(async (req, res) => res.json(await Project.find({ uid: req.user.uid }).sort({ createdAt: -1 }))));
app.post("/api/portfolio", auth, asyncRoute(async (req, res) => {
  const data = pick(req.body, ["name", "description", "tags", "github", "demo"]);
  if (!String(data.name || "").trim()) throw httpError(400, "Project name is required.");
  for (const key of ["github", "demo"]) if (data[key] && !/^https?:\/\//i.test(data[key])) throw httpError(400, "Links must start with http:// or https://");
  res.status(201).json(await Project.create({ ...data, uid: req.user.uid }));
}));
app.delete("/api/portfolio/:id", auth, asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, "Invalid project id.");
  await Project.deleteOne({ _id: req.params.id, uid: req.user.uid });
  res.status(204).end();
}));
app.post("/api/uploads/work-sample", auth, upload.single("file"), asyncRoute(async (req, res) => {
  if (!req.file) throw httpError(400, "A ZIP, PDF or PNG file is required.");
  res.status(201).json({ url:`/uploads/${req.file.filename}`, name:req.file.originalname });
}));
app.post("/api/uploads/assessment", auth, zipUpload.single("zip"), asyncRoute(async (req, res) => {
  if (!req.file) throw httpError(400, "A ZIP file is required.");
  res.status(201).json({ url:`/uploads/${req.file.filename}`, name:req.file.originalname });
}));
// Skills are read-only for users: only a graded assessment may change them.
app.get("/api/skills", auth, asyncRoute(async (req, res) => res.json(await Skill.find({ uid: req.user.uid }).sort({ createdAt: -1 }))));
app.get("/api/assessments", auth, asyncRoute(async (_, res) => res.json(await Question.find({ status: "Active" }).select("-answer -testCases").sort({ createdAt: -1 }))));
app.get("/api/assessments/:skill", auth, asyncRoute(async (req, res) => {
  const config = await AssessmentConfig.findOne({ skill: decodeURIComponent(req.params.skill), status:"Published" });
  if (!config) throw httpError(404, "Assessment not found.");
  res.json(publicConfig(config));
}));
app.get("/api/history", auth, asyncRoute(async (req, res) => res.json(await Assessment.find({ uid: req.user.uid }).sort({ createdAt: -1 }))));
app.post("/api/assessments/:skill/submit", auth, asyncRoute(async (req, res) => {
  const skill = decodeURIComponent(req.params.skill);
  if (!SKILLS.includes(skill)) throw httpError(400, "Unknown skill.");
  const config = await AssessmentConfig.findOne({ skill, status:"Published" });
  if (!config) throw httpError(404, "Assessment not found.");
  const latest = await Assessment.findOne({ uid:req.user.uid, skill }).sort({ createdAt:-1 });
  if (latest && Date.now() - new Date(latest.createdAt).getTime() < 14 * 24 * 60 * 60 * 1000) {
    const retakeAt = new Date(new Date(latest.createdAt).getTime() + 14 * 24 * 60 * 60 * 1000);
    throw httpError(403, `Retake available on ${retakeAt.toISOString().slice(0,10)}.`);
  }
  const answers = req.body.answers || {};
  const theory = String(answers.theory || "").trim();
  const approach = String(answers.approach || "").trim();
  const code = String(answers.code || "").slice(0, 20000);

  // The score is computed here. A score sent by the browser is ignored.
  const mcq = config.mcq.length ? Math.round(config.mcq.filter((q,i)=>Number(answers.mcq?.[i])===Number(q.answer)).length / config.mcq.length * 100) : 0;
  const theoryScore = rubricScore(theory, config.theory.rubric);
  const allTests = [...config.coding.visibleTests, ...config.coding.hiddenTests];
  const tests = code.trim() ? await runConfiguredTests(code, allTests.map(t=>[t.call,t.expected])) : allTests.map(()=>false);
  const coding = tests ? Math.round(tests.filter(Boolean).length / allTests.length * 100) : 0;
  const practicalBase = rubricScore(approach, config.practical.rubric);
  const links = [answers.github, answers.demo].filter(v=>/^https?:\/\//i.test(String(v||""))).length;
  const practical = approach ? Math.round(practicalBase * .8 + links * 10) : 0;
  const score = Math.round((mcq + theoryScore) / 2 * 0.3 + coding * 0.4 + practical * 0.3);
  const level = score >= 85 ? "Expert" : score >= 70 ? "Advanced" : score >= 50 ? "Intermediate" : "Beginner";
  const verified = tests !== null && score >= 70;
  const breakdown = { mcqTheory: Math.round((mcq + theoryScore) / 2), coding, practical, codingChecked: tests !== null };
  const aiAnalysis = await analyse(skill, score);

  let certificateId;
  if (verified) {
    certificateId = `SV-${new Date().getFullYear()}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
    const hash = crypto.createHmac("sha256", CERT_SECRET).update(`${certificateId}:${req.user.uid}:${skill}:${score}`).digest("hex");
    await Certificate.create({ certificateId, uid: req.user.uid, skill, score, level, hash, issuedAt: new Date() });
  }
  const assessment = await Assessment.create({ uid: req.user.uid, skill, score, level, verified, answers, breakdown, aiAnalysis, certificateId });
  await Skill.findOneAndUpdate({ uid: req.user.uid, name: skill }, { uid: req.user.uid, name: skill, score, level, verified, date: new Date().toISOString().slice(0, 10) }, { upsert: true });
  res.status(201).json(assessment);
}));
app.post("/api/code/test", auth, asyncRoute(async (req, res) => {
  const skill = String(req.body.skill || "Python");
  const config = await AssessmentConfig.findOne({ skill, status:"Published" });
  if (!config) throw httpError(404, "Assessment not found.");
  const tests = config.coding.visibleTests.map(t=>[t.call,t.expected]);
  const results = await runConfiguredTests(String(req.body.source_code || "").slice(0, 20000), tests);
  if (!results) return res.status(502).json({ error: "Code runner unavailable." });
  res.json({ results });
}));
app.post("/api/code/run", auth, asyncRoute(async (req, res) => {
  try {
    res.json(await runOnJudge0(req.body));
  } catch {
    res.status(502).json({ error: "Code runner unavailable." });
  }
}));
app.get("/api/certificates/:id/verify", asyncRoute(async (req, res) => {
  const cert = await Certificate.findOne({ certificateId: String(req.params.id) });
  if (!cert) return res.status(404).json({ valid: false });
  const expected = crypto.createHmac("sha256", CERT_SECRET).update(`${cert.certificateId}:${cert.uid}:${cert.skill}:${cert.score}`).digest("hex");
  res.json({ valid: expected === cert.hash, skill: cert.skill, score: cert.score, level: cert.level, issuedAt: cert.issuedAt });
}));
app.get("/api/client/freelancers", auth, allow("client", "admin"), asyncRoute(async (req, res) => {
  const query = req.query.q ? { $or:[{headline:new RegExp(escapeRegex(req.query.q),"i")},{education:new RegExp(escapeRegex(req.query.q),"i")},{technicalSkills:new RegExp(escapeRegex(req.query.q),"i")}]} : {};
  let profiles = await Profile.find(query).limit(100);
  if (req.query.skill) {
    const matching = await Skill.find({ name:req.query.skill }).select("uid");
    profiles = profiles.filter(p=>matching.some(s=>s.uid===p.uid));
  }
  const users = await User.find({ uid: { $in: profiles.map(p => p.uid) }, role: "freelancer", status: { $ne: "Suspended" } });
  const skills = await Skill.find({ uid: { $in: profiles.map(p => p.uid) } });
  const projects = await Project.find({ uid: { $in: profiles.map(p => p.uid) } });
  res.json(profiles.flatMap(p => {
    const user = users.find(u => u.uid === p.uid);
    return user ? [{ ...p.toObject(), user, skills: skills.filter(s => s.uid === p.uid), projects:projects.filter(x=>x.uid===p.uid) }] : [];
  }));
}));
app.get("/api/client/freelancers/:uid", auth, allow("client", "admin"), asyncRoute(async (req,res)=>{
  const profile = await Profile.findOne({ uid:req.params.uid });
  const user = await User.findOne({ uid:req.params.uid, role:"freelancer", status:{ $ne:"Suspended" } });
  if (!profile || !user) throw httpError(404,"Freelancer not found.");
  res.json({ ...profile.toObject(), user, skills:await Skill.find({uid:req.params.uid}), projects:await Project.find({uid:req.params.uid}) });
}));
app.get("/api/client/settings", auth, allow("client"), asyncRoute(async (req,res)=>res.json(await ClientSettings.findOne({uid:req.user.uid}) || { name:req.user.name,email:req.user.email,visibility:"Private",updates:true })));
app.put("/api/client/settings", auth, allow("client"), asyncRoute(async (req,res)=>{
  const data = pick(req.body,["name","company","email","visibility","updates"]);
  if (data.visibility && !["Private","Visible to freelancers"].includes(data.visibility)) throw httpError(400,"Invalid visibility.");
  res.json(await ClientSettings.findOneAndUpdate({uid:req.user.uid},{...data,uid:req.user.uid},{upsert:true,new:true,runValidators:true}));
}));
app.get("/api/admin/users", auth, allow("admin"), asyncRoute(async (_, res) => res.json(await User.find().sort({ createdAt: -1 }))));
app.patch("/api/admin/users/:uid", auth, allow("admin"), asyncRoute(async (req, res) => {
  const user = await User.findOneAndUpdate({ uid: req.params.uid }, pick(req.body, ["role", "status"]), { new: true, runValidators: true });
  if (!user) throw httpError(404, "User not found.");
  res.json(user);
}));
app.get("/api/admin/questions", auth, allow("admin"), asyncRoute(async (_, res) => res.json(await Question.find().sort({ createdAt: -1 }))));
app.post("/api/admin/questions", auth, allow("admin"), asyncRoute(async (req, res) => res.status(201).json(await Question.create(req.body))));
app.delete("/api/admin/questions/:id", auth, allow("admin"), asyncRoute(async (req,res)=>{
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400,"Invalid question id.");
  await Question.deleteOne({_id:req.params.id}); res.status(204).end();
}));
app.get("/api/admin/skills", auth, allow("admin"), asyncRoute(async (_,res)=>res.json(await SkillCatalog.find().sort({name:1}))));
app.post("/api/admin/skills", auth, allow("admin"), asyncRoute(async (req,res)=>{
  const name=String(req.body.name||"").trim(); if(!name) throw httpError(400,"Skill name is required.");
  res.status(201).json(await SkillCatalog.create({name,category:req.body.category||"Other",short:name.slice(0,2),duration:req.body.duration||"60 min",sections:3,status:"Active"}));
}));
app.delete("/api/admin/skills/:name", auth, allow("admin"), asyncRoute(async (req,res)=>{
  await SkillCatalog.deleteOne({name:decodeURIComponent(req.params.name)}); res.status(204).end();
}));
app.get("/api/admin/assessments", auth, allow("admin"), asyncRoute(async (_,res)=>res.json(await AssessmentConfig.find().sort({skill:1}))));
app.patch("/api/admin/assessments/:skill", auth, allow("admin"), asyncRoute(async (req,res)=>{
  const config=await AssessmentConfig.findOneAndUpdate({skill:decodeURIComponent(req.params.skill)},pick(req.body,["status","duration"]),{new:true,runValidators:true});
  if(!config) throw httpError(404,"Assessment not found."); res.json(config);
}));
app.get("/api/admin/certificates", auth, allow("admin"), asyncRoute(async (_,res)=>res.json(await Certificate.find().sort({issuedAt:-1}))));
app.get("/api/admin/analytics", auth, allow("admin"), asyncRoute(async (_, res) => res.json({
  users: await User.countDocuments(), assessments: await Assessment.countDocuments(),
  certificates: await Certificate.countDocuments(), verifiedSkills: await Skill.countDocuments({ verified: true }),
  averageScore: (await Assessment.aggregate([{ $group: { _id: null, average: { $avg: "$score" } } }]))[0]?.average || 0,
  monthly: await Assessment.aggregate([{ $group:{ _id:{year:{$year:"$createdAt"},month:{$month:"$createdAt"}},count:{$sum:1}}},{ $sort:{ "_id.year":1,"_id.month":1}}]),
  bySkill: await Assessment.aggregate([{ $group:{ _id:"$skill",average:{$avg:"$score"},count:{$sum:1}}},{ $sort:{_id:1}}])
})));
app.use((err, _, res, __) => {
  console.error(err);
  const status = err.status || (["ValidationError", "CastError"].includes(err.name) ? 400 : 500);
  res.status(status).json({ error: err.expose ? err.message : status === 500 ? "Internal server error." : "Invalid request." });
});

await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillverify");
await seedDatabase();
app.listen(Number(process.env.PORT) || 4000, () => console.log(`SkillVerify API running on ${process.env.PORT || 4000}`));
