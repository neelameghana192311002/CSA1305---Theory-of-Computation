import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import TransactionVisualizer from './TransactionVisualizer';
import TuringMachineVisualizer from './TuringMachineVisualizer';
import TheoryDashboard from './TheoryDashboard';
import { Database, Clock } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('theory'); // 'theory', 'pda', 'tm'
  const [input, setInput] = useState('TX(DEPOSIT(WITHDRAW)TRANSFER)');
  const [logs, setLogs] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);
      
      if (!error && data) {
        setLogs(data);
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
    }
  };

  const handleSimulationComplete = async (isValid) => {
    if (!input.trim()) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('transactions')
        .insert([
          { transaction_string: input, is_valid: isValid }
        ]);
        
      if (!error) {
        fetchLogs();
      }
    } catch (err) {
      console.error('Error saving transaction:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Smart Contract Audit System</h1>
        <p>Theory of Computation - Automata & Undecidability</p>
      </header>

      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'theory' ? 'active' : ''}`}
          onClick={() => setActiveTab('theory')}
        >
          Theory & Grammar
        </button>
        <button 
          className={`tab-btn ${activeTab === 'pda' ? 'active' : ''}`}
          onClick={() => setActiveTab('pda')}
        >
          PDA (Stack) Visualizer
        </button>
        <button 
          className={`tab-btn ${activeTab === 'tm' ? 'active' : ''}`}
          onClick={() => setActiveTab('tm')}
        >
          Turing Machine (Tape)
        </button>
      </div>

      {(activeTab === 'theory' || activeTab === 'pda' || activeTab === 'tm') && (
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <div className="input-section">
            <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
              Enter a nested transaction block:
            </p>
            <div className="input-group">
              <input 
                type="text" 
                className="premium-input" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. TX(DEPOSIT(WITHDRAW)TRANSFER)"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'theory' && <TheoryDashboard transaction={input} />}
      
      {activeTab === 'pda' && (
        <TransactionVisualizer 
          transaction={input} 
          onComplete={handleSimulationComplete} 
        />
      )}

      {activeTab === 'tm' && (
        <TuringMachineVisualizer 
          transaction={input} 
          onComplete={handleSimulationComplete} 
        />
      )}

      {(activeTab === 'pda' || activeTab === 'tm') && (
        <div className="glass-panel" style={{ marginTop: '2rem' }}>
          <h2 className="section-title"><Database size={24} /> Execution Log (Supabase)</h2>
          {isSaving && <p style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>Saving to database...</p>}
          <div className="log-list">
            {logs.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No transactions logged yet.</p>
            ) : (
              logs.map(log => (
                <div key={log.id} className={`log-item ${log.is_valid ? 'valid' : 'invalid'}`}>
                  <div>
                    <div className="log-tx">{log.transaction_string}</div>
                    <div className="log-time"><Clock size={12} style={{display:'inline', marginRight:'4px'}}/>{new Date(log.created_at).toLocaleString()}</div>
                  </div>
                  <span className={`status-badge ${log.is_valid ? 'valid' : 'invalid'}`} style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>
                    {log.is_valid ? 'VALID' : 'INVALID'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
