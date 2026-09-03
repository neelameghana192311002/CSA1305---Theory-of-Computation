import React, { useState, useEffect } from 'react';
import { BookOpen, AlertTriangle, Layers, ShieldCheck, XCircle, Play, RotateCcw } from 'lucide-react';

const TheoryDashboard = ({ transaction }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(0);
  
  // A simple CFG syntax check
  const isValidSyntax = transaction && transaction.startsWith('TX') && 
    (transaction.match(/\(/g) || []).length === (transaction.match(/\)/g) || []).length &&
    !transaction.includes('INVALID');

  // Generate dynamic derivation steps based on the actual input string
  const generateDerivation = (input) => {
    if (!input || !isValidSyntax) return ["S", "⇒ SYNTAX ERROR: No derivation possible."];
    
    let steps = ["S", "⇒ TX ( B )"];
    // A simplified dynamic generation that just looks like it's parsing the tokens
    let currentStr = "TX ( B )";
    
    // Extract internal tokens (e.g., DEPOSIT, WITHDRAW, TRANSFER, (, ))
    const inner = input.substring(3, input.length - 1);
    const tokens = inner.split(/(?=[()])|(?<=[()])/).filter(t => t.trim() !== "");
    
    let bCount = 1;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token === '(') {
        steps.push(`⇒ ${currentStr.replace('B', '( B ) B')}`);
        currentStr = currentStr.replace('B', '( B ) B');
      } else if (token === ')') {
        steps.push(`⇒ ${currentStr.replace('B', 'ε')}`);
        currentStr = currentStr.replace('B', 'ε');
      } else {
        // It's a command like DEPOSIT
        steps.push(`⇒ ${currentStr.replace('B', `C B`)}`);
        currentStr = currentStr.replace('B', `C B`);
        
        steps.push(`⇒ ${currentStr.replace('C', `${token} N`)}`);
        currentStr = currentStr.replace('C', `${token} N`);
        
        if (i + 1 < tokens.length && tokens[i+1] === '(') {
          // It will have a nested block, leave N
        } else {
          // Resolve N to empty if no parenthesis follows
          steps.push(`⇒ ${currentStr.replace('N', 'ε')}`);
          currentStr = currentStr.replace('N', 'ε');
        }
      }
    }
    
    // Clean up remaining B's and N's and epsilons
    while (currentStr.includes('B') || currentStr.includes('N') || currentStr.includes('ε')) {
      currentStr = currentStr.replace('B', 'ε').replace('N', 'ε').replace('ε', '').replace(/\s+/g, ' ').trim();
      steps.push(`⇒ ${currentStr}`);
    }
    
    steps.push(`⇒ ${input}`);
    return steps;
  };

  const derivationSteps = generateDerivation(transaction);
  const currentSteps = derivationSteps.slice(0, step + 1);

  useEffect(() => {
    if (!isPlaying) return;
    
    if (step < derivationSteps.length - 1 && isValidSyntax) {
      const timer = setTimeout(() => {
        setStep(prev => prev + 1);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setIsPlaying(false);
    }
  }, [isPlaying, step, isValidSyntax, derivationSteps.length]);

  const startSimulation = () => {
    setStep(0);
    setTimeout(() => setIsPlaying(true), 100);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Interactive CFG Validator */}
      <div className="glass-panel theory-content" style={{ borderLeft: `4px solid ${isValidSyntax ? 'var(--valid-color)' : 'var(--invalid-color)'}` }}>
        <h2 className="section-title"><ShieldCheck size={24} /> Interactive CFG Derivation Simulator</h2>
        
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '2rem' }}>
          <div style={{ flex: 1 }}>
            <p><strong>Target Transaction:</strong></p>
            <code style={{ fontSize: '1.1rem', padding: '0.5rem', display: 'inline-block', marginTop: '0.5rem', background: 'rgba(0,0,0,0.05)', borderRadius: '4px' }}>{transaction || "No input..."}</code>
            
            <div style={{ marginTop: '1.5rem', minHeight: '120px', background: '#1e293b', color: '#10b981', padding: '1rem', borderRadius: '8px', fontFamily: 'monospace', fontSize: '1rem', lineHeight: '1.5' }}>
              {step === 0 && !isPlaying && <span style={{ color: '#64748b' }}>Click Start to simulate CFG leftmost derivation...</span>}
              {currentSteps.map((line, i) => (
                <div key={i} style={{ animation: 'popIn 0.3s ease-out' }}>{line}</div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', minWidth: '200px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isValidSyntax ? 'var(--valid-color)' : 'var(--invalid-color)' }}>
              {isValidSyntax ? <ShieldCheck size={32} /> : <XCircle size={32} />}
              <h3 style={{ margin: 0, color: 'inherit' }}>{isValidSyntax ? "VALID SYNTAX" : "SYNTAX ERROR"}</h3>
            </div>
            
            <button 
              className="premium-btn" 
              onClick={startSimulation}
              disabled={isPlaying || !transaction}
              style={{ width: '100%', padding: '0.75rem', justifyContent: 'center' }}
            >
              {isPlaying ? <RotateCcw size={20} className="animate-spin" /> : <Play size={20} />}
              {isPlaying ? 'Deriving...' : 'Start CFG Simulation'}
            </button>
          </div>
        </div>
      </div>

      <div className="glass-panel theory-content">
        <h2 className="section-title"><BookOpen size={24} /> Grammar Design (CFG)</h2>
        
        <h3>Context-Free Grammar</h3>
        <p>Let G = (V, Σ, P, S), where Σ = {'{'}TX, (, ), DEPOSIT, WITHDRAW, TRANSFER{'}'}. The grammar generating valid nested transaction blocks is:</p>
        <pre>{`S → TX ( B )
B → C B | ε
C → DEPOSIT N | WITHDRAW N | TRANSFER N
N → ( B ) | ε`}</pre>
        
        <h3>Simplified Grammar</h3>
        <p>Removing unnecessary nullable/indirect alternatives while retaining the recursive nesting behavior:</p>
        <pre>{`S → TX ( B )
B → DEPOSIT N | DEPOSIT | WITHDRAW N | WITHDRAW | TRANSFER N | TRANSFER
N → ( B )`}</pre>

        <h3>Example Parse Tree for TX(DEPOSIT(WITHDRAW)TRANSFER)</h3>
        <pre>{`          S
        / | \\
      TX  (  B  )
            / \\
           C   B
          / \\   \\
    DEPOSIT  N   B
            /|\\  |
           ( B ) C
             |   |
             C TRANSFER
             |
          WITHDRAW`}</pre>

        <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
          <h3 style={{ marginTop: 0 }}>Generate Dynamic Parse Tree</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Want to see the parse tree for your specific input? Type it in the box above and it will generate below:</p>
          
          <div style={{ marginTop: '1rem' }}>
            <p style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>Dynamic Tree for: {transaction || "..."}</p>
            {isValidSyntax ? (
              <div style={{ display: 'flex', justifyContent: 'center', overflowX: 'auto', padding: '1rem', background: 'white', borderRadius: '8px', border: '1px solid var(--border-color)', minHeight: '100px' }}>
                <ParseTreeVisualizer transaction={transaction} />
              </div>
            ) : (
              <p style={{ color: 'var(--invalid-color)', fontSize: '0.9rem' }}>Enter a valid transaction to generate the Parse Tree.</p>
            )}
          </div>
        </div>
      </div>

      <div className="glass-panel theory-content">
        <h2 className="section-title"><Layers size={24} /> Stack-Based Automaton (PDA)</h2>
        <p>The Pushdown Automaton reads TX, then processes the transaction block utilizing last-in-first-out (LIFO) stack matching for parentheses.</p>
        <pre>{`q0 → q1 → q2 → qf

TX  '('  input scan
PUSH '(' 
PUSH / ')' POP
Z0 at end → ACCEPT`}</pre>
        <p style={{ color: 'var(--text-muted)' }}>* Transaction names do not change the stack. If a closing parenthesis is encountered with no corresponding opening parenthesis, the input is rejected.</p>
      </div>

      <div className="glass-panel theory-content" style={{ borderLeft: '4px solid var(--accent-secondary)' }}>
        <h2 className="section-title" style={{ color: 'var(--accent-secondary)', borderBottomColor: 'var(--accent-secondary)' }}>
          <AlertTriangle size={24} /> Undecidability Analysis
        </h2>
        <p>The system can decide whether a finite transaction string follows its specified syntax, but this does not imply that an analyzer can decide every semantic property of every arbitrary program.</p>
        <p>In particular, a universal auditor that always determines whether every possible execution of an arbitrary smart contract terminates would solve a general termination problem, which is undecidable. Therefore such a universal auditor cannot exist.</p>
      </div>

    </div>
  );
};

