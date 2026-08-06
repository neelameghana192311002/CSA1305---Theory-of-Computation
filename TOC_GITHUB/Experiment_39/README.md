# PATTERN SEARCHING

## AIM
To study and understand the formal design, specification and modelling of Pattern Searching / Text Searching using Finite State Machine

## ALGORITHM
**FINITE STATE MACHINE (FSM) :**
A Finite State Machine is an abstract model of a system (physical, biological, mechanical, electronic, or software). Key components of a FSM are
- A finite number of states which represent the internal "memory" of the system by implicitly storing information about what has happened before
- Transitions which represent the "response" of the system to its environment. Transitions depend upon the current state of the machine as well as the current input and often result in a change of state.

**CONCEPTUAL MODEL OF THE PATTERN MATCHING SYSTEM :**
Pattern searching is an important problem in computer science. When we search for a string in notepad / word file or browser or database, pattern searching algorithms are used to show the results. Finite Automata (FA) can also be used for pattern searching. In FA-based pattern searching algorithm, we preprocess the pattern and build a 2D array that represents a Finite Automata. Construction of the FA is the main tricky part of this algorithm. Once this FA is built, the searching is simple. In search, we simply need to start from the first state of the automata and the first character of the text. At every step, we consider the next character of text, look for the next state in the built FA and move to a new state. If we reach the final state, then the pattern is found in the text. The time complexity of the search process is O(n).

## RESULT
The conceptual model of the pattern searching system, the method for constructing NFA for the required keywords and searching for the required keywords in a text file are studied.
