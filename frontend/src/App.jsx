import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Compare from './pages/Compare';
import Reports from './pages/Reports';
import Results from './pages/Results';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-darkBg text-white flex flex-col font-sans">
        <Navbar />

        {/* Main Content */}
        <main className="flex-grow flex flex-col relative overflow-hidden p-6 w-full">
          {/* Background decoration */}
          <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/results" element={<Results />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
