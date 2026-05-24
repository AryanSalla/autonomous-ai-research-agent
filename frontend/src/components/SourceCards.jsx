import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ExternalLink, Globe, ChevronDown, ChevronUp, BookMarked } from 'lucide-react'

function getDomain(url) {
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}

function getFaviconUrl(url) {
  try {
    const domain = new URL(url).hostname
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
  } catch {
    return null
  }
}

function getRelevanceColor(score) {
  if (!score) return 'text-iris-400/40'
  if (score >= 0.8) return 'text-emerald-400'
  if (score >= 0.6) return 'text-aurora-cyan'
  if (score >= 0.4) return 'text-iris-400'
  return 'text-iris-400/50'
}

function SourceCard({ source, index }) {
  const [expanded, setExpanded] = useState(false)
  const favicon = getFaviconUrl(source.url)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="glass rounded-xl border border-iris-500/10 overflow-hidden hover:border-iris-500/25 transition-all duration-200 group"
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Favicon */}
          <div className="w-8 h-8 rounded-lg bg-void-800 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {favicon ? (
              <img
                src={favicon}
                alt=""
                className="w-4 h-4"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            ) : (
              <Globe size={14} className="text-iris-400/40" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-white/85 hover:text-iris-300 transition-colors line-clamp-1 flex items-center gap-1.5 group/link"
              >
                {source.title || getDomain(source.url)}
                <ExternalLink size={11} className="opacity-0 group-hover/link:opacity-60 flex-shrink-0 transition-opacity" />
              </a>

              {source.relevance_score && (
                <span className={`text-xs font-mono flex-shrink-0 ${getRelevanceColor(source.relevance_score)}`}>
                  {Math.round(source.relevance_score * 100)}%
                </span>
              )}
            </div>

            <p className="text-xs text-iris-400/40 mt-0.5 font-mono truncate">
              {getDomain(source.url)}
            </p>

            {source.snippet && (
              <>
                <p className={`text-xs text-iris-300/50 mt-2 leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
                  {source.snippet}
                </p>
                {source.snippet.length > 100 && (
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-xs text-iris-400/40 hover:text-iris-400 mt-1 flex items-center gap-1 transition-colors"
                  >
                    {expanded ? <><ChevronUp size={10} /> Less</> : <><ChevronDown size={10} /> More</>}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function SourceCards({ sources }) {
  const [showAll, setShowAll] = useState(false)
  
  if (!sources || sources.length === 0) return null

  const displayed = showAll ? sources : sources.slice(0, 4)

  return (
    <div className="w-full max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3 flex items-center gap-2"
      >
        <BookMarked size={14} className="text-iris-400/50" />
        <h3 className="text-sm font-medium text-iris-400/60 uppercase tracking-wider font-mono">
          Sources ({sources.length})
        </h3>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <AnimatePresence>
          {displayed.map((source, i) => (
            <SourceCard key={source.url || i} source={source} index={i} />
          ))}
        </AnimatePresence>
      </div>

      {sources.length > 4 && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowAll(!showAll)}
          className="mt-3 w-full py-2.5 rounded-xl border border-iris-500/15 text-xs text-iris-400/50 hover:text-iris-400 hover:border-iris-500/30 transition-all duration-200 font-mono"
        >
          {showAll ? '↑ Show fewer sources' : `↓ Show ${sources.length - 4} more sources`}
        </motion.button>
      )}
    </div>
  )
}
