import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster, toast } from 'react-hot-toast'
import { Menu } from 'lucide-react'

import Sidebar from './components/Sidebar'
import HeroSection from './components/HeroSection'
import ResearchInput from './components/ResearchInput'
import ProgressBar from './components/ProgressBar'
import SourceCards from './components/SourceCards'
import ReportViewer from './components/ReportViewer'
import FollowUpInput from './components/FollowUpInput'
import { useResearch } from './hooks/useResearch'
import { fetchSession } from './api/client'

export default function App() {
  const [topic, setTopic] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const reportRef = useRef(null)

  const {
    sessionId,
    stage,
    status,
    subtasks,
    sources,
    report,
    error,
    isLoading,
    metadata,
    startResearch,
    sendFollowUp,
    reset,
    setSessionId,
    setReport,
    setSources,
    setStage,
  } = useResearch()

  const hasResults = report !== null
  const isResearching = isLoading && stage !== 'complete'

  useEffect(() => {
    if (report && reportRef.current) {
      setTimeout(() => {
        reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 300)
    }
  }, [report])

  useEffect(() => {
    if (error) {
      toast.error(error, {
        style: {
          background: '#0d0b24',
          color: '#e2e0f0',
          border: '1px solid rgba(239, 68, 68, 0.3)',
        },
      })
    }
  }, [error])

  const handleNewResearch = (q) => {
    setTopic(q)
    const sid = startResearch(q)
    setSidebarOpen(false)
  }

  const handleNewResearchReset = () => {
    reset()
    setTopic('')
    setSidebarOpen(false)
  }

  const handleSelectSession = async (session) => {
    setSidebarOpen(false)
    try {
      const data = await fetchSession(session.id)
      const messages = data.messages || []
      const lastAssistant = messages.filter(m => m.role === 'assistant').pop()
      if (lastAssistant) {
        setSessionId(session.id)
        setTopic(session.topic)
        setReport(lastAssistant.report || lastAssistant.content)
        setSources(lastAssistant.sources || [])
        setStage('complete')
      }
    } catch (e) {
      toast.error('Failed to load session')
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-void-950">
      <Toaster position="top-right" />

      <Sidebar
        currentSessionId={sessionId}
        onSelectSession={handleSelectSession}
        onNewResearch={handleNewResearchReset}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar - mobile */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-iris-500/10 glass">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-iris-500/10 text-iris-400"
          >
            <Menu size={18} />
          </button>
          <span className="text-sm font-semibold text-white" style={{fontFamily: 'Syne, sans-serif'}}>ARIA</span>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!hasResults && !isResearching ? (
              <motion.div
                key="hero"
                className="min-h-full flex flex-col relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <HeroSection />
                <div className="sticky bottom-0 pb-8 px-6 bg-gradient-to-t from-void-950 via-void-950/95 to-transparent pt-6">
                  <ResearchInput
                    onSubmit={handleNewResearch}
                    isLoading={isLoading}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="research"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="min-h-full flex flex-col"
              >
                {/* Topic header */}
                <div className="px-6 pt-8 pb-4 max-w-3xl mx-auto w-full">
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 mb-1"
                  >
                    <div className="w-1 h-5 rounded-full bg-gradient-to-b from-iris-500 to-aurora-violet" />
                    <h2 className="text-xl font-bold text-white" style={{fontFamily: 'Syne, sans-serif'}}>
                      {topic}
                    </h2>
                  </motion.div>
                </div>

                {/* Content area */}
                <div className="flex-1 px-6 pb-8 space-y-6 max-w-3xl mx-auto w-full">
                  {/* Progress */}
                  <AnimatePresence>
                    {isResearching && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <ProgressBar
                          stage={stage}
                          status={status}
                          subtasks={subtasks}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Sources */}
                  <AnimatePresence>
                    {sources.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <SourceCards sources={sources} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Report */}
                  <AnimatePresence>
                    {report && (
                      <div ref={reportRef}>
                        <ReportViewer
                          report={report}
                          sessionId={sessionId}
                          metadata={metadata}
                          topic={topic}
                        />
                      </div>
                    )}
                  </AnimatePresence>

                  {/* Follow-up */}
                  <AnimatePresence>
                    {hasResults && !isResearching && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                      >
                        <FollowUpInput
                          onSubmit={sendFollowUp}
                          isLoading={isLoading}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* New research button */}
                  {hasResults && !isResearching && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.7 }}
                      className="text-center pb-4"
                    >
                      <button
                        onClick={handleNewResearchReset}
                        className="text-xs text-iris-400/40 hover:text-iris-400 transition-colors font-mono border border-iris-500/10 hover:border-iris-500/25 px-4 py-2 rounded-lg"
                      >
                        + Start new research
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
