import React, { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Download, Copy, CheckCheck, FileText, Clock, Database } from 'lucide-react'
import { getExportUrl } from '../api/client'

export default function ReportViewer({ report, sessionId, metadata, topic }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(report)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleExport = () => {
    const url = getExportUrl(sessionId)
    window.open(url, '_blank')
  }

  if (!report) return null

  const wordCount = report.split(/\s+/).length
  const readTime = Math.ceil(wordCount / 200)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-3xl mx-auto"
    >
      {/* Report header */}
      <div className="glass rounded-t-2xl border border-iris-500/15 border-b-0 px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-iris-500/30 to-aurora-violet/20 border border-iris-500/20 flex items-center justify-center flex-shrink-0">
              <FileText size={18} className="text-iris-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white/90 truncate" style={{fontFamily: 'Syne, sans-serif'}}>
                Research Report
              </h2>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-xs text-iris-400/50 flex items-center gap-1">
                  <Clock size={10} />
                  ~{readTime} min read
                </span>
                {metadata?.sources_count > 0 && (
                  <span className="text-xs text-iris-400/50 flex items-center gap-1">
                    <Database size={10} />
                    {metadata.sources_count} sources
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg glass border border-iris-500/15 hover:border-iris-500/30 text-xs text-iris-400/60 hover:text-iris-300 transition-all"
            >
              {copied ? (
                <><CheckCheck size={13} className="text-emerald-400" /> Copied</>
              ) : (
                <><Copy size={13} /> Copy</>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-iris-500/20 border border-iris-500/30 hover:bg-iris-500/30 text-xs text-iris-300 hover:text-white transition-all"
            >
              <Download size={13} />
              Export PDF
            </motion.button>
          </div>
        </div>
      </div>

      {/* Report content */}
      <div className="glass rounded-b-2xl border border-iris-500/15 border-t-0 px-6 py-6">
        <div className="report-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              ),
              code: ({ node, inline, className, children, ...props }) => {
                if (inline) {
                  return <code {...props}>{children}</code>
                }
                return (
                  <pre>
                    <code className={className} {...props}>{children}</code>
                  </pre>
                )
              },
            }}
          >
            {report}
          </ReactMarkdown>
        </div>
      </div>
    </motion.div>
  )
}
