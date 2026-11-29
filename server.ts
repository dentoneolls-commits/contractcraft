import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const DEFAULT_SITEMAP_ORIGIN = 'https://ais-pre-bxke3gehjaunoxcmsegkzr-721599435320.europe-west2.run.app';

function resolvePublicOrigin(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const host = req.get('host');
  if (host) {
    return `${req.protocol}://${host}`;
  }
  return DEFAULT_SITEMAP_ORIGIN;
}

function timingSafeMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/robots.txt', (req, res) => {
    const origin = resolvePublicOrigin(req);
    const robotsPath = path.resolve(__dirname, 'public', 'robots.txt');
    try {
      const raw = fs.readFileSync(robotsPath, 'utf8');
      const body = raw.replaceAll(DEFAULT_SITEMAP_ORIGIN, origin);
      res.type('text/plain; charset=utf-8').send(body);
    } catch {
      res
        .type('text/plain; charset=utf-8')
        .send(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
    }
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolvePublicOrigin(req);
    const sitemapPath = path.resolve(__dirname, 'public', 'sitemap.xml');
    try {
      const raw = fs.readFileSync(sitemapPath, 'utf8');
      const body = raw.replaceAll(DEFAULT_SITEMAP_ORIGIN, origin);
      res.type('application/xml; charset=utf-8').send(body);
    } catch {
      res.status(404).send('Sitemap not found');
    }
  });

  // Admin test unlock verification (keeps secret PIN server-side)
  app.post('/api/admin-unlock', (req, res) => {
    const submittedPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    const expectedPin = (process.env.ADMIN_TEST_PIN || '7150').trim();
    if (!submittedPin || !timingSafeMatch(submittedPin, expectedPin)) {
      return res.status(401).json({ error: 'Invalid Admin PIN.' });
    }
    return res.json({ ok: true });
  });

  // Server-side AI Red-Flag Contract Scanner endpoint
  app.post('/api/scan-contract', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return res.status(503).json({
          error:
            'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const rawText = typeof req.body?.contractText === 'string' ? req.body.contractText.trim() : '';
      const country =
        typeof req.body?.country === 'string' && req.body.country.trim()
          ? req.body.country.trim()
          : 'International / General';

      if (rawText.length < 40) {
        return res.status(400).json({
          error: 'Please paste at least 40 characters of contract or lease text to scan.',
        });
      }

      const contractText = rawText.slice(0, 25000);

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze this inbound contract/lease from the perspective of the receiving party (freelancer, agency, vendor, or tenant) in jurisdiction: ${country}.\n\nCONTRACT TEXT:\n"""\n${contractText}\n"""`,
        config: {
          systemInstruction:
            'You are a sharp commercial contract risk analyst helping freelancers, agencies, tenants, and small businesses spot one-sided, unfair, or risky clauses in contracts sent to them. Identify concrete red flags (such as unlimited revisions, sweeping IP theft/assignment before payment, unilateral termination without pay, hidden fees/penalties, perpetual non-competes, unlimited liability, automatic renewals, or non-refundable deposit traps). Provide concise, practical explanations and balanced, ready-to-paste safer counter-clauses tailored to the specified jurisdiction.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallRiskScore: {
                type: Type.STRING,
                description: 'Must be exactly one of: High Risk, Moderate Risk, Low Risk',
              },
              summary: {
                type: Type.STRING,
                description: '2-sentence executive summary of the biggest risks found in the contract.',
              },
              redFlags: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      description: 'Must be either high or medium',
                    },
                    category: {
                      type: Type.STRING,
                      description: 'Short label like IP Ownership, Unlimited Revisions, Termination, Hidden Fees, Liability, Payment Terms',
                    },
                    clauseExcerpt: {
                      type: Type.STRING,
                      description: 'Exact short quote or paraphrase from the submitted text.',
                    },
                    explanation: {
                      type: Type.STRING,
                      description: 'Why this clause puts the recipient at financial or legal risk.',
                    },
                    saferCounterClause: {
                      type: Type.STRING,
                      description: 'A balanced, professionally worded replacement clause ready to send back.',
                    },
                  },
                  required: [
                    'id',
                    'severity',
                    'category',
                    'clauseExcerpt',
                    'explanation',
                    'saferCounterClause',
                  ],
                },
              },
            },
            required: ['overallRiskScore', 'summary', 'redFlags'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);

      return res.json(parsed);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze contract right now.';
      console.error('Scan contract error:', err);
      return res.status(500).json({
        error: `Contract scan failed: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ContractCraft server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