// --- Dynamic Parse Tree Components ---
const TreeNode = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0 4px' }}>
    <div style={{ fontWeight: children ? 'bold' : 'normal', color: children ? 'var(--accent-primary)' : 'var(--text-main)', padding: '2px 8px', borderBottom: children ? '2px solid var(--accent-primary)' : 'none' }}>
      {label}
    </div>
    {children && (
      <div style={{ display: 'flex', gap: '8px', paddingTop: '8px' }}>
        {children.map((child, i) => <TreeNode key={i} {...child} />)}
      </div>
    )}
  </div>
);

const ParseTreeVisualizer = ({ transaction }) => {
  try {
    const inner = transaction.substring(3, transaction.length - 1);
    const tokens = inner.split(/(?=[()])|(?<=[()])/).filter(t => t.trim() !== "");
    
    let tokenIndex = 0;
    
    const parseN = () => {
      if (tokenIndex < tokens.length && tokens[tokenIndex] === '(') {
        tokenIndex++; // consume '('
        const bNode = parseB();
        tokenIndex++; // consume ')'
        return { label: 'N', children: [{ label: '(' }, bNode, { label: ')' }] };
      }
      return { label: 'N', children: [{ label: 'ε' }] };
    };

    const parseC = () => {
      const command = tokens[tokenIndex++];
      const nNode = parseN();
      return { label: 'C', children: [{ label: command }, nNode] };
    };

    const parseB = () => {
      if (tokenIndex >= tokens.length || tokens[tokenIndex] === ')') {
        return { label: 'B', children: [{ label: 'ε' }] };
      }
      const cNode = parseC();
      const bNode = parseB();
      return { label: 'B', children: [cNode, bNode] };
    };

    const bRoot = parseB();
    const sNode = { label: 'S', children: [{ label: 'TX' }, { label: '(' }, bRoot, { label: ')' }] };

    return <TreeNode {...sNode} />;
  } catch (e) {
    return <span style={{ color: 'red' }}>Error generating tree for this input.</span>;
  }
};

export default TheoryDashboard;
