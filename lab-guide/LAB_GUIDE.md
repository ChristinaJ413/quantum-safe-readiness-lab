# Quantum Safe Readiness Lab: Hands-On Lab Guide

**Time:** 30 to 45 minutes
**Audience:** Technical teams (security, architecture, app dev)
**Format:** Work in pairs or small groups. One person drives, one reads.

---

## Overview and learning goals

Quantum computers will one day break the public-key cryptography that protects logins, payments, and software updates. Attackers can also record encrypted data today and decrypt it later. This is called "Harvest Now, Decrypt Later" (HNDL).

In this lab you will:

1. Learn what breaks, what is still safe, and why the timing matters.
2. Use IBM Bob to scan a small fake payments app for cryptography and build a Cryptography Bill of Materials (CBOM).
3. Ask Bob to explain a finding, then fix one and prove the fix with a re-scan.
4. Take the Readiness Check and generate a one-page readiness report.
5. Turn what you learned into a first step for your own team.

### What you will have at the end

| Output | Where it lives |
|---|---|
| A prioritized crypto inventory (14 findings) | `scanner/output/findings.csv` and `scanner/output/cbom.json` |
| A 4-phase migration plan | `scanner/output/migration-plan.json` |
| One real fix, proven by a re-scan | `sample-repo/acme-payments/api/legacy_reports.py` |
| A readiness score and printable report | Stop 5 in the web app |

### Time plan

| Part | Topic | Minutes |
|---|---|---|
| 1 | Explore PQC in the app | 8 |
| 2 | Run the crypto scan with Bob | 12 |
| 3 | Fix one finding with Bob and re-scan | 10 |
| 4 | Readiness Check and report | 8 |
| Wrap-up | Plan your first step | 4 |

> **Important:** The sample app is deliberately vulnerable. It is fake. No real company data is used anywhere in this lab. Industry stories in the app are hypothetical examples.

---

## Prerequisites

Check these before you start.

| Need | Check with | Notes |
|---|---|---|
| Python 3 | `python3 --version` | Tested with Python 3.12. The scanner uses only the standard library. |
| Node.js and npm | `node --version` | Tested with Node 24. |
| Git | `git --version` | Used to reset the lab at the end. |
| IBM Bob | Open this folder as your workspace | Bob must be able to see the repo files. |
| A browser | Any current browser | The app runs locally. No login. |

PyYAML is optional. If it is not installed, the scanner uses its built-in rule reader.

### Start the app

Open a terminal at the repo root and run:

```bash
cd app
npm install
npm run dev
```

Open **http://127.0.0.1:3000** in your browser. Leave this terminal running. Open a second terminal at the repo root for the scanner commands.

**Checkpoint:** You see the "Quantum Safe Readiness Lab" header and the Learn page.

---

## Part 1: Explore PQC in the app (8 minutes)

Use the progress bar at the top, or the buttons at the bottom of each page, to move between stops.

### Step 1.1: Learn (Stop 1)

1. Read the three cards: **What Breaks**, **What's Still Fine**, **Why Now**.
2. Find the **Harvest Now, Decrypt Later** strip. Explain it to your partner in one sentence.
3. Turn on **Show me the technical version**. Skim the Shor's vs. Grover's section and the NIST standards.
4. Scroll to the timeline. Note these facts:
   - NIST IR 8547: quantum-vulnerable public-key crypto is deprecated after 2030 and disallowed by 2035.
   - FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA) are the new standards.
   - IBM co-developed ML-KEM and ML-DSA.

**Discuss (2 minutes):** Which data in your world must stay secret for 10 years or more?

### Step 1.2: Industries (Stop 2)

1. Pick the industry closest to your work.
2. Read the four sections: long-lived data, where crypto hides, regulations, and "What Could Go Wrong".
3. Remember that the story is a hypothetical example.

**Checkpoint:** You can answer "What breaks, what is fine, and why now?" in three sentences.

---

## Part 2: Run the crypto scan with Bob (12 minutes)

You will scan `sample-repo/acme-payments`. It has 12 planted cryptography uses, each tagged with a `PLANTED-n` comment.

### Step 2.1: Look at the target

Ask Bob:

> **Bob prompt:** Give me a short tour of `sample-repo/acme-payments`. List each file and what cryptography it appears to use. Do not change anything.

You should see these files: `api/auth.py`, `api/payments.py`, `api/legacy_reports.py`, `gateway/server.js`, `infra/nginx.conf`, and `firmware/update_signer.py`.

### Step 2.2: Run the scan

From the repo root:

```bash
python3 scanner/crypto_scan.py
```

This reads the 14 rules in `scanner/rules.yaml`, scans the sample repo, and writes `scanner/output/cbom.json` and `scanner/output/findings.csv`.

**Expected summary:**

| Risk | Count |
|---|---|
| Critical | 1 |
| High | 10 |
| Medium | 1 |
| Low | 2 |
| **Total** | **14** |

**Expected top 5:**

