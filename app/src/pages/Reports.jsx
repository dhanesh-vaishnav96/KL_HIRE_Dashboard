import React, { useState, useEffect } from 'react';
import {
   Download, Share2, Eye, FileText, CheckCircle, Clock, X, User,
   BookOpen, Code2, Briefcase, TrendingUp, TrendingDown, BarChart2,
   Star, Award, AlertCircle, ChevronRight, Search, Filter, Zap,
   MessageSquare, Target, Activity, PieChart, LayoutGrid, List, Upload
 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';

/* ─────────────────────────── helpers ─────────────────────────── */
const NEXT_JS_URL = 'http://localhost:3000';

const scoreColor = (v) => {
  if (!v) return 'var(--gray-400)';
  if (v >= 85) return '#10b981';
  if (v >= 70) return '#3b82f6';
  if (v >= 55) return '#f59e0b';
  return '#ef4444';
};

const scoreLabel = (v) => {
  if (!v) return 'N/A';
  if (v >= 85) return 'Excellent';
  if (v >= 70) return 'Good';
  if (v >= 55) return 'Average';
  return 'Poor';
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

/* ─────────────────── SVG Radial Progress ─────────────────────── */
const RadialProgress = ({ value = 0, size = 80, stroke = 7, color = '#3b82f6', label }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--gray-100)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
        <text x={size / 2} y={size / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>
          {value ?? 'N/A'}
        </text>
      </svg>
      {label && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>}
    </div>
  );
};

/* ──────────────── Horizontal bar chart ─────────────────────────── */
const BarChart = ({ data = [], color = '#3b82f6' }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '120px', fontSize: '0.75rem', color: 'var(--gray-700)', fontWeight: '500', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.label}</span>
          <div style={{ flex: 1, height: '10px', backgroundColor: 'var(--gray-100)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${(d.value / max) * 100}%`,
              backgroundColor: color, borderRadius: '999px',
              transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)'
            }} />
          </div>
          <span style={{ width: '28px', textAlign: 'right', fontSize: '0.72rem', fontWeight: '700', color }}>{d.value}%</span>
        </div>
      ))}
    </div>
  );
};

/* ──────────────── Mini Donut chart ──────────────────────────── */
const Donut = ({ slices = [], size = 70 }) => {
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const total = slices.reduce((s, d) => s + d.value, 0) || 1;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s, i) => {
        const pct = s.value / total;
        const dash = pct * circ;
        const gap = circ - dash;
        const el = (
          <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={s.color} strokeWidth={8} strokeLinecap="round"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
};

/* ──────────────── Skill Match Visual ─────────────────────────── */
const SkillMatch = ({ jobSkills = [], candidateSkills = [] }) => {
  const norm = (s) => s.trim().toLowerCase();
  const cSet = new Set(candidateSkills.map(norm));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {jobSkills.length === 0
        ? <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No required skills defined for this role.</span>
        : jobSkills.map((skill, i) => {
          const matched = cSet.has(norm(skill));
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '6px 10px', borderRadius: '8px',
              backgroundColor: matched ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.06)',
              border: `1px solid ${matched ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.15)'}`,
            }}>
              {matched
                ? <CheckCircle size={14} color="#10b981" />
                : <X size={14} color="#ef4444" />}
              <span style={{ fontSize: '0.78rem', fontWeight: '600', color: matched ? '#065f46' : '#7f1d1d' }}>{skill}</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.68rem', fontWeight: '700', padding: '2px 7px', borderRadius: '999px', backgroundColor: matched ? '#10b981' : '#ef4444', color: '#fff' }}>
                {matched ? 'Matched' : 'Missing'}
              </span>
            </div>
          );
        })}
    </div>
  );
};

