#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const {parse} = require(require.resolve("@formatjs/icu-messageformat-parser", {paths: [path.resolve(__dirname, "../client")]}));

function messageArguments(message) {
  const args = new Set();
  function walk(nodes) {
    for (const node of nodes) {
      if ([1, 2, 3, 4, 5, 6].includes(node.type)) args.add(node.value);
      if (node.type === 8) { args.add("tag:" + node.value); walk(node.children); }
      if (node.options) for (const option of Object.values(node.options)) walk(option.value);
    }
  }
  walk(parse(message));
  return [...args].sort().join(",");
}

function inspectLocale(root) {
  const entries = new Map();
  const problems = [];
  function visit(value, key) {
    if (typeof value === "string") {


      try { entries.set(key, "string:" + messageArguments(value)); }
      catch (error) { problems.push(key + ": invalid ICU message: " + error.message); }
    } else if (value && typeof value === "object") {
      entries.set(key, Array.isArray(value) ? "array" : "object");
      if (Array.isArray(value)) problems.push(key + ": arrays must use semantic message keys");
      for (const [name, child] of Object.entries(value)) visit(child, key + "." + name);
    } else {
      problems.push(key + ": expected a message string or semantic-key object");
    }
  }
  function walk(directory, relative = "") {
    for (const item of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = relative ? relative + "/" + item.name : item.name;
      if (item.isDirectory()) walk(path.join(directory, item.name), name);
      else if (item.isFile() && item.name.endsWith(".json")) {
        try { visit(JSON.parse(fs.readFileSync(path.join(directory, item.name), "utf8")), name); }
        catch (error) { problems.push(name + ": " + error.message); }
      }
    }
  }
  if (!fs.existsSync(root)) problems.push("Missing locale directory: " + root);
  else walk(root);
  if (!entries.size) problems.push("No messages found: " + root);
  return { entries, problems };
}

function checkDictionaries(root) {
  const en = inspectLocale(path.join(root, "en"));
  const ar = inspectLocale(path.join(root, "ar"));
  const problems = [...en.problems.map(p => "en/" + p), ...ar.problems.map(p => "ar/" + p)];
  for (const key of new Set([...en.entries.keys(), ...ar.entries.keys()])) {
    if (!en.entries.has(key)) problems.push("Missing English key: " + key);
    else if (!ar.entries.has(key)) problems.push("Missing Arabic key: " + key);
    else if (en.entries.get(key) !== ar.entries.get(key)) problems.push((en.entries.get(key).startsWith("string:") && ar.entries.get(key).startsWith("string:") ? "ICU argument mismatch: " : "Shape mismatch: ") + key);
  }
  return { problems, messages: [...en.entries.values()].filter(value => value.startsWith("string:")).length };
}

if (require.main === module) {
  const result = checkDictionaries(path.resolve(__dirname, "../client/src/shared/i18n/locales"));
  if (result.problems.length) {
    console.error(result.problems.join("\n"));
    process.exitCode = 1;
  } else console.log("Dictionary keys and shapes match (" + result.messages + " messages).");
}
module.exports = { checkDictionaries };
