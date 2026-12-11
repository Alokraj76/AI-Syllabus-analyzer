
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

console.log("PDF Parse imported successfully!");
console.log("PDF parser type:", typeof pdf);
