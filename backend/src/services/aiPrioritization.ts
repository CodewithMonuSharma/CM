/**
 * AI Prioritization Engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Rule-based NLP scoring engine. Combines:
 *   1. Keyword severity tiers  (40 pts max)
 *   2. Category default priority signal (30 pts max)
 *   3. Contextual boosters: geo-cluster, has images, SLA proximity (30 pts max)
 *
 * Score → Priority:
 *   ≥ 80 → critical  |  ≥ 55 → high  |  ≥ 30 → medium  |  < 30 → low
 */

import { Complaint } from '../models/Complaint';
import mongoose from 'mongoose';

// ── KEYWORD TIERS ─────────────────────────────────────────────────────────────

const TIER1_KEYWORDS = [
  // Life-threatening / mass disasters
  'death', 'died', 'dead', 'killed', 'murder', 'rape', 'attack', 'fire', 'explosion',
  'bomb', 'electrocution', 'electrocuted', 'collapse', 'collapsed', 'flood', 'flooding',
  'drowning', 'drowned', 'accident', 'injured', 'injury', 'bleeding', 'unconscious',
  'emergency', 'hospital', 'ambulance', 'riot', 'violence', 'poisoning', 'poisoned',
  'gas leak', 'gas leakage', 'building collapse', 'wall collapsed',
];

const TIER2_KEYWORDS = [
  // Severe civic failures
  'no water', 'water supply cut', 'water cut', 'no electricity', 'power cut',
  'power outage', 'blackout', 'sewage overflow', 'sewage flooding', 'garbage',
  'blocked drain', 'drain blocked', 'open manhole', 'broken pipe', 'burst pipe',
  'pothole', 'road damage', 'broken road', 'street light', 'no light',
  'not working', 'completely broken', 'major', 'massive', 'huge', 'severe',
  'dangerous', 'hazardous', 'urgent', 'immediate', 'critical', 'serious',
];

const TIER3_KEYWORDS = [
  // Moderate concerns
  'delay', 'delayed', 'pending', 'slow', 'incomplete', 'poor', 'bad', 'worst',
  'complaint', 'issue', 'problem', 'broken', 'damaged', 'repair needed',
  'not functioning', 'irregular', 'dirty', 'unhygienic', 'noise',
];

// ── CATEGORY PRIORITY SCORE MAP ───────────────────────────────────────────────

const CATEGORY_PRIORITY_SCORES: Record<string, number> = {
  critical: 30,
  high: 22,
  medium: 14,
  low: 6,
};

// ── DEPARTMENT NAME INFERENCE ─────────────────────────────────────────────────

const DEPARTMENT_KEYWORDS: Record<string, string[]> = {
  'Public Works (PWD)':     ['road', 'pothole', 'bridge', 'footpath', 'pavement', 'construction'],
  'Delhi Jal Board':        ['water', 'sewage', 'drain', 'pipe', 'sewer', 'flood'],
  'BSES / Power Dept':      ['electricity', 'power', 'electric', 'wire', 'transformer', 'light', 'blackout'],
  'Delhi Police':           ['crime', 'theft', 'robbery', 'violence', 'fight', 'harassment', 'murder', 'rape'],
  'Health Dept':            ['hospital', 'ambulance', 'medicine', 'doctor', 'health', 'disease'],
  'MCD / Sanitation':       ['garbage', 'trash', 'waste', 'cleanliness', 'hygiene', 'dumping'],
  'Education Dept':         ['school', 'college', 'teacher', 'book', 'student', 'education'],
  'Transport Dept':         ['bus', 'metro', 'traffic', 'signal', 'auto', 'taxi', 'rickshaw'],
};

// ── SCORING RESULT TYPE ───────────────────────────────────────────────────────

export interface AIAnalysisResult {
  priority: 'low' | 'medium' | 'high' | 'critical';
  urgencyScore: number;
  reasoning: string[];
  suggestedDepartment: string | null;
  isGeoCluster: boolean;
}

// ── KEYWORD SCORING ───────────────────────────────────────────────────────────

