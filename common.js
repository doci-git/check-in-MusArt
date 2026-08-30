"use strict";

// Shared DOM helpers
function qs(id) {
  return document.getElementById(id);
}

function on(id, evt, handler) {
  const el = qs(id);
  if (el) el.addEventListener(evt, handler);
}

// Shared fetch with timeout
function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  const p = fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
  return p;
}

// Shared SHA-256 -> hex
async function sha256Hex(str) {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Back-compat alias for existing code
async function generateHash(str) { return sha256Hex(str); }

// Time helpers
function parseHHMM(s){
  if (!s || typeof s !== 'string') return null;
  const m = s.split(':'); if (m.length < 2) return null;
  const hh = parseInt(m[0], 10), mm = parseInt(m[1], 10);
  if (isNaN(hh) || isNaN(mm)) return null; return hh*60 + mm;
}

function inRange(nowMinutes, start, end){
  // start/end are minutes from midnight; supports wrap past midnight
  if (start === null || end === null) return true;
  if (start === end) return true; // all day if equal
  if (start < end) return nowMinutes >= start && nowMinutes <= end;
  // wrap-around
  return nowMinutes >= start || nowMinutes <= end;
}

// Expose on window
Object.assign(window, { qs, on, fetchWithTimeout, sha256Hex, generateHash, parseHHMM, inRange });

// Firebase settings helper
async function getFirebaseSettings() {
  try {
    if (!(window.firebase && firebase.database)) return null;
    const snap = await firebase.database().ref("settings").once("value");
    return snap.exists() ? snap.val() : null;
  } catch (e) {
    try { console.warn("getFirebaseSettings failed:", e?.message || e); } catch(_) {}
    return null;
  }
}

window.getFirebaseSettings = getFirebaseSettings;
