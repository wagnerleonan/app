import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import JobBoard from './components/JobBoard';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<JobBoard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