| # | Score | Algorithm | Location |
|---|---|---|---|
| 1 | 135.0 | RSA-PSS (critical) | `firmware/update_signer.py:9` |
| 2 | 28.0 | ECDSA P-256 | `api/payments.py:14` |
| 3 | 21.0 | TLS 1.2 | `infra/nginx.conf:16` |
| 4 | 21.0 | Static RSA cipher suite | `infra/nginx.conf:17` |
| 5 | 21.0 | Hardcoded secret | `api/auth.py:10` |

### Step 2.3: Verify the scan found everything

```bash
python3 scanner/verify_scan.py
```

This checks that every `PLANTED-n` comment has a matching finding and that there are no false positives.

**Expected last line:** `VERIFICATION SUCCESS: All 12 planted items found with 0 false positives!`

If it fails, see Troubleshooting.

### Step 2.4: Build the migration plan

```bash
python3 scanner/make_plan.py
```

This groups findings into four phases and copies `cbom.json` and `migration-plan.json` into `app/src/data/`. The app reads those files.

**Expected counts per phase:**

| Phase | Name | Findings |
|---|---|---|
| 0 | Visibility (weeks 0 to 4) | 3 |
| 1 | Quick wins (months 1 to 3) | 5 |
| 2 | Trust layer (months 3 to 9) | 3 |
| 3 | Hard-to-change systems (months 9 to 18) | 1 |

12 findings need migration. 2 are already quantum-safe (AES-256-GCM and SHA-256).

### Step 2.5: See it in the app

Open **Stop 4: Crypto Inventory**. Refresh the page if the numbers do not match.

1. Check the five metric tiles against the table in Step 2.2.
2. Click the **CRITICAL** filter, then **ALL** again.
3. Expand the firmware row. Read the rationale, the replacement, and the matched code line.
4. Scroll to the migration plan. Click a finding pill (for example `FINDING-001`) to jump to its row.

### Step 2.6: Ask Bob to explain a finding

Pick a finding and ask Bob in plain language. Try each prompt below.

**For a non-technical audience:**

> **Bob prompt:** Open `scanner/output/findings.csv`. Explain FINDING-006 (RSA-2048 key generation in `api/auth.py`) to a CISO in four sentences. Cover the risk, why it matters now, and what replaces it. No jargon.

**For a technical audience:**

> **Bob prompt:** Look at `api/auth.py` and FINDING-007. Why does RS256 break under a quantum computer? Which NIST standard would replace it, and what would change in the code and in token consumers?

**For prioritization:**

> **Bob prompt:** In `scanner/crypto_scan.py`, explain how `calculate_priority_score` works. Show the math for FINDING-001 (score 135.0) and FINDING-002 (score 28.0). Why is firmware signing ranked first?

**Worked answer to check Bob against:**

- Score = risk weight x data lifetime weight x business impact weight.
- FINDING-001: 10 (critical) x 3.0 (15 years) x 3.0 (critical impact) = 90. Firmware signing gets a 1.5 multiplier, so 135.0.
- FINDING-002: 7 (high) x 2.0 (7 years) x 2.0 (severe impact) = 28.0.

**For a false-alarm check:**

> **Bob prompt:** Which findings in `scanner/output/findings.csv` are already quantum-safe? Explain why AES-256 and SHA-256 are fine even though quantum computers exist.

**Checkpoint:** You can explain, in plain words, why firmware signing is the top priority.

---

## Part 3: Fix one finding with Bob and re-scan (10 minutes)

You will fix **FINDING-011**: an MD5 checksum in `api/legacy_reports.py`. It is a small, safe fix. MD5 is already broken today, with or without quantum computers.

### Step 3.1: Understand the finding

> **Bob prompt:** Explain FINDING-011 in `scanner/output/findings.csv`. What is the weakness? What should replace MD5? What could break if other systems compare against old MD5 checksums?

### Step 3.2: Ask Bob to make the fix

> **Bob prompt:** In `sample-repo/acme-payments/api/legacy_reports.py`, change `compute_legacy_report_checksum()` to use SHA-256 instead of MD5. Keep the function name, the argument, and the return type. Do not edit any other file. Then summarize the change.

Review Bob's diff. The change should be small: `hashlib.md5()` becomes `hashlib.sha256()`.

### Step 3.3: Re-scan

```bash
python3 scanner/crypto_scan.py
python3 scanner/verify_scan.py
python3 scanner/make_plan.py
```

**Expected results:**

| Item | Before | After |
|---|---|---|
| Total findings | 14 | 14 |
| High risk | 10 | 9 |
| Low risk (quantum-safe) | 2 | 3 |
| Need migration | 12 | 11 |
| Phase 0 findings | 3 | 2 |

The MD5 finding is gone. The same line now shows up as a low-risk SHA-2 finding. Verification still passes with 12 of 12. Finding ID numbers can shift after a re-scan, because IDs are assigned by priority order.

Refresh **Stop 4: Crypto Inventory** and confirm the new counts.

### Step 3.4: Reflect

> **Bob prompt:** Compare the MD5 fix with fixing FINDING-007 (RS256 in `api/auth.py`). Why is one a one-line change and the other a migration program? What would a crypto-agile design look like?

