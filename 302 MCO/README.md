# 12-Hour and 24-Hour Time Format Recognizer

## Project Overview

A web-based lexical analyzer that validates 12-hour
and 24-hour time formats using Deterministic Finite
Automata (DFA) and Regular Expressions (Regex).

## Developers

- Joycel D. Basita
- Odeza Len A. Verzosa

## Academic Information

- University: Northwest Samar State University
- Program: BS Computer Science
- Section: BSCS-3C
- Subject: CS302 - Automata Theory and Formal Languages
- Instructor: Mr. Riz Rupert Ortiz

## Features

- 12-hour and 24-hour time validation
- Accepted or Rejected status
- Deterministic Finite Automaton
- Regular Expression validation
- Character-by-character lexical analysis
- Validation history
- Detailed acceptance and rejection explanations
- Individual component analysis
- DFA state transition analysis
- Regular Expression breakdown
- History filtering
- Clear validation history
- Optional localStorage persistence
- Responsive and minimalist interface

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Regular Expressions
- Deterministic Finite Automata
- Browser localStorage

## Project Structure

    302 MCO/
        index.html
        style.css
        script.js
        README.md

## Sample Test Cases

| Input | Expected Result |
|---|---|
| 12:30 PM | Accepted |
| 09:15 AM | Accepted |
| 23:59 | Accepted |
| 00:00 | Accepted |
| 25:00 | Rejected |
| 12:60 AM | Rejected |
| 13:00 PM | Rejected |
| 09:15AM | Rejected |
| 09:15 am | Rejected |
| 11:30 XM | Rejected |

## How to Run

1. Download or clone the repository.
2. Open the 302 MCO folder.
3. Open index.html using a browser or VS Code Live Server.
4. Enter a time string.
5. Click Validate.
6. View the Accepted or Rejected status.
7. Open Validation History.
8. Click View Explanation for detailed analysis.

No external server, database, or dependencies are required.

## Project Objective

To demonstrate the practical application of Automata
Theory and Formal Languages through the implementation
of a functional lexical analyzer.
