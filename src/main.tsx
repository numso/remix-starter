import { createRoot } from '@remix-run/dom'

import App from './app'

const el = document.querySelector<HTMLDivElement>('#root')!

createRoot(el).render(<App />)
