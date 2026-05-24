import React from 'react'
import { motion } from 'framer-motion'
import { BrainCircuit, Zap, Globe, FileCheck, Shield, MessageSquare } from 'lucide-react'

const FEATURES = [
  { icon: Globe, label: 'Web Search', desc: 'Real-time search across sources' },
  { icon: BrainCircuit, label: 'Multi-Agent AI', desc: '5 specialized agents work together' },
  { icon: FileCheck, label: 'Fact Checking', desc: 'Automated consistency verification' },
  { icon: Shield, label: 'Cited Reports', desc: 'Every claim backed by sources' },
  { icon: Zap, label: 'Streaming', desc: 'Live progress as agents work' },
  { icon: MessageSquare, label: 'Follow-up Q&A', desc: 'Conversational deep dives' },
]

export default function HeroSection() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center px-6 py-12"
    >
      {/* Orb background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, #a78bfa 40%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full opacity-[0.06] animate-pulse-slow"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 60%)' }}
        />
      </div>

      {/* Grid background */}
      <div className="absolute inset-0 bg-grid bg-[length:32px_32px] opacity-30 pointer-events-none" />

      <div className="relative z-10 text-center max-w-2xl">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-iris-500/20 mb-8"
        >
          <div className="w-2 h-2 bg-aurora-cyan rounded-full animate-pulse" />
          <span className="text-xs text-iris-300/70 font-mono tracking-wider uppercase">
            Autonomous Research Intelligence
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-5xl md:text-6xl font-bold mb-4 leading-tight tracking-tight"
          style={{ fontFamily: 'Syne, sans-serif' }}
        >
          <span className="text-white">Research</span>{' '}
          <span className="text-gradient">anything</span>
          <br />
          <span className="text-white/70 text-4xl md:text-5xl">in minutes</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-iris-300/50 text-lg mb-12 leading-relaxed max-w-lg mx-auto"
        >
          ARIA deploys multiple AI agents to search the web, synthesize information, 
          and generate comprehensive reports — all with citations.
        </motion.p>

        {/* Feature grid */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-3 text-left"
        >
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.06 }}
              className="glass rounded-xl p-3.5 border border-iris-500/8 hover:border-iris-500/20 transition-all duration-300 group"
            >
              <f.icon size={16} className="text-iris-400/60 group-hover:text-iris-300 mb-2 transition-colors" />
              <p className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">{f.label}</p>
              <p className="text-xs text-iris-400/40 mt-0.5">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}
