import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import logger, { logGroup } from './utils/logger.js'

function App() {
  const [count, setCount] = useState(0)

  // Log when component mounts
  useEffect(() => {
    logger.info('App component mounted')
  }, [])

  // Log when count changes
  useEffect(() => {
    if (count > 0) {
      logger.debug(`Count changed to: ${count}`)
    }
  }, [count])

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => {
          const oldCount = count;
          const newCount = count + 1;

          logGroup('Counter interaction', () => {
            logger.info(`Button clicked`);
            logger.debug(`Previous count: ${oldCount}`);
            logger.debug(`New count: ${newCount}`);
          });

          setCount(newCount);
        }}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