**Discuss (2 minutes):** Some fixes are quick. Others touch keys, certificates, token formats, and partner systems. That is why you need an inventory and a plan first.

### Step 3.5: Stretch goals (optional)

- Fix the SHA-1 use (`generate_legacy_record_id`) the same way.
- Ask Bob to move the hardcoded secret in `api/auth.py` to an environment variable, then re-scan.
- Ask Bob to add a rule to `scanner/rules.yaml` for a new pattern, then run `verify_scan.py`.

### Step 3.6: Reset the lab

When you are done, restore the original sample app and outputs:

```bash
git restore sample-repo scanner/output app/src/data
```

Then rerun the three scanner commands if you want fresh timestamps.

---

## Part 4: Take the Readiness Check and generate a report (8 minutes)

### Step 4.1: Readiness Check (Stop 3)

1. Open **Stop 3: Readiness Check**. It has 11 questions across four dimensions: Visibility, Ownership, Agility, Roadmap.
2. Answer as your own organization, or use this practice persona: choose the **second option** on every question, except Q3, where you choose **5 to 10 years**.
3. On Q10, type a pilot scope in the free-text box, for example: `Acme payments gateway and firmware signing pipeline`.
4. Click **View Assessment Scorecard**.

**What to look for:**

| Result | How it is calculated |
|---|---|
| Dimension scores (0 to 100) | Average answer score for the questions in that dimension, times 25 |
| Readiness score | Average of the four dimensions |
| Maturity | Unaware (0 to 24), Aware (25 to 49), Preparing (50 to 74), Agile (75 to 100) |
| Urgency | Driven by Q3 (data lifetime) and raised one level for high-urgency industries |
| Recommendation | Act now, Get visibility, Accelerate, or Stay agile |

With the practice persona you should see a readiness score of **25**, maturity **Aware**, and the recommendation **Act now**.

Q3 affects urgency, not the readiness score.

### Step 4.2: Generate the report (Stop 5)

1. Open **Stop 5: Your Next Step**.
2. Review the readiness snapshot, the radar chart, and the top 3 recommended actions. They come from your three lowest-scoring dimensions.
3. Read **Plan Your First Step**: what to line up and what to aim for.
4. Click **Download as PDF / Print**. In the print dialog, choose **Save as PDF**.

Your answers are kept only in the browser tab (sessionStorage). They disappear when you close the tab.

**Checkpoint:** You have a saved PDF and you can say what your lowest-scoring dimension is.

---

## Wrap-up: plan your first step

| What you did in the lab | What it looks like in a real organization |
|---|---|
| Scanned the sample repo and built a CBOM | An **inventory** of where cryptography is used |
| Ranked findings by risk, data lifetime, and business impact | A **ranked list** of what to fix first |
| Generated the 4-phase plan | A **migration plan** with owners and dates |
| Picked a pilot scope in Q10 | **One environment** to start with |
| Answered Q2, Q8, and Q9 | A clear **owner** for the work |

The scanner in this lab is a small teaching tool with 14 simple rules. Real environments need tools that cover more languages, binaries, network traffic and certificates.

### Take-home actions

1. Name someone who owns the decision.
2. Choose one environment to start with.
3. List the systems and data in it that matter most.
4. Run a first inventory and review the results together.

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| `python3: command not found` | Python not installed or named `python` | Install Python 3, or try `python scanner/crypto_scan.py`. |
| `ModuleNotFoundError: yaml` | PyYAML not installed | No action needed. The scanner has a built-in fallback reader. |
| `npm install` fails | Different Node version, or network or proxy limits | The lab was tested with Node 24. Check `node --version`. Check your npm registry or proxy settings. |
| App does not open on port 3000 | Port in use | Read the URL printed in the terminal. Vite may choose the next free port. |
| App shows old numbers after a scan | The data copy did not run, or the page is stale | Confirm `make_plan.py` printed `Copied CBOM to`. Then refresh the page. Restart `npm run dev` if needed. |
| `verify_scan.py` says VERIFICATION FAILED | A planted line was edited so that its rule no longer matches, or a rule was changed | Run `git restore sample-repo scanner/rules.yaml`, then scan and verify again. |
| Counts do not match the tables in this guide | Files were already changed in an earlier run | Run `git restore sample-repo scanner/output app/src/data`, then rerun the scanner. |
| `git status` shows changed JSON files after the lab | `make_plan.py` rewrites timestamps and copies data into the app | Safe to ignore, or reset with `git restore scanner/output app/src/data`. |
| Bob cannot find the files | Wrong workspace folder | Open the repo root folder as the Bob workspace. |
| Bob changes more than you asked | Prompt was too open | Re-ask with "edit only this file and this function" and review the diff before accepting. |
| Readiness answers disappeared | The tab was closed | Answers live in sessionStorage and clear with the tab. Retake the check. |
| PDF looks wrong | Browser print settings | In the print dialog, turn on background graphics and choose Save as PDF. |

### Optional: run the app tests

```bash
cd app
npm test
```
