import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Search, FileText, CheckCircle2, PenLine, Loader2 } from 'lucide-react'

const STAGES = [
  { id: 'planning', label: 'Planning', icon: Brain, color: '#818cf8' },
  { id: 'researching', label: 'Researching', icon: Search, color: '#22d3ee' },
  { id: 'summarizing', label: 'Summarizing', icon: FileText, color: '#a78bfa' },
  { id: 'fact_checking', label: 'Fact Checking', icon: CheckCircle2, color: '#34d399' },
  { id: 'writing', label: 'Writing', icon: PenLine, color: '#fb7185' },
  { id: 'complete', label: 'Complete', icon: CheckCircle2, color: '#34d399' },
]

function getStageIndex(stage) {
  return STAGES.findIndex(s => s.id === stage)
}

export default function ProgressBar({ stage, status, subtasks }) {
  const currentIndex = getStageIndex(stage)
  const isComplete = stage === 'complete'

  return (
    <div className="w-full max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5 border border-iris-500/10"
      >
        {/* Status message */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative">
            {isComplete ? (
              <CheckCircle2 size={18} className="text-emerald-400" />
            ) : (
              <Loader2 size={18} className="text-iris-400 animate-spin" />
            )}
          </div>
          <p className="text-sm text-white/80 font-medium">{status}</p>
        </div>

        {/* Stage pipeline */}
        <div className="flex items-center gap-1 mb-5">
          {STAGES.slice(0, -1).map((s, i) => {
            const Icon = s.icon
            const isDone = currentIndex > i
            const isCurrent = currentIndex === i
            const isPending = currentIndex < i

            return (
              <React.Fragment key={s.id}>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex flex-col items-center gap-1.5 flex-shrink-0"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 ${
                      isDone
                        ? 'bg-emerald-500/20 border border-emerald-500/40'
                        : isCurrent
                        ? 'border animate-pulse-slow'
                        : 'bg-void-800/60 border border-iris-500/10'
                    }`}
                    style={isCurrent ? {
                      borderColor: s.color + '80',
                      backgroundColor: s.color + '15',
                      boxShadow: `0 0 12px ${s.color}30`
                    } : {}}
                  >
                    {isDone ? (
                      <CheckCircle2 size={15} className="text-emerald-400" />
                    ) : (
                      <Icon
                        size={15}
                        style={{ color: isCurrent ? s.color : 'rgba(129,140,248,0.3)' }}
                      />
                    )}
                  </div>
                  <span className={`text-[10px] font-mono hidden sm:block ${
                    isDone ? 'text-emerald-400/70' : isCurrent ? 'text-white/60' : 'text-iris-400/25'
                  }`}>
                    {s.label}
                  </span>
                </motion.div>

                {i < STAGES.length - 2 && (
                  <div className="flex-1 h-px relative overflow-hidden">
                    <div className="absolute inset-0 bg-iris-500/10" />
                    {isDone && (
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 bg-gradient-to-r from-emerald-500/60 to-emerald-400/60 origin-left"
                      />
                    )}
                    {isCurrent && (
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 origin-left"
                        style={{ background: `linear-gradient(90deg, ${s.color}00, ${s.color}80, ${s.color}00)` }}
                      />
                    )}
                  </div>
                )}
              </React.Fragment>
            )
          })}
        </div>

        {/* Subtasks */}
        <AnimatePresence>
          {subtasks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <p className="text-xs text-iris-400/40 uppercase tracking-wider font-mono mb-2">Research Queries</p>
              <div className="space-y-1.5">
                {subtasks.map((task, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-1 h-1 rounded-full bg-iris-400/40" />
                    <span className="text-xs text-iris-300/60">{task}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