function scoreKeywords(text: string): { score: number; reasoning: string[] } {
  const lower = text.toLowerCase();
  const reasoning: string[] = [];
  let score = 0;

  // Tier 1 — critical keywords (up to 40 pts)
  const tier1Hits = TIER1_KEYWORDS.filter(k => lower.includes(k));
  if (tier1Hits.length > 0) {
    const pts = Math.min(40, tier1Hits.length * 18);
    score += pts;
    reasoning.push(`🚨 Critical keyword detected: "${tier1Hits.slice(0, 2).join('", "')}"`);
  }

  // Tier 2 — severe civic failures (up to 25 pts if tier1 not maxed)
  if (score < 40) {
    const tier2Hits = TIER2_KEYWORDS.filter(k => lower.includes(k));
    if (tier2Hits.length > 0) {
      const pts = Math.min(25, tier2Hits.length * 8);
      score = Math.min(40, score + pts);
      reasoning.push(`⚠️ Severe issue keyword: "${tier2Hits.slice(0, 2).join('", "')}"`);
    }
  }

  // Tier 3 — moderate concerns (up to 10 pts if score still low)
  if (score < 20) {
    const tier3Hits = TIER3_KEYWORDS.filter(k => lower.includes(k));
    if (tier3Hits.length > 0) {
      score += Math.min(10, tier3Hits.length * 3);
      reasoning.push(`📋 Issue keyword found: "${tier3Hits.slice(0, 1).join('", "')}"`);
    }
  }

  return { score: Math.min(40, score), reasoning };
}

// ── GEO-CLUSTER DETECTION ─────────────────────────────────────────────────────
// Detects if 3+ complaints were filed within ~500m radius in the last 2 hours

export async function detectGeoCluster(
  lat?: number,
  lng?: number,
): Promise<boolean> {
  if (!lat || !lng) return false;
  try {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const delta = 0.0045; // ~500m at Delhi's latitude
    const count = await Complaint.countDocuments({
      latitude: { $gte: lat - delta, $lte: lat + delta },
      longitude: { $gte: lng - delta, $lte: lng + delta },
      createdAt: { $gte: twoHoursAgo },
    });
    return count >= 3;
  } catch {
    return false;
  }
}

// ── DEPARTMENT SUGGESTION ─────────────────────────────────────────────────────

function suggestDepartment(text: string): string | null {
  const lower = text.toLowerCase();
  let bestDept: string | null = null;
  let bestScore = 0;

  for (const [dept, keywords] of Object.entries(DEPARTMENT_KEYWORDS)) {
    const hits = keywords.filter(k => lower.includes(k)).length;
    if (hits > bestScore) {
      bestScore = hits;
      bestDept = dept;
    }
  }
  return bestDept;
}

// ── SCORE → PRIORITY ──────────────────────────────────────────────────────────

function scoreToPriority(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 80) return 'critical';
  if (score >= 55) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────

export async function scoreComplaint(
  title: string,
  description: string,
  categoryPriority: string = 'medium',
  lat?: number,
  lng?: number,
  hasImages?: boolean,
): Promise<AIAnalysisResult> {
  const combinedText = `${title} ${description}`;
  const reasoning: string[] = [];

  // 1. Keyword scoring (max 40)
  const { score: kwScore, reasoning: kwReasoning } = scoreKeywords(combinedText);
  reasoning.push(...kwReasoning);

  // 2. Category default priority (max 30)
  const catScore = CATEGORY_PRIORITY_SCORES[categoryPriority] ?? 14;
  if (catScore >= 22) reasoning.push(`📂 Category flagged as high-priority by default`);

  // 3. Contextual boosters (max 30)
  let contextScore = 0;

  const isGeoCluster = await detectGeoCluster(lat, lng);
  if (isGeoCluster) {
    contextScore += 20;
    reasoning.push(`📍 Geo-cluster detected: multiple complaints at this location in last 2 hours`);
  }

  if (hasImages) {
    contextScore += 5;
    reasoning.push(`📷 Photo evidence provided — complaint substantiated`);
  }

  if (lat && lng) {
    contextScore += 5;
    reasoning.push(`🗺️ GPS coordinates attached — location verified`);
  }

  contextScore = Math.min(30, contextScore);

  // Total score
  const totalScore = Math.min(100, kwScore + catScore + contextScore);

  const priority = scoreToPriority(totalScore);
  const suggestedDepartment = suggestDepartment(combinedText);

  if (priority === 'critical') reasoning.push(`🔴 AUTO-ESCALATED: Urgency score ${totalScore}/100 exceeds critical threshold`);
  else if (priority === 'high') reasoning.push(`🟠 High priority flagged — Urgency score: ${totalScore}/100`);

  return {
    priority,
    urgencyScore: totalScore,
    reasoning,
    suggestedDepartment,
    isGeoCluster,
  };
}
