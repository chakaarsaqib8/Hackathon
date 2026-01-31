import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Dashboard from './components/Dashboard/Dashboard';
import ResumeForm from './components/resume/ResumeForm';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login/>}/>
        <Route path="/" element={<Signup/>}/>
        <Route path="/dashboard" element={<Dashboard/>}/>
        <Route path="/resume/:resumeId" element={<ResumeForm/>}/>
        <Route path="/resume/new" element={<ResumeForm/>}/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
