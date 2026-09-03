import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Check, X } from 'lucide-react';

const TransactionVisualizer = ({ transaction, onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [index, setIndex] = useState(-1);
  const [stack, setStack] = useState(['Z0']);
  const [status, setStatus] = useState('idle'); // idle, running, valid, invalid

  const chars = transaction.split('');

  const reset = () => {
    setIsPlaying(false);
    setIndex(-1);
    setStack(['Z0']);
    setStatus('idle');
  };

  useEffect(() => {
    reset();
  }, [transaction]);

  useEffect(() => {
    if (!isPlaying) return;

    if (index >= chars.length) {
      // Finished reading input
      if (stack.length === 1 && stack[0] === 'Z0') {
        setStatus('valid');
        if (onComplete) onComplete(true);
      } else {
        setStatus('invalid');
        if (onComplete) onComplete(false);
      }
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      const char = chars[index];
      let newStack = [...stack];

      if (char === '(') {
        newStack.push('X');
      } else if (char === ')') {
        if (newStack[newStack.length - 1] === 'X') {
          newStack.pop();
        } else {
          // Invalid: unmatched closing parenthesis
          setStatus('invalid');
          setIsPlaying(false);
          if (onComplete) onComplete(false);
          return;
        }
      }
      // other chars like T_CODE do not modify stack

      setStack(newStack);
      setIndex(prev => prev + 1);
    }, 800); // 800ms per step

    return () => clearTimeout(timer);
  }, [isPlaying, index, chars, stack, onComplete]);

  const startSimulation = () => {
    if (status === 'valid' || status === 'invalid') {
      reset();
    }
    setTimeout(() => {
      setIsPlaying(true);
      if (index === -1) setIndex(0);
      setStatus('running');
    }, 100);
  };

  return (
    <div className="glass-panel">
      <h2 className="section-title">Pushdown Automaton (PDA) Visualizer</h2>
      
      <div className="code-display">
        {chars.length === 0 && <span style={{ color: 'var(--text-muted)' }}>Enter a transaction...</span>}
        {chars.map((char, i) => (
          <span 
            key={i} 
            className={`char ${i === index ? 'active' : ''} ${status === 'invalid' && i === index ? 'error' : ''}`}
          >
            {char}
          </span>
        ))}
      </div>

      <div className="grid-layout">
        <div>
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-muted)', textAlign: 'center' }}>Stack Memory</h3>
          <div className="stack-container">
            {stack.map((item, i) => (
              <div key={i} className={`stack-item ${item === 'Z0' ? 'z0' : ''}`}>
                {item === 'Z0' ? 'Z₀ (Bottom)' : item}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center' }}>
          <button 
            className="premium-btn" 
            onClick={startSimulation}
            disabled={isPlaying || chars.length === 0}
            style={{ padding: '1rem', justifyContent: 'center' }}
          >
            {isPlaying ? <RotateCcw size={20} className="animate-spin" /> : <Play size={20} />}
            {isPlaying ? 'Simulating...' : (status === 'idle' ? 'Start Simulation' : 'Restart')}
          </button>

          {status !== 'idle' && status !== 'running' && (
            <div className={`status-badge ${status}`} style={{ alignSelf: 'center', marginTop: '1rem', padding: '1rem 2rem', fontSize: '1.2rem' }}>
              {status === 'valid' ? <Check size={24} /> : <X size={24} />}
              {status === 'valid' ? 'Valid Transaction Block' : 'Syntax Error: Unmatched Parentheses'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionVisualizer;
