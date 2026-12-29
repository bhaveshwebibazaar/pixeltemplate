'use client'

import NextLink from 'next/link'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { ArrowRight, Check, TriangleAlert, X } from 'lucide-react'

const MOST = 3 // on the screen at once
const Notify = createContext(null)

/**
 * Messages in the corner after something was done.
 *   const notify = useNotify()
 *   notify.done('Tenor was deleted', { text: '…', history: true })   history: with a link to go back
 *   notify.failed(error.message)
 * A "done" message leaves by itself (not while it is pointed at or used); a failure stays until it is closed.
 */
export const useNotify = () => useContext(Notify)

export default function Notices({ children }) {
  const [list, setList] = useState([])
  const close = (id) => setList((old) => old.filter((notice) => notice.id !== id))
  const add = useCallback((notice) => {
    // the same message again takes the place of the old one
    setList((old) => [{ ...notice, id: crypto.randomUUID?.() ?? Math.random() }, ...old.filter(({ title, bad }) => title !== notice.title && !(bad && !notice.bad))].slice(0, MOST))
  }, [])
  const notify = useMemo(() => ({
    done: (title, more) => add({ title, ...more }),
    failed: (text, title = 'That did not work') => add({ title, text, bad: true }),
  }), [add])

  return (
    <Notify.Provider value={notify}>
      {children}
      <div className="adm-notices" role="status">
        {list.map(({ id, title, text, history, bad }) => (
          <div className={bad ? 'adm-notice is-bad' : 'adm-notice'} key={id}>
            <span className="adm-notice-icon" aria-hidden="true">{bad ? <TriangleAlert size={20} /> : <Check size={20} strokeWidth={3} />}</span>
            <div>
              <strong>{title}</strong>
              {text && <p>{text}</p>}
              {history && <NextLink href="/admin/history" onClick={() => close(id)}>Go back in History <ArrowRight size={14} aria-hidden="true" /></NextLink>}
            </div>
            <button type="button" aria-label="Close message" onClick={() => close(id)}><X size={17} /></button>
            {!bad && <span className="adm-notice-time" aria-hidden="true" onAnimationEnd={() => close(id)} />}
          </div>
        ))}
      </div>
    </Notify.Provider>
  )
}
