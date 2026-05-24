import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Sparkles, ArrowRight, Zap } from 'lucide-react'

const SUGGESTIONS = [
  "The future of quantum computing and its impact on cryptography",
  "Advances in gene therapy for rare genetic diseases",
  "How large language models are transforming scientific research",
  "The geopolitics of rare earth minerals and global supply chains",
  "Climate tipping points and feedback loops in Earth's systems",
  "Neuroplasticity and modern approaches to treating depression",
]

export default function ResearchInput({ onSubmit, isLoading, disabled }) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [suggestion] = useState(() => SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)])
  const textareaRef = useRef(null)

  const handleSubmit = () => {
    const trimmed = query.trim()
    if (!trimmed || isLoading || disabled) return
    onSubmit(trimmed)
    setQuery('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px'
    }
  }, [query])

  return (
    <div className="w-full max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`relative rounded-2xl transition-all duration-300 ${
          focused 
            ? 'glass-bright glow-iris' 
            : 'glass border border-iris-500/10'
        }`}
      >
        {/* Animated top border */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-iris-500/60 to-transparent rounded-t-2xl" />

        <div className="flex items-start gap-3 p-4">
          <div className={`mt-2 flex-shrink-0 transition-colors duration-200 ${focused ? 'text-iris-400' : 'text-iris-500/40'}`}>
            <Search size={18} />
          </div>

          <textarea
            ref={textareaRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={suggestion}
            disabled={isLoading || disabled}
            rows={1}
            className="flex-1 bg-transparent text-white placeholder-iris-400/30 text-sm leading-relaxed resize-none outline-none py-1 disabled:opacity-50 min-h-[28px]"
            style={{ maxHeight: '200px' }}
          />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            disabled={!query.trim() || isLoading || disabled}
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-iris-600 to-iris-500 hover:from-iris-500 hover:to-aurora-violet text-white text-sm font-medium transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed glow-iris"
          >
            {isLoading ? (
              <>
                <div className="flex gap-1">
                  <span className="typing-dot w-1.5 h-1.5 bg-white rounded-full" />
                  <span className="typing-dot w-1.5 h-1.5 bg-white rounded-full" />
                  <span className="typing-dot w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </>
            ) : (
              <>
                <Zap size={14} />
                Research
                <ArrowRight size={14} />
              </>
            )}
          </motion.button>
        </div>

        <div className="px-12 pb-3">
          <p className="text-xs text-iris-400/30 font-mono">
            Press Enter to research · Shift+Enter for new line
          </p>
        </div>
      </motion.div>

      {/* Quick chips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap gap-2 mt-4 justify-center"
      >
        {['AI & Machine Learning', 'Climate Science', 'Biotechnology', 'Space Exploration', 'Economics'].map((topic) => (
          <button
            key={topic}
            onClick={() => setQuery(topic)}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-full text-xs text-iris-400/60 border border-iris-500/15 hover:border-iris-500/40 hover:text-iris-300 hover:bg-iris-500/8 transition-all duration-200 disabled:opacity-30"
          >
            {topic}
          </button>
        ))}
      </motion.div>
    </div>
  )
}
