import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchSessions, deleteSession } from '../api/client'
import { formatDistanceToNow } from 'date-fns'
import { 
  BrainCircuit, 
  History, 
  Trash2, 
  ChevronRight,
  Plus,
  Loader2,
  Sparkles,
  BookOpen,
  X
} from 'lucide-react'

export default function Sidebar({ currentSessionId, onSelectSession, onNewResearch, isOpen, onClose }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const loadSessions = async () => {
    setLoading(true)
    try {
      const data = await fetchSessions()
      setSessions(data)
    } catch (e) {
      console.error('Failed to load sessions:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSessions()
  }, [currentSessionId])

  const handleDelete = async (e, sessionId) => {
    e.stopPropagation()
    setDeletingId(sessionId)
    try {
      await deleteSession(sessionId)
      setSessions(prev => prev.filter(s => s.id !== sessionId))
    } catch (e) {
      console.error('Failed to delete:', e)
    } finally {
      setDeletingId(null)
    }
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-iris-500/10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-iris-500 to-aurora-violet flex items-center justify-center glow-iris">
              <BrainCircuit size={18} className="text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-aurora-cyan rounded-full border-2 border-void-950 animate-pulse-slow" />
          </div>
          <div>
            <h1 className="font-display font-700 text-white text-base tracking-tight" style={{fontFamily: 'Syne, sans-serif', fontWeight: 700}}>ARIA</h1>
            <p className="text-xs text-iris-400/60 font-mono">Research Agent</p>
          </div>
        </div>
      </div>

      {/* New Research */}
      <div className="px-4 py-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNewResearch}
          className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gradient-to-r from-iris-600 to-iris-500 hover:from-iris-500 hover:to-aurora-violet text-white font-medium text-sm transition-all duration-300 glow-iris"
        >
          <Plus size={16} />
          New Research
          <Sparkles size={13} className="ml-auto opacity-70" />
        </motion.button>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="flex items-center gap-2 px-2 mb-3">
          <History size={13} className="text-iris-400/50" />
          <span className="text-xs text-iris-400/50 uppercase tracking-wider font-mono">History</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 size={20} className="text-iris-400 animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-10 px-4">
            <BookOpen size={32} className="text-iris-400/20 mx-auto mb-3" />
            <p className="text-sm text-iris-400/40">No research sessions yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            <AnimatePresence>
              {sessions.map((session, i) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => onSelectSession(session)}
                  className={`group relative flex items-start gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
                    currentSessionId === session.id
                      ? 'bg-iris-500/15 border border-iris-500/30'
                      : 'hover:bg-void-800/60 border border-transparent'
                  }`}
                >
                  <div className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    currentSessionId === session.id ? 'bg-aurora-cyan' : 'bg-iris-500/40'
                  }`} />

                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/80 truncate leading-snug">{session.topic}</p>
                    <p className="text-xs text-iris-400/40 mt-0.5">
                      {formatDistanceToNow(new Date(session.updated_at), { addSuffix: true })}
                    </p>
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 text-red-400/60 hover:text-red-400 transition-all flex-shrink-0"
                  >
                    {deletingId === session.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Trash2 size={12} />
                    )}
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-iris-500/10">
        <p className="text-xs text-iris-400/30 text-center font-mono">
          Powered by Groq × Tavily
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-72 flex-shrink-0 h-full bg-void-900/90 border-r border-iris-500/10">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-72 z-50 bg-void-900 border-r border-iris-500/10"
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-iris-500/10 text-iris-400"
              >
                <X size={16} />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
