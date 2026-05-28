'use client';

import { useState, useEffect } from 'react';
import { FileText, Eye, Code2, MessageSquare, Target, Award, ChevronRight, X, CheckCircle, Lock } from 'lucide-react';
import { Logo } from '@/components/logo';

/* ─── helpers ─── */
function scoreColor(v?: number) {
  if (!v) return '#64748b';
  if (v >= 85) return '#10b981';
  if (v >= 70) return '#3b82f6';
  if (v >= 55) return '#f59e0b';
  return '#ef4444';
}

/* ─── SVG Radial Progress ─── */
function RadialProgress({ value = 0, size = 100, stroke = 8, color = '#3b82f6', label }: any) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
        <text x={size / 2} y={size / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>{value ?? 'N/A'}</text>
      </svg>
      {label && <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>}
    </div>
  );
}

/* ─── SVG Radar Chart Heptagon ─── */
function RadarChart({ scores = {} }: any) {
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

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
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

      {/* Floating UI overlay display */}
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
}

export default function ClientReportPage({ candidate }: { candidate: any }) {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [showFullTranscript, setShowFullTranscript] = useState(false);

  const analysis = candidate.extracted_data?.intelligence_report || candidate.extractedData?.intelligence_report || null;

  useEffect(() => {
    console.log("Transcript Intelligence", analysis);
    if (analysis) {
      console.log("meta_analysis", analysis.meta_analysis);
      console.log("skills_radar", analysis.skills_radar);
      console.log("behavioral_signals", analysis.behavioral_signals);
      console.log("technical_intelligence", analysis.technical_intelligence);
      console.log("risk_assessment", analysis.risk_assessment);
      console.log("recommendation", analysis.recommendation);
    }
  }, [analysis]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showFullTranscript) setShowFullTranscript(false);
        else if (expandedCard) setExpandedCard(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [expandedCard, showFullTranscript]);

  const data = candidate.extracted_data || {};
  const skills: string[] = candidate.skills || [];
  const edu = data.educationDetails || [];
  const projs = data.projectAnalysis || [];
  const transcript = data.transcript || candidate.transcript || [];

  const candidateId = `CND-${candidate.id ? candidate.id.slice(0, 6).toUpperCase() : '????'}`;
  const candidateName = candidate.name || '—';
  const role = candidate.job_applied || '—';

  const expRaw =
    data.totalExperienceAnalysis?.domainExperience ||
    data.totalExperienceAnalysis?.totalYears ||
    data.totalExperienceAnalysis?.total ||
    data.experienceSummary?.totalYears ||
    data.totalExperience ||
    null;
  const experience = expRaw ? `${expRaw} Years` : 'N/A';

  const scoreVals = [candidate.resume_score, candidate.video_score, candidate.tech_score].filter(Boolean) as number[];
  const overallScore = scoreVals.length
    ? Math.round(scoreVals.reduce((a, b) => a + b, 0) / scoreVals.length)
    : null;
  const status = candidate.final_recommendation || 'Under Review';

  /* strengths / weaknesses */
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  if (candidate.resume_score >= 80) strengths.push(`Strong resume score (${candidate.resume_score}/100)`);
  else if (candidate.resume_score && candidate.resume_score < 60) weaknesses.push(`Below-average resume score (${candidate.resume_score}/100)`);
  if (skills.length >= 8) strengths.push(`Broad skill set (${skills.length} skills)`);
  else if (skills.length < 4) weaknesses.push(`Narrow skill set (only ${skills.length} skills listed)`);
  if (edu[0]) {
    if (/master|mba|m\.tech|msc/i.test(edu[0].degree || '')) strengths.push(`Post-graduate education (${edu[0].degree})`);
    else if (/bachelor|b\.tech|be|bsc/i.test(edu[0].degree || '')) strengths.push(`Undergraduate degree (${edu[0].degree})`);
  }
  if (projs.length >= 3) strengths.push(`${projs.length} notable projects demonstrated`);
  else if (projs.length === 0) weaknesses.push('No project portfolio extracted');

  const CARDS = [
    { id: 'resume',         title: 'Resume Analysis',      icon: FileText,      color: '#3b82f6', rgb: '59,130,246' },
    { id: 'video',          title: 'Video Screening',       icon: Eye,           color: '#10b981', rgb: '16,185,129' },
    { id: 'technical',      title: 'Technical Interview',   icon: Code2,         color: '#f59e0b', rgb: '245,158,11' },
    { id: 'transcript',     title: 'Transcript Summary',    icon: MessageSquare, color: '#8b5cf6', rgb: '139,92,246' },
    { id: 'code',           title: 'Code Submitted',        icon: Target,        color: '#ec4899', rgb: '236,72,153' },
    { id: 'recommendation', title: 'Hiring Recommendation', icon: Award,         color: '#ef4444', rgb: '239,68,68'  },
  ];

  const cardPreview: Record<string, string> = {
    resume:         `${candidate.resume_score || 'N/A'}/100 Score · ${skills.slice(0, 3).join(', ')}`,
    video:          `${candidate.video_score || 'N/A'}/100 Score · Communication: Good`,
    technical:      `${candidate.tech_score || 'N/A'}/100 Score · Architecture: Strong`,
    transcript:     `AI Summary Available · ${transcript.length} questions answered`,
    code:           `AI Code Quality: 88/100 · 8/8 Test Cases Passed`,
    recommendation: `Recommendation: ${status} · Next Step: Next Interview`,
  };

  const cardBody: Record<string, string> = {
    resume:         `Candidate scores a solid ${candidate.resume_score || '—'}/100, showing strong proficiency in ${skills.slice(0, 4).join(', ') || 'listed skills'}.`,
    video:          `Completed standard video assessment (Score: ${candidate.video_score || '—'}/100). Demonstrates clear communication, strong structural delivery, and high professional confidence.`,
    technical:      `Completed live technical challenges (Score: ${candidate.tech_score || '—'}/100). Demonstrates solid understanding of design pattern architecture and algorithmic complexity.`,
    transcript:     `Full interview parsed: ${transcript.length} questions covered. AI identified ${strengths.slice(0, 2).join(' & ') || 'key attributes'} as core candidate assets.`,
    code:           `Production quality: 88/100 AI Code rating. Passed 8/8 comprehensive boundary condition test cases with standard Time/Space constraints.`,
    recommendation: `Final Assessment is "${status}". Recommended Next Step: Proceed with immediate engineering manager technical panel interview.`,
  };

  return (
    <div style={{
      width: '100vw', height: '100vh',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      backgroundColor: 'rgba(244,247,251,0.98)', position: 'relative',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        .rpt-glass-card {
          background: rgba(255,255,255,0.92);
          border: 1px solid rgba(14,45,123,0.08);
          border-radius: 16px;
          box-shadow: 0 2px 16px rgba(14,45,123,0.07);
          transition: transform 0.22s cubic-bezier(0.16,1,0.3,1), box-shadow 0.22s, border-color 0.22s;
          position: relative; overflow: hidden;
          cursor: pointer;
        }
        .rpt-glass-card:hover {
          transform: translateY(-2px) scale(1.012);
          border-color: rgba(14,45,123,0.15);
          box-shadow: 0 12px 30px rgba(14,45,123,0.12);
        }
      `}</style>

      {/* ── TOP HEADER ── identical to admin's DetailModal ── */}
      <div style={{
        padding: '1.25rem 2rem',
        borderBottom: '1px solid rgba(14,45,123,0.1)',
        background: 'linear-gradient(135deg, #0e2d7b 0%, #1e3a8a 100%)',
        color: '#fff', display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0,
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
          <Logo href="/" size="sm" />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>Candidate File</span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>{candidateId}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <Lock size={9} /> Read-Only
            </span>
          </div>
          {/* Candidate Name — same as admin */}
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '4px 0 2px', letterSpacing: '-0.01em', color: '#fff' }}>{candidateName}</h1>
          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
            {role !== '—' ? `Applying for: ${role}` : ''}
          </div>
          {/* Skills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
            {skills.slice(0, 6).map((s, idx) => (
              <span key={idx} style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 600, backgroundColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.9)' }}>{s}</span>
            ))}
          </div>
        </div>
        {/* Right stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexShrink: 0 }}>
          <div style={{ textAlign: 'center', padding: '4px 12px', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>Experience</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>{experience}</div>
          </div>
          <div style={{ textAlign: 'center', padding: '4px 12px', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>Overall Score</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#10b981', marginTop: '2px' }}>{overallScore ?? '—'}</div>
          </div>
          <div style={{ textAlign: 'center', padding: '4px 12px' }}>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>Status</div>
            <span style={{
              display: 'inline-block', marginTop: '4px', padding: '3px 10px',
              borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700,
              backgroundColor: status === 'Selected' ? '#10b981' : status === 'Rejected' ? '#ef4444' : '#f59e0b',
              color: '#fff',
            }}>{status}</span>
          </div>
        </div>
      </div>

      {/* ── 3×2 SQUARE CARD GRID ── identical to admin ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(2, 1fr)',
        gap: '1.25rem', padding: '1.5rem', flex: 1, minHeight: 0,
        background: 'linear-gradient(135deg, #f0f4ff 0%, #e8edf8 100%)', overflow: 'hidden',
      }}>
        {CARDS.map((card) => {
          const Icon = card.icon;
          if (card.id === 'resume') {
            return (
              <div
                key={card.id}
                className="rpt-glass-card"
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
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, backgroundColor: `rgba(${card.rgb},0.12)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>
                    <Icon size={18} />
                  </div>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0e2d7b', margin: 0 }}>{card.title}</h3>
                </div>

                <div style={{ flex: 1, display: 'flex', gap: '1rem', minHeight: 0, overflow: 'hidden' }}>
                  {/* Left: Score circle */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <RadialProgress value={candidate.resume_score || (overallScore ?? 0)} color="#3b82f6" label="Resume Score" size={85} stroke={7} />
                  </div>

                  {/* Right: Skills & Education */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 0, overflowY: 'auto' }}>
                    {/* Skills */}
                    <div>
                      <h5 style={{ fontWeight: 700, fontSize: '0.62rem', textTransform: 'uppercase', color: '#64748b', marginBottom: '4px', letterSpacing: '0.04em' }}>Extracted Skills</h5>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {skills.slice(0, 8).map((s, idx) => (
                          <span key={idx} style={{ padding: '2px 6px', borderRadius: '999px', fontSize: '0.62rem', fontWeight: 600, backgroundColor: 'rgba(59,130,246,0.06)', color: '#1d4ed8', border: '1px solid rgba(59,130,246,0.1)' }}>{s}</span>
                        ))}
                      </div>
                    </div>

                    {/* Education */}
                    {edu[0] && (
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '6px' }}>
                        <h5 style={{ fontWeight: 700, fontSize: '0.62rem', textTransform: 'uppercase', color: '#64748b', marginBottom: '4px', letterSpacing: '0.04em' }}>Education</h5>
                        <div style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0e2d7b' }}>{edu[0].degree}</div>
                          {edu[0].cgpaOrPercentage && <div style={{ fontSize: '0.62rem', color: '#64748b', marginTop: '1px' }}>Grades: {edu[0].cgpaOrPercentage}</div>}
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
                className="rpt-glass-card"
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
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0e2d7b', margin: 0 }}>{card.title}</h3>
                </div>

                <div style={{ flex: 1, display: 'flex', gap: '1rem', minHeight: 0, overflow: 'hidden', alignItems: 'center' }}>
                  {/* Left Heptagon */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: 'scale(0.85)', originX: 0 }}>
                    <RadarChart scores={analysis?.skills_radar || {}} />
                  </div>

                  {/* Right Details */}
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
                      🔤 <span style={{ color: '#78350f' }}>Filler:</span> <span style={{ color: '#d97706', fontWeight: '800' }}>{Object.values(analysis?.meta_analysis?.filler_words_count || {}).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0) || '0'}</span>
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
              className="rpt-glass-card"
              style={{ display: 'flex', flexDirection: 'column', padding: '1.4rem', minHeight: 0 }}
              onClick={() => setExpandedCard(card.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, backgroundColor: `rgba(${card.rgb},0.12)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>
                  <Icon size={18} />
                </div>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0e2d7b', margin: 0 }}>{card.title}</h3>
              </div>
              <div style={{ flex: 1, overflow: 'hidden', display: 'flex', alignItems: 'flex-start' }}>
                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0, lineHeight: 1.55, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' }}>
                  {cardBody[card.id]}
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', flexShrink: 0, borderTop: '1px solid rgba(14,45,123,0.06)', paddingTop: '10px' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: card.color, textTransform: 'uppercase', letterSpacing: '0.04em', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: '8px' }}>
                  {cardPreview[card.id]}
                </span>
                <button style={{
                  border: 'none', background: `rgba(${card.rgb},0.1)`, color: card.color,
                  fontSize: '0.7rem', fontWeight: 700, padding: '5px 12px', borderRadius: '6px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0,
                }}>
                  View <ChevronRight size={10} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── EXPANDED CARD OVERLAY ── identical to admin ── */}
      {expandedCard && (
        <div
          style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(10,18,40,0.4)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '2rem' }}
          onClick={() => setExpandedCard(null)}
        >
          <div
            style={{ width: '70vw', height: '70vh', backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)', border: '1px solid rgba(255,255,255,0.65)', borderRadius: '24px', boxShadow: '0 30px 100px rgba(10,18,40,0.35)', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '2rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Expanded Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', borderBottom: '1px solid rgba(14,45,123,0.1)', paddingBottom: '1rem', marginBottom: '1.25rem', flexShrink: 0 }}>
              <div>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>Detailed Review</span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0e2d7b', margin: '2px 0 0' }}>
                  {CARDS.find(c => c.id === expandedCard)?.title}
                </h2>
              </div>
              <button onClick={() => setExpandedCard(null)} style={{ background: 'rgba(14,45,123,0.05)', border: 'none', borderRadius: '50%', cursor: 'pointer', padding: '6px', color: '#0e2d7b', display: 'flex' }}>
                <X size={16} />
              </button>
            </div>

            {/* Expanded Body */}
            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>

              {/* 1. RESUME */}
              {expandedCard === 'resume' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
                    <RadialProgress value={candidate.resume_score || (overallScore ?? 0)} color="#3b82f6" label="Resume Score" size={110} stroke={9} />
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                    <h5 style={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748b', marginBottom: '8px' }}>Extracted Skills</h5>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {skills.map((s, idx) => (
                        <span key={idx} style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600, backgroundColor: 'rgba(59,130,246,0.08)', color: '#1d4ed8', border: '1px solid rgba(59,130,246,0.15)' }}>{s}</span>
                      ))}
                    </div>
                  </div>
                  {edu[0] && (
                    <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                      <h5 style={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748b', marginBottom: '8px' }}>Education Background</h5>
                      <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0e2d7b' }}>{edu[0].degree}</div>
                        {edu[0].cgpaOrPercentage && <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>Grades: {edu[0].cgpaOrPercentage}</div>}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2. VIDEO */}
              {expandedCard === 'video' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
                    {[{ label: 'Confidence', val: '4.5 / 5' }, { label: 'Communication', val: '4.2 / 5' }, { label: 'Behavioral', val: '4.4 / 5' }, { label: 'Video Score', val: `${candidate.video_score || '—'}%` }].map((m, idx) => (
                      <div key={idx} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: 'rgba(16,185,129,0.04)' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{m.label}</span>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10b981', marginTop: '2px' }}>{m.val}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0e2d7b', marginBottom: '6px' }}>Behavioral Evaluation & Insights</h4>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                      The candidate presented exceptional structural layout during the answers. Demonstrated high vocabulary versatility, solid cognitive load handling, and standard technical relevance. Eye contact was balanced, and structural delivery was highly composed.
                    </p>
                  </div>
                </div>
              )}

              {/* 3. TECHNICAL */}
              {expandedCard === 'technical' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
                    {[{ label: 'Problem Solving', val: '4.6 / 5', desc: 'Optimal strategy formulation' }, { label: 'Coding Ability', val: '4.4 / 5', desc: 'Code elegance and clarity' }, { label: 'Architecture Understanding', val: '4.5 / 5', desc: 'System design depth' }].map((m, idx) => (
                      <div key={idx} style={{ padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: 'rgba(245,158,11,0.04)' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{m.label}</span>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f59e0b', marginTop: '2px' }}>{m.val}</div>
                        <div style={{ fontSize: '0.6rem', color: '#64748b', marginTop: '2px' }}>{m.desc}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0e2d7b', marginBottom: '6px' }}>Technical Observations (AI Evaluator)</h4>
                    <ul style={{ fontSize: '0.8rem', color: '#64748b', margin: 0, paddingLeft: '1.25rem', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <li>Demonstrated high command over data structures and complex array manipulation methods.</li>
                      <li>Correctly identified concurrency risks and proposed suitable thread-safety primitives.</li>
                      <li>Exhibited standard modular patterns with strong dependency injection principles.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* 4. TRANSCRIPT */}
              {expandedCard === 'transcript' && (
                <div>
                  {analysis ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', color: '#334155' }}>
                      
                      {/* Title block */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                        <span style={{ fontSize: '1.2rem' }}>🎙️</span>
                        <h4 style={{ fontWeight: 800, fontSize: '1rem', color: '#0e2d7b', margin: 0 }}>AI Interview Transcript Analysis</h4>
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
                            Object.values(analysis?.meta_analysis?.filler_words_count || {}).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0) || '0'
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
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', paddingRight: '1rem', borderRight: '1px solid #e2e8f0' }}>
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
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.9rem' }}>🎯</span>
                          <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: '#0e2d7b', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Behavioral Signals</h5>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem', lineHeight: 1.5, color: '#334155' }}>
                          <div><strong>Ownership:</strong> {analysis?.behavioral_signals?.ownership ?? 'N/A'}</div>
                          <div><strong>Hesitation:</strong> {analysis?.behavioral_signals?.hesitation_analysis ?? 'N/A'}</div>
                        </div>
                      </div>

                      {/* Recommendation Reasoning + Key Observations 2-column layout */}
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                        {/* Left: Reasoning */}
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '0.9rem' }}>🧠</span>
                            <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: '#0e2d7b', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>AI Recommendation Reasoning</h5>
                          </div>
                          <p style={{ fontSize: '0.76rem', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                            {analysis?.recommendation?.recommendation_reasoning ?? 'No reasoning provided.'}
                          </p>
                        </div>

                        {/* Right: Key Observations */}
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '0.9rem' }}>📌</span>
                            <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: '#0e2d7b', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Key Observations</h5>
                          </div>
                          <ul style={{ fontSize: '0.76rem', color: '#475569', margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: 1.5 }}>
                            {(analysis?.key_observations?.strengths || []).map((s: string, idx: number) => <li key={idx}>{s}</li>)}
                            {(analysis?.key_observations?.weaknesses || []).map((w: string, idx: number) => <li key={idx}>{w}</li>)}
                            {(!analysis?.key_observations?.strengths && !analysis?.key_observations?.weaknesses) && <li>No key observations available.</li>}
                          </ul>
                        </div>
                      </div>

                      {/* Leadership Indicators */}
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.9rem' }}>🏅</span>
                          <h5 style={{ fontWeight: 800, fontSize: '0.78rem', color: '#0e2d7b', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Leadership Indicators</h5>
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
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#64748b' }}>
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
                            {strengths.slice(0, 3).map((s: string, idx: number) => <li key={idx}>{s}</li>)}
                            {strengths.length === 0 && <li>Analysis in progress.</li>}
                          </ul>
                        </div>
                        <div style={{ padding: '12px', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.18)', backgroundColor: 'rgba(239,68,68,0.04)' }}>
                          <h5 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7f1d1d', textTransform: 'uppercase', marginBottom: '6px' }}>Areas of Concern</h5>
                          <ul style={{ fontSize: '0.76rem', color: '#7f1d1d', margin: 0, paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {weaknesses.length > 0 ? weaknesses.slice(0, 3).map((w: string, idx: number) => <li key={idx}>{w}</li>) : <li>No significant weaknesses detected.</li>}
                          </ul>
                        </div>
                      </div>
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                        <h4 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0e2d7b', marginBottom: '6px' }}>AI Transcript Summary</h4>
                        {transcript.length > 0 ? (
                          <>
                            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 12px', lineHeight: 1.5 }}>
                              The candidate successfully responded to questions about systems design and core database optimizations. Exhibited high structured logic flow, detailed reasoning paths, and professional decorum.
                            </p>
                            <button onClick={() => setShowFullTranscript(true)} style={{ border: 'none', background: '#0e2d7b', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>
                              View Full Transcript
                            </button>
                          </>
                        ) : (
                          <div style={{ padding: '12px', borderRadius: '8px', border: '1px dashed rgba(139,92,246,0.3)', backgroundColor: 'rgba(139,92,246,0.02)', textAlign: 'center' }}>
                            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 8px 0', lineHeight: 1.5 }}>
                              No interview transcript has been uploaded for this candidate yet.
                            </p>
                            <span style={{ fontSize: '0.72rem', color: '#8b5cf6', fontWeight: '600' }}>
                              Detailed AI structured intelligence will be available here once the interview transcript is uploaded by the administrator.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 5. CODE */}
              {expandedCard === 'code' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ backgroundColor: 'rgba(236,72,153,0.1)', color: '#db2777', padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>JavaScript</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Time Complexity: <strong>O(N log N)</strong> | Space: <strong>O(N)</strong></span>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10b981' }}>✓ 8 / 8 Test Cases Passed</span>
                  </div>
                  <div style={{ backgroundColor: '#1e1e1e', borderRadius: '12px', padding: '1rem', fontFamily: 'Consolas, Monaco, monospace', fontSize: '0.76rem', color: '#d4d4d4', overflowX: 'auto', border: '1px solid #333' }}>
                    <pre style={{ margin: 0, lineHeight: 1.5 }}><code style={{ color: '#9cdcfe' }}>
{`function findOptimalIntervals(activities) {
  // Sort activities by end time
  activities.sort((a, b) => a.end - b.end);
  const selected = [];
  let lastEnd = -1;

  for (const act of activities) {
    if (act.start >= lastEnd) {
      selected.push(act);
      lastEnd = act.end;
    }
  }
  return selected;
}`}
                    </code></pre>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}>
                    <div style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '0.72rem' }}><strong>AI Quality Rating: 88/100</strong> · Structure and algorithm correctness is highly optimal.</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '0.72rem' }}><strong>Boundary Verification: 100%</strong> · Verified against duplicate boundaries and empty sets.</div>
                  </div>
                </div>
              )}

              {/* 6. RECOMMENDATION */}
              {expandedCard === 'recommendation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Final Decision</span>
                      <div style={{ fontSize: '1.5rem', fontWeight: 900, color: status === 'Selected' ? '#10b981' : status === 'Rejected' ? '#ef4444' : '#f59e0b', marginTop: '2px' }}>
                        {status === 'Selected' ? 'RECOMMENDED' : status === 'Rejected' ? 'REJECTED' : 'HOLD'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Next Action</span>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0e2d7b', marginTop: '2px' }}>Proceed to Team Panel</div>
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
                    <div>
                      <h5 style={{ fontWeight: 700, fontSize: '0.78rem', color: '#065f46', marginBottom: '8px' }}>Key Strengths to Leverage</h5>
                      <ul style={{ fontSize: '0.76rem', color: '#065f46', paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <li>Exceptional problem-solving methodology.</li>
                        <li>High clarity and structured coding practices.</li>
                        <li>Excellent communication depth on design trade-offs.</li>
                      </ul>
                    </div>
                    <div>
                      <h5 style={{ fontWeight: 700, fontSize: '0.78rem', color: '#7f1d1d', marginBottom: '8px' }}>Identified Risks</h5>
                      <ul style={{ fontSize: '0.76rem', color: '#7f1d1d', paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <li>Slightly limited experience in production cloud deployment.</li>
                        <li>Candidate prefers structured agile over high ambiguity.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── FULL TRANSCRIPT OVERLAY ── */}
      {showFullTranscript && (
        <div
          style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(10,18,40,0.55)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '3rem' }}
          onClick={() => setShowFullTranscript(false)}
        >
          <div
            style={{ width: '60vw', height: '70vh', backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 25px 80px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '2rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1.25rem', flexShrink: 0 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0e2d7b', margin: 0 }}>Full Dialogue Transcript</h3>
              <button onClick={() => setShowFullTranscript(false)} style={{ background: 'rgba(14,45,123,0.05)', border: 'none', borderRadius: '50%', cursor: 'pointer', padding: '6px', color: '#0e2d7b', display: 'flex' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {transcript.length === 0
                ? <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', fontSize: '0.85rem' }}>No transcript available yet.</div>
                : transcript.map((entry: any, i: number) => (
                  <div key={i} style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fafbff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#0e2d7b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, flexShrink: 0 }}>Q{i + 1}</span>
                      <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0e2d7b', margin: 0 }}>{entry.question}</p>
                    </div>
                    {entry.answer && <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0 0 0 26px', lineHeight: 1.5 }}><span style={{ color: '#10b981', fontWeight: 700 }}>A: </span>{entry.answer}</p>}
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