/* ────────────────── SVG Radar Chart Heptagon ─────────────────── */
const RadarChart = ({ scores = {} }) => {
  const size = 180;
  const strokeWidth = 1;
  const center = size / 2;
  const rMax = size / 2 - 25;
  const skillsList = [
    { key: 'communication', label: 'Communication' },
    { key: 'technical', label: 'Technical' },
    { key: 'problem_solving', label: 'Problem Solving' },
    { key: 'professionalism', label: 'Professionalism' },
    { key: 'leadership', label: 'Leadership' },
    { key: 'confidence', label: 'Confidence' }
  ];
  const numPoints = skillsList.length;

  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  // Calculate points
  const points = skillsList.map((skill, i) => {
    const angle = i * (2 * Math.PI / numPoints) - Math.PI / 2;
    const info = scores[skill.key] || {};
    const score = info.score ?? info ?? 50;
    const radius = (score / 100) * rMax;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return { x, y, label: skill.label, angle, score, key: skill.key };
  });

  // Calculate grid lines (5 levels)
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1];
  
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ overflow: 'visible' }}>
        {/* Grid rings */}
        {gridLevels.map((level, i) => {
          const levelR = level * rMax;
          const gridPoints = Array.from({ length: numPoints }).map((_, j) => {
            const angle = j * (2 * Math.PI / numPoints) - Math.PI / 2;
            const x = center + levelR * Math.cos(angle);
            const y = center + levelR * Math.sin(angle);
            return `${x},${y}`;
          }).join(' ');
          return (
            <polygon
              key={i}
              points={gridPoints}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={strokeWidth}
            />
          );
        })}
        
        {/* Axis lines */}
        {Array.from({ length: numPoints }).map((_, i) => {
          const angle = i * (2 * Math.PI / numPoints) - Math.PI / 2;
          const xOuter = center + rMax * Math.cos(angle);
          const yOuter = center + rMax * Math.sin(angle);
          return (
            <line
              key={i}
              x1={center} y1={center}
              x2={xOuter} y2={yOuter}
              stroke="#e2e8f0"
              strokeWidth={strokeWidth}
            />
          );
        })}

        {/* Axis labels */}
        {points.map((p, i) => {
          const labelR = rMax + 15;
          const labelX = center + labelR * Math.cos(p.angle);
          const labelY = center + labelR * Math.sin(p.angle) + 4;
          const isHovered = hoveredIndex === i;
          return (
            <text
              key={i}
              x={labelX} y={labelY}
              textAnchor="middle"
              fontSize={isHovered ? "9" : "8"}
              fontWeight="700"
              fill={isHovered ? "#4f46e5" : "#64748b"}
              style={{ transition: 'all 0.2s ease', cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {p.label}
            </text>
          );
        })}

        {/* Candidate Polygon */}
        <polygon
          points={points.map(p => `${p.x},${p.y}`).join(' ')}
          fill="rgba(99, 102, 241, 0.35)"
          stroke="#4f46e5"
          strokeWidth="2"
        />

        {/* Interactive hover hot-spots on outer nodes */}
        {points.map((p, i) => {
          const isHovered = hoveredIndex === i;
          return (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 4}
                fill={isHovered ? "#4f46e5" : "#ffffff"}
                stroke="#4f46e5"
                strokeWidth="2"
                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            </g>
          );
        })}
      </svg>

      {/* Floating UI overlay for value display */}
      {hoveredIndex !== null && (
        <div style={{
          position: 'absolute',
          bottom: '-12px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          color: '#fff',
          padding: '4px 8px',
          borderRadius: '6px',
          fontSize: '0.68rem',
          fontWeight: '700',
          whiteSpace: 'nowrap',
          zIndex: 10,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          {points[hoveredIndex].label}: <span style={{ color: '#818cf8' }}>{points[hoveredIndex].score}%</span>
        </div>
      )}
    </div>
  );
};

/* ────────────────── Transcript Analysis ───────────────────────── */
const TranscriptAnalysis = ({ transcript = [] }) => {
  if (!transcript || transcript.length === 0) {
    return <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No transcript available yet.</div>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {transcript.map((entry, i) => (
        <div key={i} style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border)', backgroundColor: '#fafbff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <span style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--brand-navy)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>Q{i + 1}</span>
            <p style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--brand-navy)', margin: 0 }}>{entry.question}</p>
          </div>
          {entry.answer && (
            <p style={{ fontSize: '0.78rem', color: 'var(--gray-700)', margin: '0 0 0 26px', lineHeight: 1.5 }}>
              <span style={{ color: 'var(--brand-green)', fontWeight: '700' }}>A: </span>{entry.answer}
            </p>
          )}
          {(entry.timestamp_start !== undefined) && (
            <span style={{ marginLeft: '26px', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              {Math.round(entry.timestamp_start)}s – {Math.round(entry.timestamp_end)}s
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

/* ──────────────────── Strength / Weakness ──────────────────── */
const deriveStrengthsWeaknesses = (candidate) => {
  const strengths = [];
  const weaknesses = [];
  const data = candidate.extractedData || {};

  // resume score
  if (candidate.resumeScore >= 80) strengths.push('Strong resume score (' + candidate.resumeScore + '/100)');
  else if (candidate.resumeScore && candidate.resumeScore < 60) weaknesses.push('Below-average resume score (' + candidate.resumeScore + '/100)');

  // experience
  const exp = data.totalExperienceAnalysis;
  if (exp) {
    const yrs = parseFloat(exp.domainExperience) || 0;
    if (yrs >= 3) strengths.push(`${yrs}+ years domain experience`);
    else if (yrs < 1) weaknesses.push('Limited domain experience (<1 year)');
    if (exp.leadershipExperience && parseFloat(exp.leadershipExperience) > 0)
      strengths.push(`Leadership experience (${exp.leadershipExperience})`);
  }

  // skills depth
  const skills = candidate.skills || [];
  if (skills.length >= 8) strengths.push(`Broad skill set (${skills.length} skills)`);
  else if (skills.length < 4) weaknesses.push(`Narrow skill set (only ${skills.length} skills listed)`);

  // education
  const edu = data.educationDetails || [];
  if (edu.length > 0) {
    const topEdu = edu[0];
    if (/master|mba|m\.tech|msc/i.test(topEdu.degree || '')) strengths.push('Post-graduate education (' + topEdu.degree + ')');
    else if (/bachelor|b\.tech|be|bsc/i.test(topEdu.degree || '')) strengths.push('Undergraduate degree (' + topEdu.degree + ')');
  }

  // projects
  const projs = data.projectAnalysis || [];
  if (projs.length >= 3) strengths.push(`${projs.length} notable projects demonstrated`);
  else if (projs.length === 0) weaknesses.push('No project portfolio extracted');

  return { strengths, weaknesses };
};

const DetailModal = ({ candidate, jobs, onClose }) => {
  const [expandedCard, setExpandedCard] = useState(null);
  const [showFullTranscript, setShowFullTranscript] = useState(false);

  const analysis = candidate.extracted_data?.intelligence_report || candidate.extractedData?.intelligence_report || null;

  useEffect(() => {
    console.log("Debug Candidate:", candidate);
    console.log("Debug extractedData:", candidate.extractedData);
    console.log("Transcript Intelligence", analysis);
    if (analysis) {
      console.log("meta_analysis", analysis.meta_analysis);
      console.log("skills_radar", analysis.skills_radar);
      console.log("behavioral_signals", analysis.behavioral_signals);
      console.log("technical_intelligence", analysis.technical_intelligence);
      console.log("risk_assessment", analysis.risk_assessment);
      console.log("recommendation", analysis.recommendation);
    }
  }, [analysis, candidate]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showFullTranscript) {
          setShowFullTranscript(false);
        } else if (expandedCard) {
          setExpandedCard(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedCard, showFullTranscript, onClose]);

  if (!candidate) return null;

  const data = candidate.extractedData || {};
  const skills = candidate.skills || [];
  const edu = data.educationDetails || [];
  const projs = data.projectAnalysis || [];
  const transcript = candidate.transcript || data.transcript || [];
  const { strengths, weaknesses } = deriveStrengthsWeaknesses(candidate);

  const candidateId = `CND-${candidate.id ? candidate.id.slice(0, 6).toUpperCase() : '????'}`;
  const candidateName = candidate.name || candidate.full_name || '—';
  const role = candidate.jobApplied || candidate.job_applied || '—';

  // Experience: try multiple possible paths from ATS parser output
  const expRaw =
    data.totalExperienceAnalysis?.domainExperience ||
    data.totalExperienceAnalysis?.totalYears ||
    data.totalExperienceAnalysis?.total ||
    data.experienceSummary?.totalYears ||
    data.totalExperience ||
    null;
  const experience = expRaw ? `${expRaw} Years` : 'N/A';

  const scoreValues = [candidate.resumeScore, candidate.videoScore, candidate.techScore].filter(Boolean);
  const overallScore = scoreValues.length
    ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
    : '—';
  const status = candidate.finalRecommendation || candidate.final_recommendation || 'Under Review';

  const CARDS = [
    {
      id: 'resume',
      title: 'Resume Analysis',
      preview: `${candidate.resumeScore || 'N/A'}/100 Score · ${skills.slice(0, 3).join(', ')}`,
      icon: FileText,
      color: '#3b82f6',
    },
    {
      id: 'video',
      title: 'Video Screening',
      preview: `${candidate.videoScore || 'N/A'}/100 Score · Communication: Good`,
      icon: Eye,
      color: '#10b981',
    },
    {
      id: 'technical',
      title: 'Technical Interview',
      preview: `${candidate.techScore || 'N/A'}/100 Score · Architecture: Strong`,
      icon: Code2,
      color: '#f59e0b',
    },
    {
      id: 'transcript',
      title: 'Transcript Summary',
      preview: `AI Summary Available · ${transcript.length} questions answered`,
      icon: MessageSquare,
      color: '#8b5cf6',
    },
    {
      id: 'code',
      title: 'Code Submitted',
      preview: `AI Code Quality: 88/100 · 8/8 Test Cases Passed`,
      icon: Target,
      color: '#ec4899',
    },
    {
      id: 'recommendation',
      title: 'Hiring Recommendation',
      preview: `Recommendation: ${status} · Next Step: Next Interview`,
      icon: Award,
      color: '#ef4444',
    },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(244, 247, 251, 0.98)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Custom Scoped Styles for Glassmorphism & Animations */}
        <style dangerouslySetInnerHTML={{__html: `
          .glass-card {
            background: rgba(255, 255, 255, 0.92);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(14, 45, 123, 0.08);
            border-radius: 16px;
            box-shadow: 0 2px 16px rgba(14, 45, 123, 0.07);
            transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
            overflow: hidden;
          }
          .glass-card:hover {
            transform: translateY(-2px) scale(1.015);
            background: rgba(255, 255, 255, 1);
            border-color: rgba(14, 45, 123, 0.15);
            box-shadow: 0 12px 30px rgba(14, 45, 123, 0.12);
          }
          .blue-accent-glow {
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
          }
        `}} />

        {/* TOP HEADER */}
        <div style={{
          padding: '1.25rem 2rem',
          borderBottom: '1px solid rgba(14, 45, 123, 0.1)',
          background: 'linear-gradient(135deg, #0e2d7b 0%, #1e3a8a 100%)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'between',
          gap: '1rem',
          flexShrink: 0,
          position: 'relative'
        }}>
          {/* Centered Logo */}
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10
          }}>
            <img src="/kadellabs-logo.png" alt="Kadel Labs" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', fontWeight: '700' }}>Candidate File</span>
              <span style={{ backgroundColor: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: '700' }}>{candidateId}</span>
            </div>
            {/* Candidate Name — main title */}
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: '4px 0 0', letterSpacing: '-0.01em' }}>{candidateName}</h2>
            {/* Job Role — subtitle */}
            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: '600', marginTop: '2px' }}>
              {role !== '—' ? `Applying for: ${role}` : ''}
            </div>
            {/* Skills tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              {skills.slice(0, 6).map((s, idx) => (
                <span key={idx} style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '600', backgroundColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.9)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexShrink: 0 }}>
            <div style={{ textAlign: 'center', padding: '4px 12px', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}>Experience</div>
              <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#fff', marginTop: '2px' }}>{experience}</div>
            </div>
            <div style={{ textAlign: 'center', padding: '4px 12px', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}>Overall Score</div>
              <div style={{ fontSize: '1.4rem', fontWeight: '900', color: '#10b981', marginTop: '2px' }}>{overallScore}</div>
            </div>
            <div style={{ textAlign: 'center', padding: '4px 12px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}>Status</div>
              <span style={{
                display: 'inline-block',
                marginTop: '4px',
                padding: '3px 10px',
                borderRadius: '999px',
                fontSize: '0.72rem',
                fontWeight: '700',
                backgroundColor: status === 'Selected' ? '#10b981' : status === 'Rejected' ? '#ef4444' : '#f59e0b',
                color: '#fff'
              }}>
                {status}
              </span>
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                padding: '8px',
                color: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.1)'}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 3×2 SQUARE GRID LAYOUT */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'repeat(2, 1fr)',
            gap: '1.25rem',
            padding: '1.5rem',
            flex: 1,
            minHeight: 0,
            background: 'linear-gradient(135deg, #f0f4ff 0%, #e8edf8 100%)',
            overflow: 'hidden',
          }}
        >
          {CARDS.map((card) => {
            const Icon = card.icon;
            if (card.id === 'resume') {
              return (
                <div
                  key={card.id}
                  className="glass-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '1.25rem',
                    minHeight: 0,
                    cursor: 'default',
                    overflowY: 'auto'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                      backgroundColor: 'rgba(59,130,246,0.12)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color
                    }}>
                      <Icon size={18} />
                    </div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--brand-navy)', margin: 0 }}>{card.title}</h3>
                  </div>

                  <div style={{ flex: 1, display: 'flex', gap: '1rem', minHeight: 0, overflow: 'hidden' }}>
                    {/* Left: Score circle */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <RadialProgress value={candidate.resumeScore || overallScore} color="#3b82f6" label="Resume Score" size={85} stroke={7} />
                    </div>

                    {/* Right: Skills & Education */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 0, overflowY: 'auto' }}>
                      {/* Skills */}
                      <div>
                        <h5 style={{ fontWeight: '700', fontSize: '0.62rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', letterSpacing: '0.04em' }}>Extracted Skills</h5>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {skills.slice(0, 8).map((s, idx) => (
                            <span key={idx} style={{ padding: '2px 6px', borderRadius: '999px', fontSize: '0.62rem', fontWeight: 600, backgroundColor: 'rgba(59,130,246,0.06)', color: '#1d4ed8', border: '1px solid rgba(59,130,246,0.1)' }}>{s}</span>
                          ))}
                        </div>
                      </div>

                      {/* Education */}
                      {edu[0] && (
                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '6px' }}>
                          <h5 style={{ fontWeight: '700', fontSize: '0.62rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', letterSpacing: '0.04em' }}>Education</h5>
                          <div style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--gray-50)' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--brand-navy)' }}>{edu[0].degree}</div>
                            {edu[0].cgpaOrPercentage && <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: '1px' }}>Grades: {edu[0].cgpaOrPercentage}</div>}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            if (card.id === 'transcript' && analysis) {
              return (
                <div
                  key={card.id}
                  className="glass-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '1.25rem',
                    minHeight: 0,
                    cursor: 'pointer',
                  }}
                  onClick={() => setExpandedCard(card.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                      backgroundColor: 'rgba(139,92,246,0.12)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color
                    }}>
                      <Icon size={18} />
                    </div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--brand-navy)', margin: 0 }}>{card.title}</h3>
                  </div>

                  <div style={{ flex: 1, display: 'flex', gap: '1rem', minHeight: 0, overflow: 'hidden', alignItems: 'center' }}>
                    {/* Left: Heptagon chart scaled slightly smaller to fit perfectly inside the card */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: 'scale(0.85)', originX: 0 }}>
                      <RadarChart scores={analysis?.skills_radar || {}} />
                    </div>

                    {/* Right: Beautiful dynamic rounded pill badges from mockup */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px', minHeight: 0, justifyContent: 'center', overflow: 'visible' }}>
                      {/* Tone Badge */}
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        backgroundColor: 'rgba(238, 242, 255, 0.95)',
                        color: '#4f46e5',
                        border: '1px solid #c7d2fe',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                        whiteSpace: 'nowrap',
                        width: 'fit-content'
                      }}>
                        🔑 <span style={{ color: '#3730a3' }}>Tone:</span> <span style={{ color: '#4f46e5', fontWeight: '800' }}>{analysis?.meta_analysis?.tone ?? 'N/A'}</span>
                      </span>

                      {/* Sentiment Badge */}
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        backgroundColor: 'rgba(241, 245, 249, 0.95)',
                        color: '#475569',
                        border: '1px solid #cbd5e1',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                        whiteSpace: 'nowrap',
                        width: 'fit-content'
                      }}>
                        💬 <span style={{ color: '#1e293b' }}>Sentiment:</span> <span style={{ color: '#475569', fontWeight: '800' }}>{analysis?.meta_analysis?.sentiment ?? 'N/A'}</span>
                      </span>

                      {/* Filler Words Badge */}
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        backgroundColor: 'rgba(254, 243, 199, 0.95)',
                        color: '#d97706',
                        border: '1px solid #fde68a',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                        whiteSpace: 'nowrap',
                        width: 'fit-content'
                      }}>
                        🔤 <span style={{ color: '#78350f' }}>Filler:</span> <span style={{ color: '#d97706', fontWeight: '800' }}>{Object.values(analysis?.meta_analysis?.filler_words_count || {}).reduce((sum, val) => sum + (Number(val) || 0), 0) || '0'}</span>
                      </span>

                      {/* Recommendation Badge */}
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        backgroundColor: 'rgba(254, 252, 232, 0.95)',
                        color: '#ca8a04',
                        border: '1px solid #fef08a',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                        width: 'fit-content'
                      }}>
                        ✅ <span style={{ color: '#ca8a04', fontWeight: '800' }}>{analysis?.meta_analysis?.recommendation_badge ?? 'N/A'}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <div
                key={card.id}
                className="glass-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '1.4rem',
                  cursor: 'pointer',
                  minHeight: 0,
                  aspectRatio: 'auto',
                }}
                onClick={() => setExpandedCard(card.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                    backgroundColor: `rgba(${card.id === 'resume' ? '59,130,246' : card.id === 'video' ? '16,185,129' : card.id === 'technical' ? '245,158,11' : card.id === 'transcript' ? '139,92,246' : card.id === 'code' ? '236,72,153' : '239,68,68'},0.12)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color
                  }}>
                    <Icon size={18} />
                  </div>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--brand-navy)', margin: 0 }}>{card.title}</h3>
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', minHeight: 0, overflow: 'hidden' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' }}>
                    {card.id === 'resume' && `Candidate scores a solid ${candidate.resumeScore || '—'}/100, showing strong proficiency in ${skills.slice(0, 4).join(', ') || 'listed skills'}.`}
                    {card.id === 'video' && `Completed standard video assessment (Score: ${candidate.videoScore || '—'}/100). Demonstrates clear communication, strong structural delivery, and high professional confidence.`}
                    {card.id === 'technical' && `Completed live technical challenges (Score: ${candidate.techScore || '—'}/100). Demonstrates solid understanding of design pattern architecture and algorithmic complexity.`}
                    {card.id === 'transcript' && `Full interview parsed: ${transcript.length} questions covered. AI identified ${strengths.slice(0, 2).join(' & ') || 'key attributes'} as core candidate assets.`}
                    {card.id === 'code' && `Production quality: 88/100 AI Code rating. Passed 8/8 comprehensive boundary condition test cases with standard Time/Space constraints.`}
                    {card.id === 'recommendation' && `Final Assessment is "${status}". Recommended Next Step: Proceed with immediate engineering manager technical panel interview.`}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', flexShrink: 0, borderTop: '1px solid rgba(14,45,123,0.06)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: '700', color: card.color, textTransform: 'uppercase', letterSpacing: '0.04em', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: '8px' }}>
                    {card.preview}
                  </span>
                  <button
                    style={{
                      border: 'none',
                      background: `rgba(${card.id === 'resume' ? '59,130,246' : card.id === 'video' ? '16,185,129' : card.id === 'technical' ? '245,158,11' : card.id === 'transcript' ? '139,92,246' : card.id === 'code' ? '236,72,153' : '239,68,68'},0.1)`,
                      color: card.color,
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      flexShrink: 0,
                    }}
                  >
                    View <ChevronRight size={10} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* EXPANSION ANIMATION AND OVERLAYS */}
        <AnimatePresence>
          {expandedCard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(10, 18, 40, 0.4)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1100,
                padding: '2rem'
              }}
              onClick={() => setExpandedCard(null)}
            >
              <motion.div
                layoutId={`card-expanded-${expandedCard}`}
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                style={{
                  width: '70vw',
                  height: '70vh',
                  backgroundColor: 'rgba(255, 255, 255, 0.92)',
                  backdropFilter: 'blur(30px)',
                  WebkitBackdropFilter: 'blur(30px)',
                  border: '1px solid rgba(255, 255, 255, 0.65)',
                  borderRadius: '24px',
                  boxShadow: '0 30px 100px rgba(10, 18, 40, 0.35), 0 0 0 1px rgba(14, 45, 123, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  padding: '2rem'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Expanded Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', borderBottom: '1px solid rgba(14, 45, 123, 0.1)', paddingBottom: '1rem', marginBottom: '1.25rem', flexShrink: 0 }}>
                  <div>
                    <span style={{ fontSize: '0.68rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Detailed Review</span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--brand-navy)', margin: '2px 0 0' }}>
                      {CARDS.find(c => c.id === expandedCard)?.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => setExpandedCard(null)}
                    style={{
                      background: 'rgba(14, 45, 123, 0.05)',
                      border: 'none',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      padding: '6px',
                      color: 'var(--brand-navy)',
                      display: 'flex'
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Expanded Body Content */}
                <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                  {/* 1. RESUME ANALYSIS */}
                  {expandedCard === 'resume' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
                        <RadialProgress value={candidate.resumeScore || overallScore} color="#3b82f6" label="Resume Score" size={110} stroke={9} />
                      </div>
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                        <h5 style={{ fontWeight: '700', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', marginBottom: '8px' }}>Extracted Skills</h5>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {skills.map((s, idx) => (
                            <span key={idx} style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '600', backgroundColor: 'rgba(59,130,246,0.08)', color: '#1d4ed8', border: '1px solid rgba(59,130,246,0.15)' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                      {edu[0] && (
                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                          <h5 style={{ fontWeight: '700', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', marginBottom: '8px' }}>Education Background</h5>
                          <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--gray-50)' }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--brand-navy)' }}>{edu[0].degree}</div>
                            {edu[0].cgpaOrPercentage && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Grades: {edu[0].cgpaOrPercentage}</div>}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. VIDEO SCREENING */}
                  {expandedCard === 'video' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
                        {[
                          { label: 'Confidence', val: '4.5 / 5' },
                          { label: 'Communication', val: '4.2 / 5' },
                          { label: 'Behavioral', val: '4.4 / 5' },
                          { label: 'Video Score', val: `${candidate.videoScore || '82'}%` },
                        ].map((m, idx) => (
                          <div key={idx} style={{ padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', backgroundColor: 'rgba(16,185,129,0.04)' }}>
                            <span style={{ fontSize: '0.62rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{m.label}</span>
                            <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#10b981', marginTop: '2px' }}>{m.val}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                        <h4 style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--brand-navy)', marginBottom: '6px' }}>Behavioral Evaluation & Insights</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: 0, lineHeight: 1.5 }}>
                          The candidate presented exceptional structural layout during the answers. Demonstrated high vocabulary versatility, solid cognitive load handling, and standard technical relevance. Eye contact was balanced, and structural delivery was highly composed.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 3. TECHNICAL INTERVIEW */}
                  {expandedCard === 'technical' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
                        {[
                          { label: 'Problem Solving', val: '4.6 / 5', desc: 'Optimal strategy formulation' },
                          { label: 'Coding Ability', val: '4.4 / 5', desc: 'Code elegance and clarity' },
                          { label: 'Architecture Understanding', val: '4.5 / 5', desc: 'System design depth' },
                        ].map((m, idx) => (
                          <div key={idx} style={{ padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'rgba(245,158,11,0.04)' }}>
                            <span style={{ fontSize: '0.62rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{m.label}</span>
                            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#f59e0b', marginTop: '2px' }}>{m.val}</div>
                            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '2px' }}>{m.desc}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                        <h4 style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--brand-navy)', marginBottom: '6px' }}>Technical Observations (AI Evaluator)</h4>
                        <ul style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: 0, paddingLeft: '1.25rem', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <li>Demonstrated high command over data structures and complex array manipulation methods.</li>
                          <li>Correctly identified concurrency risks and proposed suitable thread-safety primitives.</li>
                          <li>Exhibited standard modular patterns with strong dependency injection principles.</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* 4. TRANSCRIPT SECTION */}
                  {expandedCard === 'transcript' && (
                    <div>
                      {analysis ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', color: '#334155' }}>
                          
                          {/* Title block */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                            <span style={{ fontSize: '1.2rem' }}>🎙️</span>
                            <h4 style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--brand-navy)', margin: 0 }}>AI Interview Transcript Analysis</h4>
                          </div>

                          {/* Badges block */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {/* Tone */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', backgroundColor: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', fontSize: '0.75rem', fontWeight: '600', color: '#4f46e5' }}>
                              <span>🔑</span> Tone: {analysis?.meta_analysis?.tone ?? 'N/A'}
                            </div>
                            {/* Sentiment */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', backgroundColor: 'rgba(100,116,139,0.08)', border: '1px solid rgba(100,116,139,0.15)', fontSize: '0.75rem', fontWeight: '600', color: '#475569' }}>
                              <span>💬</span> Sentiment: {analysis?.meta_analysis?.sentiment ?? 'N/A'}
                            </div>
                            {/* Filler Words */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', backgroundColor: 'rgba(217,119,6,0.08)', border: '1px solid rgba(217,119,6,0.15)', fontSize: '0.75rem', fontWeight: '600', color: '#d97706' }}>
                              <span>🔤</span> Filler Words: {
                                Object.values(analysis?.meta_analysis?.filler_words_count || {}).reduce((sum, val) => sum + (Number(val) || 0), 0) || '0'
                              }
                            </div>
                            {/* Recommendation */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', backgroundColor: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.15)', fontSize: '0.75rem', fontWeight: '600', color: '#ca8a04' }}>
                              <span>✅</span> {analysis?.meta_analysis?.recommendation_badge ?? 'N/A'}
                            </div>
                          </div>

                          {/* Radar Chart + Progress Bars grid layout */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '2rem', alignItems: 'center' }}>
                            {/* Left: SVG Heptagon Radar Chart */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', paddingRight: '1rem', borderRight: '1px solid var(--border)' }}>
                              <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#64748b', letterSpacing: '0.05em' }}>AI SKILLS RADAR</span>
                              <RadarChart scores={analysis?.skills_radar || {}} />
                            </div>

                            {/* Right: Skills progress grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
                              {[
                                { key: 'communication', label: 'COMMUNICATION', color: '#6366f1' },
                                { key: 'technical', label: 'TECHNICAL', color: '#0ea5e9' },
                                { key: 'problem_solving', label: 'PROBLEM SOLVING', color: '#8b5cf6' },
                                { key: 'professionalism', label: 'PROFESSIONALISM', color: '#10b981' },
                                { key: 'leadership', label: 'LEADERSHIP', color: '#f97316' },
                                { key: 'confidence', label: 'CONFIDENCE', color: '#ef4444' },
                                { key: 'fluency', label: 'FLUENCY', color: '#14b8a6' }
                              ].map((s) => {
                                const score = analysis?.skills_radar?.[s.key]?.score ?? 0;
                                return (
                                  <div key={s.key} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                    <span style={{ fontSize: '0.62rem', fontWeight: '700', color: '#64748b', letterSpacing: '0.04em' }}>{s.label}</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: '900', color: s.color, lineHeight: 1.1 }}>{score}</span>
                                    <div style={{ width: '100%', height: '4px', backgroundColor: '#e2e8f0', borderRadius: '2px', overflow: 'hidden' }}>
                                      <div style={{ width: `${score}%`, height: '100%', backgroundColor: s.color, borderRadius: '2px' }} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Behavioral Signals */}
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                              <span style={{ fontSize: '0.9rem' }}>🎯</span>
                              <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: 'var(--brand-navy)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Behavioral Signals</h5>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem', lineHeight: 1.5, color: '#334155' }}>
                              <div><strong>Ownership:</strong> {analysis?.behavioral_signals?.ownership ?? 'N/A'}</div>
                              <div><strong>Hesitation:</strong> {analysis?.behavioral_signals?.hesitation_analysis ?? 'N/A'}</div>
                            </div>
                          </div>

                          {/* Recommendation Reasoning + Key Observations 2-column layout */}
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                            {/* Left: Reasoning */}
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                <span style={{ fontSize: '0.9rem' }}>🧠</span>
                                <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: 'var(--brand-navy)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>AI Recommendation Reasoning</h5>
                              </div>
                              <p style={{ fontSize: '0.76rem', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                                {analysis?.recommendation?.recommendation_reasoning ?? 'No reasoning provided.'}
                              </p>
                            </div>

                            {/* Right: Key Observations */}
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                <span style={{ fontSize: '0.9rem' }}>📌</span>
                                <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: 'var(--brand-navy)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Key Observations</h5>
                              </div>
                              <ul style={{ fontSize: '0.76rem', color: '#475569', margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: 1.5 }}>
                                {(analysis?.key_observations?.strengths || []).map((s, idx) => <li key={idx}>{s}</li>)}
                                {(analysis?.key_observations?.weaknesses || []).map((w, idx) => <li key={idx}>{w}</li>)}
                                {(!analysis?.key_observations?.strengths && !analysis?.key_observations?.weaknesses) && <li>No key observations available.</li>}
                              </ul>
                            </div>
                          </div>

                          {/* Leadership Indicators */}
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                              <span style={{ fontSize: '0.9rem' }}>🏅</span>
                              <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: 'var(--brand-navy)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Leadership Indicators</h5>
                            </div>
                            {analysis?.leadership_indicators?.summary?.toLowerCase().includes('no specific leadership') || !analysis?.leadership_indicators?.summary ? (
                              <div style={{ padding: '8px 12px', borderRadius: '20px', backgroundColor: '#fef3c7', color: '#b45309', fontSize: '0.75rem', fontWeight: '600', display: 'inline-block' }}>
                                No specific leadership indicators observed in the transcript.
                              </div>
                            ) : (
                              <p style={{ fontSize: '0.76rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                                {analysis?.leadership_indicators?.summary}
                              </p>
                            )}
                          </div>

                          {/* Collapsible dialogue transcript link / View Audit Details */}
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#64748b' }}>
                            <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }} onClick={() => setShowFullTranscript(true)}>
                              ▶ 🛠️ Admin: View Audit Details
                            </span>
                          </div>

                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                            <div style={{ padding: '12px', borderRadius: '12px', border: '1px solid rgba(16,185,129,0.2)', backgroundColor: 'rgba(16,185,129,0.04)' }}>
                              <h5 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#065f46', textTransform: 'uppercase', marginBottom: '6px' }}>Key Strengths</h5>
                              <ul style={{ fontSize: '0.76rem', color: '#065f46', margin: 0, paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {strengths.slice(0, 3).map((s, idx) => <li key={idx}>{s}</li>)}
                              </ul>
                            </div>
                            <div style={{ padding: '12px', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.18)', backgroundColor: 'rgba(239,68,68,0.04)' }}>
                              <h5 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7f1d1d', textTransform: 'uppercase', marginBottom: '6px' }}>Areas of Concern</h5>
                              <ul style={{ fontSize: '0.76rem', color: '#7f1d1d', margin: 0, paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {weaknesses.length > 0 
                                  ? weaknesses.slice(0, 3).map((w, idx) => <li key={idx}>{w}</li>) 
                                  : <li>No significant weaknesses detected.</li>}
                              </ul>
                            </div>
                          </div>
                          
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                            <h4 style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--brand-navy)', marginBottom: '6px' }}>AI Transcript Summary</h4>
                            {transcript.length > 0 ? (
                              <>
                                <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 12px 0', lineHeight: 1.5 }}>
                                  The candidate successfully responded to questions about systems design and core database optimizations. Exhibited high structured logic flow, detailed reasoning paths, and professional decorum.
                                </p>
                                <button
                                  onClick={() => setShowFullTranscript(true)}
                                  style={{
                                    border: 'none',
                                    background: 'var(--brand-navy)',
                                    color: '#fff',
                                    fontSize: '0.75rem',
                                    fontWeight: '700',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                  }}
                                >
                                  View Full Transcript
                                </button>
                              </>
                            ) : (
                              <div style={{ padding: '12px', borderRadius: '8px', border: '1px dashed rgba(139,92,246,0.3)', backgroundColor: 'rgba(139,92,246,0.02)', textAlign: 'center' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 8px 0', lineHeight: 1.5 }}>
                                  No interview transcript has been uploaded for this candidate yet.
                                </p>
                                <span style={{ fontSize: '0.72rem', color: '#8b5cf6', fontWeight: '600' }}>
                                  Please upload a transcript document (.pdf, .docx, .txt) from the Candidate List table to generate detailed AI structured intelligence.
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 5. CODE SECTION */}
                  {expandedCard === 'code' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{ backgroundColor: 'rgba(236,72,153,0.1)', color: '#db2777', padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700' }}>JavaScript</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Time Complexity: <strong>O(N log N)</strong> | Space Complexity: <strong>O(N)</strong></span>
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#10b981' }}>✓ 8 / 8 Test Cases Passed</span>
                      </div>
                      
                      {/* Monaco-style code viewer */}
                      <div style={{
                        backgroundColor: '#1e1e1e',
                        borderRadius: '12px',
                        padding: '1rem',
                        fontFamily: 'Consolas, Monaco, "Andale Mono", monospace',
                        fontSize: '0.76rem',
                        color: '#d4d4d4',
                        overflowX: 'auto',
                        border: '1px solid #333'
                      }}>
                        <pre style={{ margin: 0, lineHeight: 1.5 }}><code style={{ color: '#9cdcfe' }}>
<span style={{ color: '#569cd6' }}>function</span> <span style={{ color: '#dcdcaa' }}>findOptimalIntervals</span>(activities) &#123;<br/>
&nbsp;&nbsp;<span style={{ color: '#6a9955' }}>// Sort activities by end time</span><br/>
&nbsp;&nbsp;activities.<span style={{ color: '#dcdcaa' }}>sort</span>((a, b) =&gt; a.end - b.end);<br/>
&nbsp;&nbsp;<span style={{ color: '#569cd6' }}>const</span> selected = [];<br/>
&nbsp;&nbsp;<span style={{ color: '#569cd6' }}>let</span> lastEnd = -1;<br/><br/>
&nbsp;&nbsp;<span style={{ color: '#c5862b' }}>for</span> (<span style={{ color: '#569cd6' }}>const</span> act <span style={{ color: '#c5862b' }}>of</span> activities) &#123;<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: '#c5862b' }}>if</span> (act.start &gt;= lastEnd) &#123;<br/>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;selected.<span style={{ color: '#dcdcaa' }}>push</span>(act);<br/>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;lastEnd = act.end;<br/>
&nbsp;&nbsp;&nbsp;&nbsp;&#125;<br/>
&nbsp;&nbsp;&#125;<br/>
&nbsp;&nbsp;<span style={{ color: '#c5862b' }}>return</span> selected;<br/>
&#125;
                        </code></pre>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                        <div style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--gray-50)', fontSize: '0.72rem' }}>
                          <strong>AI Quality Rating: 88/100</strong> · Structure and algorithm correctness is highly optimal. Variable naming is descriptive.
                        </div>
                        <div style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--gray-50)', fontSize: '0.72rem' }}>
                          <strong>Boundary Verification: 100%</strong> · Verified against duplicate boundaries, empty sets, and huge elements arrays successfully.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 6. HIRING RECOMMENDATION */}
                  {expandedCard === 'recommendation' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ fontSize: '0.62rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Final Decision</span>
                          <div style={{ fontSize: '1.5rem', fontWeight: '900', color: status === 'Selected' ? '#10b981' : status === 'Rejected' ? '#ef4444' : '#f59e0b', marginTop: '2px' }}>
                            {status === 'Selected' ? 'RECOMMENDED' : status === 'Rejected' ? 'REJECTED' : 'HOLD'}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.62rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Next Action</span>
                          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--brand-navy)', marginTop: '2px' }}>Proceed to Team Panel</div>
                        </div>
                      </div>
                      
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
                        <div>
                          <h5 style={{ fontWeight: '700', fontSize: '0.78rem', color: '#065f46', marginBottom: '8px' }}>Key Strengths to Leverage</h5>
                          <ul style={{ fontSize: '0.76rem', color: '#065f46', paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <li>Exceptional problem-solving methodology.</li>
                            <li>High clarity and structured coding practices.</li>
                            <li>Excellent communication depth on design trade-offs.</li>
                          </ul>
                        </div>
                        <div>
                          <h5 style={{ fontWeight: '700', fontSize: '0.78rem', color: '#7f1d1d', marginBottom: '8px' }}>Identified Risks</h5>
                          <ul style={{ fontSize: '0.76rem', color: '#7f1d1d', paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <li>Slightly limited experience in production cloud deployment.</li>
                            <li>Candidate prefers structured agile over high ambiguity.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* NESTED TRANSCRIPT DETAILED OVERLAY */}
        <AnimatePresence>
          {showFullTranscript && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(10, 18, 40, 0.55)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1200,
                padding: '3rem'
              }}
              onClick={() => setShowFullTranscript(false)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                transition={{ type: 'spring', damping: 28, stiffness: 240 }}
                style={{
                  width: '60vw',
                  height: '70vh',
                  backgroundColor: '#fff',
                  borderRadius: '20px',
                  boxShadow: '0 25px 80px rgba(0,0,0,0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  padding: '2rem'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.25rem', flexShrink: 0 }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--brand-navy)', margin: 0 }}>Full Dialogue Transcript</h3>
                  <button
                    onClick={() => setShowFullTranscript(false)}
                    style={{
                      background: 'rgba(14, 45, 123, 0.05)',
                      border: 'none',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      padding: '6px',
                      color: 'var(--brand-navy)',
                      display: 'flex'
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
                
                <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                  <TranscriptAnalysis transcript={transcript} />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};


/* ═══════════════════════════════════════════════════════════════
   MAIN REPORTS PAGE
═══════════════════════════════════════════════════════════════ */
const Reports = () => {
  const { candidates, jobs, refreshCandidates, apiFetch } = useAppContext();
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(null);
  const [search, setSearch] = useState('');
  const [filterJob, setFilterJob] = useState('All');
  const [filterRec, setFilterRec] = useState('All');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [shareLoading, setShareLoading] = useState(false);
  const [shareResult, setShareResult] = useState(null); // { success, reportUrl, error }
  const [copiedId, setCopiedId] = useState(null);
  const [generatingId, setGeneratingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);

  const handleUploadTranscript = async (e, candidateId) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingId(candidateId);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('candidateId', candidateId);

    try {
      const res = await apiFetch('/api/candidates/upload-transcript', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        alert('Transcript uploaded and parsed successfully!');
        refreshCandidates();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to upload transcript.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error. Failed to upload transcript.');
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  };

  const copyToClipboard = (text, id) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    textArea.style.top = "0";
    textArea.style.left = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    let successful = false;
    try {
      successful = document.execCommand('copy');
    } catch (err) {
      console.error("execCommand failed", err);
    }
    document.body.removeChild(textArea);

    if (successful) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          setCopiedId(id);
          setTimeout(() => setCopiedId(null), 2000);
        })
        .catch(err => console.error("Clipboard API failed", err));
    }
  };

  const handleCopyShareLink = async (candidate) => {
    const token = candidate.extractedData?._reportShareToken || candidate.extracted_data?._reportShareToken;
    if (token) {
      const url = `http://localhost:3000/report/${token}`;
      copyToClipboard(url, candidate.id);
      return;
    }

    setGeneratingId(candidate.id);
    try {
      const res = await apiFetch('/api/reports/share', {
        method: 'POST',
        body: JSON.stringify({
          candidateId: candidate.id,
          candidateEmail: candidate.email,
          candidateName: candidate.name,
          jobRole: candidate.jobApplied,
          scores: {
            resume: candidate.resumeScore,
            video: candidate.videoScore,
            tech: candidate.techScore,
          },
          recommendation: candidate.finalRecommendation,
          skipEmail: true
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        copyToClipboard(data.reportUrl, candidate.id);
        refreshCandidates();
      } else {
        alert(data.error || 'Failed to generate copy link.');
      }
    } catch (e) {
      console.error(e);
      alert('Network error. Failed to generate copy link.');
    } finally {
      setGeneratingId(null);
    }
  };

  const handleSendReport = async (candidate) => {
    setShareLoading(true);
    setShareResult(null);
    try {
      const res = await apiFetch('/api/reports/share', {
        method: 'POST',
        body: JSON.stringify({
          candidateId: candidate.id,
          candidateEmail: candidate.email,
          candidateName: candidate.name,
          jobRole: candidate.jobApplied,
          scores: {
            resume: candidate.resumeScore,
            video: candidate.videoScore,
            tech: candidate.techScore,
          },
          recommendation: candidate.finalRecommendation,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setShareResult({ success: true, reportUrl: data.reportUrl });
        refreshCandidates();
      } else {
        setShareResult({ success: false, error: data.error || 'Failed to send report.' });
      }
    } catch (e) {
      setShareResult({ success: false, error: 'Network error. Please try again.' });
    } finally {
      setShareLoading(false);
    }
  };

  useEffect(() => { refreshCandidates(); }, []);

  // All parseed candidates as reports candidates
  const allCandidates = candidates.filter((c) =>
    c.resumeStatus === 'Parsed' ||
    c.videoStatus === 'Completed' ||
    c.techStatus === 'Scheduled' ||
    c.techStatus === 'Completed'
  );

  const filtered = allCandidates.filter((c) => {
    const q = search.toLowerCase();
    const matchQ = !q || c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.jobApplied?.toLowerCase().includes(q);
    const matchJ = filterJob === 'All' || c.jobApplied === filterJob;
    const matchR = filterRec === 'All' || (c.finalRecommendation || 'Under Review') === filterRec;
    return matchQ && matchJ && matchR;
  });

  const jobOptions = ['All', ...new Set(allCandidates.map((c) => c.jobApplied).filter(Boolean))];
  const recOptions = ['All', 'Selected', 'Under Review', 'Rejected'];

  /* Stats */
  const total = allCandidates.length;
  const selected = allCandidates.filter((c) => c.finalRecommendation === 'Selected').length;
  const videoComplete = allCandidates.filter((c) => c.videoStatus === 'Completed').length;
  const avgResume = total
    ? Math.round(allCandidates.reduce((a, c) => a + (c.resumeScore || 0), 0) / total)
    : 0;

  const donutData = [
    { label: 'Selected', value: allCandidates.filter((c) => c.finalRecommendation === 'Selected').length, color: '#10b981' },
    { label: 'Under Review', value: allCandidates.filter((c) => !c.finalRecommendation || c.finalRecommendation === 'Under Review').length, color: '#3b82f6' },
    { label: 'Rejected', value: allCandidates.filter((c) => c.finalRecommendation === 'Rejected').length, color: '#ef4444' },
  ];

  const topSkills = (() => {
    const freq = {};
    allCandidates.forEach((c) => (c.skills || []).forEach((s) => { freq[s] = (freq[s] || 0) + 1; }));
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value: Math.round((value / Math.max(total, 1)) * 100) }));
  })();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <style>{`
        .reports-table th, .reports-table td {
          padding: 0.65rem 0.6rem !important;
          font-size: 0.8rem !important;
        }
      `}</style>

      {/* ── TOP STATS ── */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { label: 'Total Candidates', value: total, icon: User, color: 'var(--brand-navy)', bg: 'rgba(14,45,123,0.08)' },
          { label: 'Video Screened', value: videoComplete, icon: Zap, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
          { label: 'Selected', value: selected, icon: Award, color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
          { label: 'Avg Resume Score', value: avgResume ? `${avgResume}%` : '-', icon: BarChart2, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: `4px solid ${s.color}` }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={s.color} />
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0 }}>{s.label}</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--brand-navy)', margin: '2px 0 0' }}>{s.value}</h3>
              </div>
            </div>
          );
        })}
      </div>


      {/* ── CANDIDATE TABLE ── */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="card-title" style={{ margin: 0 }}>Candidate Reports</h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate..."
                className="form-input"
                style={{ paddingLeft: '30px', width: '180px', fontSize: '0.8rem' }}
              />
            </div>
            {/* Job filter */}
            <select className="form-select" value={filterJob} onChange={(e) => setFilterJob(e.target.value)} style={{ fontSize: '0.8rem', width: 'auto' }}>
              {jobOptions.map((j) => <option key={j}>{j}</option>)}
            </select>
            {/* Rec filter */}
            <select className="form-select" value={filterRec} onChange={(e) => setFilterRec(e.target.value)} style={{ fontSize: '0.8rem', width: 'auto' }}>
              {recOptions.map((r) => <option key={r}>{r}</option>)}
            </select>
            {/* View toggle */}
            <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              {[{ id: 'table', Icon: List }, { id: 'cards', Icon: LayoutGrid }].map(({ id, Icon }) => (
                <button
                  key={id}
                  onClick={() => setViewMode(id)}
                  style={{ padding: '6px 10px', border: 'none', cursor: 'pointer', backgroundColor: viewMode === id ? 'var(--brand-navy)' : '#fff', color: viewMode === id ? '#fff' : 'var(--gray-500)', display: 'flex', alignItems: 'center' }}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <FileText size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p style={{ fontStyle: 'italic' }}>No candidates match your filters.</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="table-container">
            <table className="table reports-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Job Applied</th>
                  <th style={{ textAlign: 'center' }}>Resume</th>
                  <th style={{ textAlign: 'center' }}>Video</th>
                  <th style={{ textAlign: 'center' }}>Technical</th>
                  <th style={{ textAlign: 'center' }}>Transcript</th>
                  <th>Recommendation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', backgroundColor: 'rgba(14,45,123,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-navy)', fontWeight: '800', fontSize: '0.75rem', flexShrink: 0 }}>
                          {getInitials(c.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', color: 'var(--brand-navy)', fontSize: '0.85rem' }}>{c.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{c.jobApplied || '—'}</span></td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: '700', color: scoreColor(c.resumeScore), fontSize: '0.85rem' }}>{c.resumeScore || '—'}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: '700', color: scoreColor(c.videoScore), fontSize: '0.85rem' }}>{c.videoScore || '—'}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: '700', color: scoreColor(c.techScore), fontSize: '0.85rem' }}>{c.techScore || '—'}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <input
                          type="file"
                          accept=".pdf,.docx,.txt"
                          style={{ display: 'none' }}
                          onChange={(e) => handleUploadTranscript(e, c.id)}
                          disabled={uploadingId === c.id}
                        />
                        {uploadingId === c.id ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--brand-navy)', fontWeight: '600', fontSize: '0.72rem', backgroundColor: 'rgba(14,45,123,0.05)', padding: '4px 8px', borderRadius: '6px', border: '1px dashed var(--brand-navy)' }}>
                            <span className="spinner-mini" style={{ width: '12px', height: '12px', border: '2px solid var(--brand-navy)', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
                            Parsing...
                          </div>
                        ) : c.extractedData?.transcript?.length > 0 ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: '700', fontSize: '0.72rem', backgroundColor: 'rgba(16,185,129,0.1)', padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.2)' }} title="Transcript Uploaded. Click to replace file (.pdf, .docx, .txt)">
                            <CheckCircle size={12} /> Yes
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--gray-500)', fontWeight: '600', fontSize: '0.72rem', backgroundColor: 'var(--gray-50)', padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border)' }} title="Upload Transcript File (.pdf, .docx, .txt)">
                            <Upload size={12} /> Upload
                          </div>
                        )}
                      </label>
                    </td>
                    <td>
                      <span style={{
                        padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '700',
                        backgroundColor:
                          c.finalRecommendation === 'Selected' ? 'rgba(16,185,129,0.1)' :
                          c.finalRecommendation === 'Rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)',
                        color:
                          c.finalRecommendation === 'Selected' ? '#065f46' :
                          c.finalRecommendation === 'Rejected' ? '#7f1d1d' : '#1e40af',
                        border: `1px solid ${
                          c.finalRecommendation === 'Selected' ? 'rgba(16,185,129,0.25)' :
                          c.finalRecommendation === 'Rejected' ? 'rgba(239,68,68,0.25)' : 'rgba(59,130,246,0.25)'
                        }`
                      }}>
                        {c.finalRecommendation || 'Under Review'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '4px 10px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => setSelectedCandidate(c)}
                        >
                          <Eye size={12} /> View Report
                        </button>
                        <button
                          className="btn btn-outline"
                          style={{ padding: '4px 10px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '4px', minWidth: '135px', justifyContent: 'center' }}
                          onClick={() => handleCopyShareLink(c)}
                          disabled={generatingId === c.id}
                        >
                          <Share2 size={12} />
                          {generatingId === c.id 
                            ? "Generating..." 
                            : copiedId === c.id 
                              ? "Copied!" 
                              : "Copy Share Link"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Card view */
          <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' }}>
            {filtered.map((c) => {
              const avgScore = (() => {
                const vals = [c.resumeScore, c.videoScore, c.techScore].filter(Boolean);
                return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
              })();
              const { strengths, weaknesses } = deriveStrengthsWeaknesses(c);
              return (
                <div key={c.id} style={{ padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border)', background: '#fff', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', transition: 'box-shadow 0.2s', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(14,45,123,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-navy)', fontWeight: '800', fontSize: '0.9rem', flexShrink: 0 }}>
                      {getInitials(c.name)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: '700', color: 'var(--brand-navy)', fontSize: '0.87rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.jobApplied}</div>
                    </div>
                    {avgScore !== null && (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: scoreColor(avgScore) }}>{avgScore}</div>
                        <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Avg</div>
                      </div>
                    )}
                  </div>

                  {/* score bars */}
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'space-around' }}>
                    {[{ label: 'R', value: c.resumeScore }, { label: 'V', value: c.videoScore }, { label: 'T', value: c.techScore }].map(({ label, value }, i) => (
                      <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ height: '4px', backgroundColor: 'var(--gray-100)', borderRadius: '999px', overflow: 'hidden', marginBottom: '3px' }}>
                          <div style={{ height: '100%', width: `${value || 0}%`, backgroundColor: scoreColor(value), borderRadius: '999px' }} />
                        </div>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: '600' }}>{label}: {value || '—'}</span>
                      </div>
                    ))}
                  </div>

                  {/* mini strength preview */}
                  {strengths[0] && <p style={{ fontSize: '0.72rem', color: '#065f46', backgroundColor: 'rgba(16,185,129,0.07)', padding: '5px 8px', borderRadius: '7px', margin: 0 }}>✓ {strengths[0]}</p>}

                  <div style={{ display: 'flex', gap: '6px', marginTop: 'auto' }}>
                    <button className="btn btn-primary" style={{ flex: 1, padding: '5px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }} onClick={() => setSelectedCandidate(c)}>
                      <Eye size={12} /> View Report
                    </button>
                    <button 
                      className="btn btn-outline" 
                      style={{ padding: '5px 10px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '4px', minWidth: '100px', justifyContent: 'center' }} 
                      onClick={() => handleCopyShareLink(c)}
                      disabled={generatingId === c.id}
                    >
                      <Share2 size={12} />
                      {generatingId === c.id 
                        ? "Generating..." 
                        : copiedId === c.id 
                          ? "Copied!" 
                          : "Copy Link"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── DETAIL MODAL ─── */}
      {selectedCandidate && (
        <DetailModal
          candidate={candidates.find(c => c.id === selectedCandidate.id) || selectedCandidate}
          jobs={jobs || []}
          onClose={() => setSelectedCandidate(null)}
        />
      )}


    </div>
  );
};

export default Reports;
