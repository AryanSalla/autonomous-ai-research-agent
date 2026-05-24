import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, ArrowRight, Loader2 } from 'lucide-react'

const FOLLOW_UP_SUGGESTIONS = [
  "What are the main challenges?",
  "Can you elaborate on the economic impact?",
  "What are the future predictions?",
  "Who are the key players in this space?",
  "What are the ethical implications?",
]

export default function FollowUpInput({ onSubmit, isLoading }) {
  const [question, setQuestion] = useState('')

  const handleSubmit = () => {
    const trimmed = question.trim()
    if (!trimmed || isLoading) return
    onSubmit(trimmed)
    setQuestion('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto"
    >
      <div className="flex items-center gap-2 mb-3">
        <MessageCircle size={14} className="text-iris-400/50" />
        <span className="text-xs text-iris-400/50 uppercase tracking-wider font-mono">Ask a follow-up</span>
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {FOLLOW_UP_SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setQuestion(s)}
            disabled={isLoading}
            className="px-2.5 py-1 text-xs rounded-lg border border-iris-500/15 text-iris-400/50 hover:text-iris-300 hover:border-iris-500/30 hover:bg-iris-500/8 transition-all duration-200 disabled:opacity-30"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything about this research..."
          disabled={isLoading}
          className="flex-1 glass rounded-xl px-4 py-3 text-sm text-white placeholder-iris-400/30 outline-none border border-iris-500/10 focus:border-iris-500/30 transition-all disabled:opacity-50"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSubmit}
          disabled={!question.trim() || isLoading}
          className="px-4 py-3 rounded-xl bg-iris-500/20 border border-iris-500/30 hover:bg-iris-500/30 text-iris-300 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ArrowRight size={16} />
          )}
        </motion.button>
      </div>
    </motion.div>
  )
}
