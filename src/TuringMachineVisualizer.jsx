import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Check, X, ArrowUp } from 'lucide-react';

const TuringMachineVisualizer = ({ transaction, onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [tape, setTape] = useState([]);
  const [headPos, setHeadPos] = useState(0);
  const [status, setStatus] = useState('idle'); // idle, scanning-right, marking-y, scanning-left, marking-x, verify, valid, invalid

  useEffect(() => {
    // Initialize tape with transaction chars + blank at end
    if (transaction) {
      setTape([...transaction.split(''), '␣']);
    } else {
      setTape([]);
    }
    setHeadPos(0);
    setStatus('idle');
    setIsPlaying(false);
  }, [transaction]);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      let newTape = [...tape];
      let currentStatus = status;
      let newHeadPos = headPos;

      if (currentStatus === 'scanning-right' || currentStatus === 'running') {
        // Find next ')'
        if (newTape[newHeadPos] === ')') {
          currentStatus = 'marking-y';
        } else if (newTape[newHeadPos] === '␣') {
          // Reached end without finding ')', check if any '(' remain
          currentStatus = 'verify';
          newHeadPos = 0;
        } else {
          newHeadPos++;
        }
      } 
      else if (currentStatus === 'marking-y') {
        newTape[newHeadPos] = 'Y';
        currentStatus = 'scanning-left';
        newHeadPos--;
      }
      else if (currentStatus === 'scanning-left') {
        if (newHeadPos < 0) {
          // Cannot find matching '('
          currentStatus = 'invalid';
          setIsPlaying(false);
          if (onComplete) onComplete(false);
        } else if (newTape[newHeadPos] === '(') {
          currentStatus = 'marking-x';
        } else {
          newHeadPos--;
        }
      }
      else if (currentStatus === 'marking-x') {
        newTape[newHeadPos] = 'X';
        currentStatus = 'scanning-right';
        newHeadPos++;
      }
      else if (currentStatus === 'verify') {
        if (newHeadPos >= newTape.length) {
          // verification complete
          currentStatus = 'valid';
          setIsPlaying(false);
          if (onComplete) onComplete(true);
        } else if (newTape[newHeadPos] === '(') {
          currentStatus = 'invalid';
          setIsPlaying(false);
          if (onComplete) onComplete(false);
        } else {
          newHeadPos++;
        }
      }

      setTape(newTape);
      setStatus(currentStatus);
      setHeadPos(newHeadPos);
    }, 600); // 600ms per step

    return () => clearTimeout(timer);
  }, [isPlaying, tape, headPos, status, onComplete]);

  const startSimulation = () => {
    if (status === 'valid' || status === 'invalid') {
      setTape([...transaction.split(''), '␣']);
      setHeadPos(0);
    }
    setTimeout(() => {
      setIsPlaying(true);
      setStatus('scanning-right');
    }, 100);
  };

  const getStatusText = () => {
    switch (status) {
      case 'idle': return 'Ready';
      case 'scanning-right': return 'Scanning Right for ")"';
      case 'marking-y': return 'Marking ")" as Y';
      case 'scanning-left': return 'Scanning Left for "("';
      case 'marking-x': return 'Marking "(" as X';
      case 'verify': return 'Verifying no "(" remain...';
      case 'valid': return 'Valid Transaction Block';
      case 'invalid': return 'Syntax Error: Unmatched Parentheses';
      default: return 'Running...';
    }
  };

  return (
    <div className="glass-panel">
      <h2 className="section-title">Turing Machine (Tape) Visualizer</h2>
      
      <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: '1rem', fontWeight: 600 }}>
        State: <span style={{ color: 'var(--accent-primary)' }}>{getStatusText()}</span>
      </p>

      <div className="tape-container">
        {tape.length === 0 && <span style={{ color: 'var(--text-muted)' }}>Enter a transaction...</span>}
        {tape.map((char, i) => (
          <div key={i} className={`tape-cell ${i === headPos ? 'active-head' : ''}`}>
            <span className={`char ${char === 'X' ? 'marked-x' : ''} ${char === 'Y' ? 'marked-y' : ''}`}>
              {char}
            </span>
            {i === headPos && (
              <div className="tape-head-indicator">
                <ArrowUp size={24} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
        <button 
          className="premium-btn" 
          onClick={startSimulation}
          disabled={isPlaying || tape.length === 0}
          style={{ padding: '1rem 3rem' }}
        >
          {isPlaying ? <RotateCcw size={20} className="animate-spin" /> : <Play size={20} />}
          {isPlaying ? 'Simulating...' : (status === 'idle' ? 'Start Simulation' : 'Restart')}
        </button>

        {(status === 'valid' || status === 'invalid') && (
          <div className={`status-badge ${status}`} style={{ marginTop: '1rem', padding: '1rem 2rem', fontSize: '1.2rem' }}>
            {status === 'valid' ? <Check size={24} /> : <X size={24} />}
            {status === 'valid' ? 'Valid' : 'Invalid'}
          </div>
        )}
      </div>
    </div>
  );
};

export default TuringMachineVisualizer;
