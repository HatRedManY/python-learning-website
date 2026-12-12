import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {

  return (
      <div style={{ display: 'flex', height: '100vh' }}>
          {/* Панель с заданием */}
          <div style={{ width: '30%', borderRight: '1px solid #ccc', padding: '1rem' }}>
              <h2>Задание</h2>
              <p>Напишите программу, которая выводит "Hello, world!".</p>
          </div>

          {/* Редактор кода и вывод */}
          <div style={{ width: '70%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, padding: '1rem', borderBottom: '1px solid #ccc' }}>
                  {/* Здесь будет редактор кода */}
                  <h3>Редактор кода</h3>
                  <textarea style={{ width: '100%', height: '200px' }} placeholder="Ваш код на Python..." />
              </div>
              <div style={{ flex: 1, padding: '1rem' }}>
                  {/* Здесь будет вывод */}
                  <h3>Вывод</h3>
                  <pre>Здесь появится результат...</pre>
              </div>
          </div>
      </div>
  )
}

export default App
