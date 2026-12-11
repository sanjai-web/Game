# MindBloom — AI-Based Cognitive Gaming & Memory Assistance Platform

A dignified, production-ready healthcare application tailored specifically for **Elderly Patients with Alzheimer’s & Dementia** and their **Caregivers / Family Members**, based on the Mohan Babu University Department of ECE Capstone Project.

---

## 🌟 Brand Identity & Theme
* **Platform Name:** **MindBloom**
* **Brand Symbol:** A flourishing neural bloom cradling a warm heart of love, evoking cognitive revitalization, safety, and dignity.
* **Palette:** Soothing Oceanic Teal (`#0d9488`), Sage, Lavender, and Warm Golden Amber. Free of harsh red error buzzers or high-anxiety alarms.
* **Typography:** **Lexend** (Google Fonts) — an evidence-backed font engineered specifically to maximize reading ease and minimize cognitive visual strain for older adults.

---

## 🚀 Key Features

### 1. 🧓 Senior Patient Experience (Frictionless & Dignified)
* **Accessibility First (WCAG AAA):**
  * One-touch Font Scaler (`A`, `AA`, `AAA`).
  * High Contrast toggle for low vision / cataracts.
  * Real-time Text-to-Speech (TTS) audio narration for all prompts and buttons.
* **Cognitive Gaming Hub (Dynamic AI Difficulty Adjustment):**
  * **Memory Card Matching:** 3 difficulty paces (Gentle 2x2, Standard 2x3, Advanced 3x4) across 3 calming themes (Animals, Nature, Everyday Items). Tracks accuracy and latency.
  * **Picture & Object Recall:** Identifies familiar daily items (fresh bread, tea, flowers, bicycles) to stimulate visual naming and counter anomia.
  * **Number Sequence Path:** Ascending visual numbers to stimulate attention, working memory, and sequencing.
  * **Zero Failure Policy:** Gentle supportive guidance ("Let's take another look together") instead of negative game-overs.
* **Cherished Memory Vault (Reminiscence Therapy):**
  * Large portrait cards of family members (children, grandchildren, pets, spouse).
  * 1-Touch "Hear Voice Message" audio button.
* **Daily Routine & Medication Companion:**
  * Categorized checklists (Morning, Afternoon, Evening) for blood pressure pills, water, and fresh-air walks.
  * Satisfying audio chime feedback when tasks are checked off.
* **Calm & Breathe Zone (Sundowning & Anxiety Relief):**
  * Zen bell chime, expanding diaphragmatic breathing orb, and 1-touch Emergency Caregiver call button.

---

### 2. 🩺 Caregiver & Clinical Dashboard
* **Cognitive Wellness Index:** 0–100 overall engagement score.
* **Interactive Clinical Charts (Recharts):**
  * **14-Day Accuracy Trend:** Area chart mapping visual recognition precision.
  * **Reaction Latency (Seconds):** Line chart with fatigue warning threshold line.
* **AI Dynamic Difficulty Calibration:** Real-time recommendations on whether the patient is ready for more challenging memory games or needs gentle pacing.
* **Routine & Medication Manager:** Add, edit, and audit daily patient schedules.
* **Export Clinical Report:** Generates formatted JSON clinical assessment summaries for doctor and neurologist appointments.

---

### 3. 🔐 Dual-Role Authentication & Firebase Integration
* **1-Click Demo Profiles:** Test immediately as **Eleanor Vance (Patient)** or **Dr. Sarah Vance (Caregiver)** with one click.
* **Real Firebase Integration:** Built-in adapter for Firebase Authentication & Cloud Firestore.
* **Safe Local-First Fallback:** Works 100% offline out-of-the-box with pre-seeded realistic clinical patient data even without configuring Firebase keys.

---

## 🛠️ Quick Start Guide

### 1. Start the Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000` (or the URL shown in your terminal).

### 2. Connect Your Own Firebase Project (Optional)
Copy `.env.example` to `.env`:
```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```
When configured, the app will automatically switch from local storage to live Firebase Auth & Cloud Firestore!
