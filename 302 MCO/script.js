
'use strict';

// ============================================================
// PROJECT: 12-Hour and 24-Hour Time Format Recognizer
//
// FILE: script.js
//
// MAIN FUNCTIONALITIES:
// 1. Regular expression validation.
// 2. Deterministic Finite Automaton (DFA).
// 3. Character-by-character lexical analysis.
// 4. Simple Accepted or Rejected result.
// 5. Validation history.
// 6. Detailed explanation inside history only.
// 7. Optional localStorage.
//
// Normal validation does NOT navigate to another screen.
// ============================================================


// ============================================================
// 1. REGULAR EXPRESSION PATTERNS
//
// Defines the accepted 12-hour and 24-hour time formats.
// ============================================================

const patterns = {

    // 12-hour format:
    // Hours: 01–12
    // Minutes: 00–59
    // Exactly one space before uppercase AM or PM.

    '12h': /^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/,

    // 24-hour format:
    // Hours: 00–23
    // Minutes: 00–59
    // No AM or PM suffix.

    '24h': /^([01][0-9]|2[0-3]):[0-5][0-9]$/

};


// ============================================================
// 2. DFA TRANSITION RULES
//
// Structure:
// [Current State, Input Class, Next State, Description]
//
// These rules determine how the automaton processes
// each character in the input string.
// ============================================================

const rules = [

    // Process the first hour digit.
    ['q0', '0', 'q1', 'Leading zero'],
    ['q0', '1', 'q11', 'Leading one'],
    ['q0', '2', 'q2', 'Leading two'],

    // Process hours beginning with zero.
    ['q1', '1-9', 'q3', 'Hour 01–09'],
    ['q1', '0', 'q4', 'Hour 00'],

    // Process hours beginning with one.
    ['q11', '0-2', 'q3', 'Hour 10–12'],
    ['q11', '3-9', 'q4', 'Hour 13–19'],

    // Process hours beginning with two.
    ['q2', '0-3', 'q4', 'Hour 20–23'],

    // Process the required colon.
    ['q3', ':', 'q5', 'Dual-format hour separator'],
    ['q4', ':', 'q12', '24-hour-only separator'],

    // Process the first minute digit.
    ['q5', '0-5', 'q6', 'Minute tens'],
    ['q12', '0-5', 'q13', 'Minute tens'],

    // Process the second minute digit.
    ['q6', '0-9', 'q7', 'Valid 24h; meridian allowed'],
    ['q13', '0-9', 'q14', 'Valid 24h only'],

    // Process the required space.
    ['q7', ' ', 'q8', 'Required single space'],

    // Process uppercase A or P.
    ['q8', 'A,P', 'q9', 'Meridian initial'],

    // Process uppercase M.
    ['q9', 'M', 'q10', 'Valid 12h']

];


// ============================================================
// 3. COMPLETE DFA STATE SET
//
// Includes 15 numbered states and one rejecting trap state.
// Total: 16 states.
// ============================================================

const states = [

    ...Array.from(
        { length: 15 },
        (_, i) => 'q' + i
    ),

    'q_reject'

];


// ============================================================
// 4. ACCEPTING STATES
//
// Determines which final states represent valid time strings.
// ============================================================

const accepting = {

    // Valid 24-hour format with an hour from 01–12.
    q7: '24h',

    // Valid 24-hour format with hour 00 or 13–23.
    q14: '24h',

    // Valid completed 12-hour format.
    q10: '12h'

};


// ============================================================
// 5. CHARACTER MATCHING FUNCTION
//
// Determines whether a character matches a DFA input class.
// ============================================================

function matches(cls, char) {

    // Checks uppercase A or P.
    if (cls === 'A,P') {

        return char === 'A' || char === 'P';

    }

    // Checks digit ranges such as 0–5 or 0–9.
    if (/^\d-\d$/.test(cls)) {

        return (

            char.length === 1 &&

            char >= cls[0] &&

            char <= cls[2]

        );

    }

    // Checks exact characters such as colon, space, and M.
    return cls === char;

}


// ============================================================
// 6. DFA TRANSITION FUNCTION
//
// Determines the next state using the current state
// and the character being processed.
// ============================================================

function transition(state, char) {

    // Finds a matching transition rule.
    const rule = rules.find(r =>

        r[0] === state && matches(r[1], char)

    );

    // Returns the destination state.
    //
    // If no transition exists, enters q_reject.
    // The trap state cannot return to an accepting state.

    return rule?.[2] || 'q_reject';

}


// ============================================================
// 7. REGULAR EXPRESSION CLASSIFICATION
//
// Independently checks whether the input matches
// either of the two accepted time formats.
// ============================================================

function regexKind(input) {

    return Object.keys(patterns).find(kind => {

        const match = patterns[kind].exec(input);

        // Ensures the complete string matches.
        // Prevents unmatched trailing newline characters.

        return match && match[0] === input;

    }) || 'rejected';

}


// ============================================================
// 8. CHARACTER TOKEN CLASSIFICATION
//
// Labels the expected position of each character.
// These labels do not independently determine validity.
// ============================================================

function token(index) {

    if (index < 2) {
        return 'Hour';
    }

    if (index === 2) {
        return 'Separator';
    }

    if (index < 5) {
        return 'Minute';
    }

    if (index === 5) {
        return 'Space';
    }

    if (index < 8) {
        return 'Meridian';
    }

    return 'Extra';

}


// ============================================================
// 9. MAIN LEXICAL ANALYSIS ENGINE
//
// Processes the complete input through the DFA.
//
// This function determines the classification but does
// not navigate to another screen or display explanations.
// ============================================================

function analyze(input) {

    // Starts at the initial state.
    let state = 'q0';

    // Processes every character individually.
    const trace = Array.from(input, (char, index) => {

        // Stores the previous state.
        const from = state;

        // Determines the next state.
        state = transition(state, char);

        // Records the character transition.
        return {

            i: index,
            char,
            from,
            to: state,
            token: token(index)

        };

    });

    // Determines whether the final state is accepting.
    const kind = accepting[state] || 'rejected';

    // Independently checks the regular expressions.
    const regex = regexKind(input);

    // Returns the complete internal analysis.
    return {

        input,
        kind,
        regex,
        state,
        trace

    };

}


// ============================================================
// 10. VALIDATION STATUS LABEL
//
// Converts internal classifications into readable text.
// Used inside Validation History and its details screen.
// ============================================================

function label(kind) {

    if (kind === '12h') {

        return 'Accepted (12-Hour Format)';

    }

    if (kind === '24h') {

        return 'Accepted (24-Hour Format)';

    }

    return 'Rejected';

}


// ============================================================
// 11. DETAILED COMPONENT ANALYSIS
//
// Examines the hour, colon, minute, space, and meridian.
//
// This function is used only when the user clicks
// View Explanation inside Validation History.
// ============================================================

function analyzeComponents(input) {

    // Stores individual component analysis results.
    const components = [];

    // Extracts the expected components.
    const hour = input.slice(0, 2);
    const separator = input.charAt(2);
    const minute = input.slice(3, 5);
    const suffix = input.slice(5);

    // Detects whether the input contains additional characters
    // after the basic HH:MM structure.
    //
    // For malformed inputs, this is only a candidate format,
    // not proof that the user intended a 12-hour time.

    const hasSuffix = suffix.length > 0;

    const hourNumber = Number(hour);
    const minuteNumber = Number(minute);


    // Helper function for adding component results.

    function add(name, value, status, explanation) {

        components.push({

            name,
            value,
            status,
            explanation

        });

    }


    // --------------------------------------------------------
    // 11.1 HOUR COMPONENT
    // --------------------------------------------------------

    if (!/^\d{2}$/.test(hour)) {

        add(

            'Hour',
            hour,
            'invalid',
            'The hour must contain exactly two numerical digits.'

        );

    } else if (hourNumber > 23) {

        add(

            'Hour',
            hour,
            'invalid',

            `The hour ${hour} exceeds the maximum ` +
            '24-hour value of 23. Valid ranges are ' +
            '01–12 for the 12-hour format and ' +
            '00–23 for the 24-hour format.'

        );

    } else if (

        hasSuffix &&

        (hourNumber === 0 || hourNumber > 12)

    ) {

        add(

            'Hour',
            hour,
            'invalid',

            `The hour ${hour} is valid only in the ` +
            '24-hour format. A 12-hour time with ' +
            'AM or PM requires an hour from 01–12.'

        );

    } else {

        add(

            'Hour',
            hour,
            'valid',

            hasSuffix

                ? `The hour ${hour} is within the valid 12-hour range of 01–12.`

                : `The hour ${hour} is within the valid 24-hour range of 00–23.`

        );

    }


    // --------------------------------------------------------
    // 11.2 COLON SEPARATOR
    // --------------------------------------------------------

    if (separator === ':') {

        add(

            'Separator',
            separator,
            'valid',

            'The required colon correctly separates ' +
            'the hour and minute components.'

        );

    } else {

        add(

            'Separator',
            separator,
            'invalid',

            'A colon (:) must appear immediately ' +
            'after the two hour digits.'

        );

    }


    // --------------------------------------------------------
    // 11.3 MINUTE COMPONENT
    // --------------------------------------------------------

    if (!/^\d{2}$/.test(minute)) {

        add(

            'Minute',
            minute,
            'invalid',

            'The minute must contain exactly two numerical digits.'

        );

    } else if (minuteNumber > 59) {

        add(

            'Minute',
            minute,
            'invalid',

            `The minute ${minute} exceeds the maximum ` +
            'allowed value of 59. Both formats require ' +
            'minutes between 00 and 59.'

        );

    } else {

        add(

            'Minute',
            minute,
            'valid',

            `The minute ${minute} is within the valid range of 00–59.`

        );

    }


    // --------------------------------------------------------
    // 11.4 SPACE AND MERIDIAN COMPONENTS
    // --------------------------------------------------------

    if (!hasSuffix) {

        // A 24-hour time does not require a space or meridian.

        add(

            'Space',
            '',
            'neutral',

            'A space before a meridian is not required ' +
            'when using the 24-hour format.'

        );

        add(

            'Meridian',
            '',
            'neutral',

            'AM or PM is not required in the 24-hour format.'

        );

    } else {

        // Counts whitespace at the beginning of the suffix.
        const spaces = suffix.match(/^\s*/)[0];

        // Retrieves the remaining meridian characters.
        const meridian = suffix.slice(spaces.length);


        // Checks for exactly one ordinary space.

        if (spaces === ' ') {

            add(

                'Space',
                spaces,
                'valid',

                'Exactly one space separates the minute and meridian.'

            );

        } else {

            add(

                'Space',
                spaces,
                'invalid',

                'The 12-hour format requires exactly one ' +
                'ordinary space before AM or PM.'

            );

        }


        // Checks whether the meridian is uppercase AM or PM.

        if (meridian === 'AM' || meridian === 'PM') {

            add(

                'Meridian',
                meridian,
                'valid',

                `${meridian} is a valid uppercase meridian.`

            );

        } else if (/^(am|pm)$/i.test(meridian)) {

            add(

                'Meridian',
                meridian,
                'invalid',

                'The meridian contains lowercase letters. ' +
                'The recognizer is case-sensitive and ' +
                'accepts only uppercase AM or PM.'

            );

        } else {

            add(

                'Meridian',
                meridian,
                'invalid',

                'The meridian is missing, incomplete, or invalid. ' +
                'Only AM or PM is accepted.'

            );

        }

    }


    // --------------------------------------------------------
    // 11.5 LEADING OR TRAILING WHITESPACE
    // --------------------------------------------------------

    if (input !== input.trim()) {

        add(

            'Outer whitespace',
            input,
            'invalid',

            'Leading or trailing whitespace is not permitted. ' +
            'The entire input must match the required format.'

        );

    }


    // Returns all component results.
    return components;

}


// ============================================================
// 12. GENERATE THE OVERALL VALIDATION EXPLANATION
//
// Explains why the selected history record was accepted
// or rejected.
//
// For rejected inputs, displays every detected invalid
// component instead of stopping at the first error.
// ============================================================

function explain(result, components) {

    const input = result.input;


    // --------------------------------------------------------
    // ACCEPTED 12-HOUR FORMAT
    // --------------------------------------------------------

    if (result.kind === '12h') {

        const hour = input.slice(0, 2);
        const minute = input.slice(3, 5);
        const meridian = input.slice(-2);

        return (

            `The input ${JSON.stringify(input)} is accepted ` +
            'because it satisfies all the lexical rules ' +
            'of the 12-hour time format.\n\n' +

            `• Hour (${hour}): Contains two digits and ` +
            'falls within the valid range of 01–12.\n\n' +

            '• Separator (:): Correctly separates the ' +
            'hour and minute components.\n\n' +

            `• Minute (${minute}): Contains two digits ` +
            'and falls within the valid range of 00–59.\n\n' +

            '• Space: Exactly one space appears before ' +
            'the meridian.\n\n' +

            `• Meridian (${meridian}): Uses one of the ` +
            'two accepted uppercase meridians, AM or PM.\n\n' +

            'Every character satisfies the required lexical ' +
            'structure. Therefore, the input belongs to ' +
            'the accepted 12-hour time language.'

        );

    }


    // --------------------------------------------------------
    // ACCEPTED 24-HOUR FORMAT
    // --------------------------------------------------------

    if (result.kind === '24h') {

        const hour = input.slice(0, 2);
        const minute = input.slice(3, 5);

        return (

            `The input ${JSON.stringify(input)} is accepted ` +
            'because it satisfies all the lexical rules ' +
            'of the 24-hour time format.\n\n' +

            `• Hour (${hour}): Contains two digits and ` +
            'falls within the valid range of 00–23.\n\n' +

            '• Separator (:): The required colon is present.\n\n' +

            `• Minute (${minute}): Contains two digits and ` +
            'falls within the valid range of 00–59.\n\n' +

            '• Meridian: No AM or PM suffix is present, ' +
            'which is correct for the 24-hour format.\n\n' +

            'The input contains exactly five characters ' +
            'and satisfies the required HH:MM structure.'

        );

    }


    // --------------------------------------------------------
    // REJECTED EMPTY INPUT
    // --------------------------------------------------------

    if (input.length === 0) {

        return (

            'The input is rejected because no time string ' +
            'was entered.\n\n' +

            'The lexical analyzer starts at state q0. ' +
            'Because there are no characters to process, ' +
            'the automaton remains at q0.\n\n' +

            'The initial state is not an accepting state. ' +
            'Therefore, an empty string cannot be recognized ' +
            'as a valid time format.\n\n' +

            'Accepted examples:\n' +

            '• 09:15 AM\n' +
            '• 23:59'

        );

    }


    // --------------------------------------------------------
    // REJECTED INVALID INPUT
    // --------------------------------------------------------

    // Retrieves all detected invalid components.
    const errors = components.filter(

        component => component.status === 'invalid'

    );


    // Creates a numbered explanation of every detected error.
    const errorText = errors.map((error, index) =>

        `${index + 1}. ${error.name}\n` +

        `Entered value: ${JSON.stringify(error.value)}\n` +

        `Reason: ${error.explanation}`

    ).join('\n\n');


    // Checks whether the basic HH:MM structure is present.
    const basicStructure = /^\d{2}:\d{2}/.test(input);


    return (

        `The input ${JSON.stringify(input)} is rejected ` +
        'because it does not satisfy the required ' +
        '12-hour or 24-hour time format.\n\n' +

        (!basicStructure

            ? 'The basic HH:MM structure is incorrect or incomplete. ' +
              'The component analysis below uses expected character ' +
              'positions to identify formatting problems.\n\n'

            : '') +

        `Detected invalid components: ${errors.length}\n\n` +

        (errorText ||

            'The input contains an invalid or incomplete lexical structure.') +

        '\n\nRequired formats:\n' +

        '• 12-hour: HH:MM AM or HH:MM PM\n' +

        '• 24-hour: HH:MM\n\n' +

        'The analyzer does not automatically correct the input. ' +
        'The complete original string must satisfy the rules.'

    );

}


// ============================================================
// 13. REGULAR EXPRESSION EXPLANATION
//
// Shows how the selected input was checked against
// both regular expression patterns.
// ============================================================

function explainRegex(result) {

    // Determines whether each pattern matched.
    const match12 = result.regex === '12h';
    const match24 = result.regex === '24h';

    return (

        '12-HOUR REGULAR EXPRESSION\n\n' +

        patterns['12h'].source + '\n\n' +

        'Pattern breakdown:\n' +

        '• ^ — Beginning of the input string.\n' +

        '• (0[1-9]|1[0-2]) — Hours from 01 to 12.\n' +

        '• : — Required colon separator.\n' +

        '• [0-5][0-9] — Minutes from 00 to 59.\n' +

        '• A literal space — Exactly one required space.\n' +

        '• (AM|PM) — Uppercase AM or PM.\n' +

        '• $ — End of the pattern.\n\n' +

        `12-hour match: ${match12 ? 'MATCHED' : 'NOT MATCHED'}\n\n` +


        '24-HOUR REGULAR EXPRESSION\n\n' +

        patterns['24h'].source + '\n\n' +

        'Pattern breakdown:\n' +

        '• ^ — Beginning of the input string.\n' +

        '• ([01][0-9]|2[0-3]) — Hours from 00 to 23.\n' +

        '• : — Required colon separator.\n' +

        '• [0-5][0-9] — Minutes from 00 to 59.\n' +

        '• $ — End of the pattern.\n\n' +

        `24-hour match: ${match24 ? 'MATCHED' : 'NOT MATCHED'}\n\n` +

        'The implementation also checks that the entire ' +
        'matched text equals the original input.\n\n' +

        `Regex classification: ${label(result.regex)}`

    );

}


// ============================================================
// 14. INTERNAL DFA EXPLANATION
//
// Describes how the lexical analyzer processed the input.
//
// No separate Automata screen or DFA diagram is required.
// ============================================================

function explainDFA(result) {

    // Creates the sequence of visited states.
    const path = [

        'q0',

        ...result.trace.map(step => step.to)

    ].join(' → ');


    // Finds the first transition into the rejecting trap state.
    const bad = result.trace.find(

        step => step.to === 'q_reject'

    );


    // Basic information about the DFA execution.
    let explanation =

        'The lexical analyzer uses a Deterministic Finite ' +
        'Automaton (DFA) to process the input one character ' +
        'at a time.\n\n' +

        'Initial state: q0\n' +

        `Characters processed: ${result.trace.length}\n` +

        `Final state: ${result.state}\n` +

        'Accepting states: q7, q14, q10\n\n' +

        `State sequence:\n${path}\n\n`;


    // --------------------------------------------------------
    // ACCEPTED INPUT
    // --------------------------------------------------------

    if (result.kind !== 'rejected') {

        explanation +=

            `The automaton finishes at ${result.state}, ` +
            'which is an accepting state.\n\n' +

            'All characters follow valid transitions, and ' +
            'the entire input has been processed successfully.';

    }


    // --------------------------------------------------------
    // REJECTED INPUT WITH INVALID TRANSITION
    // --------------------------------------------------------

    else if (bad) {

        // Retrieves the expected input classes.
        const expected = rules

            .filter(rule => rule[0] === bad.from)

            .map(rule =>

                rule[1] === ' '

                    ? 'one space'

                    : rule[1]

            )

            .join(' or ') || 'end of input';


        explanation +=

            'The first invalid transition occurred at:\n\n' +

            `• Character position: ${bad.i + 1}\n` +

            `• Entered character: ${JSON.stringify(bad.char)}\n` +

            `• Previous state: ${bad.from}\n` +

            `• Expected input: ${expected}\n` +

            `• Destination state: ${bad.to}\n\n` +

            'No valid transition exists for the entered ' +
            'character. The automaton enters q_reject, ' +
            'which is a rejecting trap state.\n\n' +

            'Once the trap state is reached, subsequent ' +
            'characters cannot return the automaton to ' +
            'an accepting state.';

    }


    // --------------------------------------------------------
    // REJECTED INCOMPLETE INPUT
    // --------------------------------------------------------

    else {

        explanation +=

            `The input ends at ${result.state}, which is ` +
            'not an accepting state.\n\n' +

            'Although the characters processed so far may ' +
            'follow valid transitions, the input is incomplete. ' +
            'The automaton must finish in an accepting state ' +
            'before the string can be recognized as valid.';

    }


    // Compares the DFA and regular expression classifications.
    explanation +=

        '\n\nDFA classification: ' +

        label(result.kind) +

        '\nRegular expression classification: ' +

        label(result.regex) +

        '\nAgreement: ' +

        (

            result.kind === result.regex

                ? 'Both validation methods agree.'

                : 'The validation methods disagree. Review the implementation.'

        );


    return explanation;

}


// ============================================================
// 15. FINAL VALIDATION CONCLUSION
//
// Summarizes the selected record's validation result.
// ============================================================

function explainConclusion(result) {

    if (result.kind === '12h') {

        return (

            'ACCEPTED — 12-HOUR FORMAT\n\n' +

            'The input satisfies the required hour range, ' +
            'minute range, colon separator, single space, ' +
            'and uppercase meridian.\n\n' +

            'The DFA finishes in an accepting state. ' +

            (

                result.regex === result.kind

                    ? 'The regular expression independently confirms the result.'

                    : 'The regular expression result requires further review.'

            )

        );

    }


    if (result.kind === '24h') {

        return (

            'ACCEPTED — 24-HOUR FORMAT\n\n' +

            'The input satisfies the required hour range, ' +
            'minute range, and HH:MM structure without ' +
            'an AM or PM suffix.\n\n' +

            'The DFA finishes in an accepting state. ' +

            (

                result.regex === result.kind

                    ? 'The regular expression independently confirms the result.'

                    : 'The regular expression result requires further review.'

            )

        );

    }


    return (

        'REJECTED — INVALID TIME FORMAT\n\n' +

        'The input violates one or more required lexical ' +
        'rules or ends before the required structure is complete.\n\n' +

        'The DFA does not finish in an accepting state. ' +

        (

            result.regex === 'rejected'

                ? 'Neither regular expression matches the complete input.'

                : 'The regular expression result requires further review.'

        ) +

        '\n\nThe original input must be corrected and ' +
        'validated again before it can be accepted.'

    );

}


// ============================================================
// 16. BROWSER APPLICATION
//
// Contains the interface and history functionality.
// ============================================================

if (typeof document !== 'undefined') {


    // ========================================================
    // 17. DOM HELPER
    //
    // Retrieves HTML elements using their unique IDs.
    // ========================================================

    const $ = id => document.getElementById(id);


    // ========================================================
    // 18. HISTORY STORAGE
    // ========================================================

    // Stores validation records in memory.
    let history = [];

    // Unique localStorage key.
    const storageKey = 'time-lab-history-v1';


    // ========================================================
    // 19. RESTORE PREVIOUS HISTORY
    //
    // Retrieves saved records when browser storage is enabled.
    // ========================================================

    try {

        const saved = localStorage.getItem(storageKey);

        if (saved) {

            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {

                history = parsed.filter(record =>

                    record &&

                    typeof record.input === 'string' &&

                    typeof record.time === 'number' &&

                    Number.isFinite(record.time)

                );

                $('persist').checked = true;

            }

        }

    } catch {

        $('storageNote').textContent =

            'Saved history could not be restored.';

    }


    // ========================================================
    // 20. SAVE HISTORY
    //
    // Stores records when the Remember checkbox is enabled.
    // ========================================================

    function save() {

        try {

            if ($('persist').checked) {

                localStorage.setItem(

                    storageKey,

                    JSON.stringify(history)

                );

            } else {

                localStorage.removeItem(storageKey);

            }

            $('storageNote').textContent = '';

        } catch {

            $('storageNote').textContent =

                'Browser storage is unavailable. ' +
                'History remains in memory.';

        }

    }


    // ========================================================
    // 21. SCREEN NAVIGATION
    //
    // Changes screens only when the appropriate navigation
    // button or View Explanation button is clicked.
    // ========================================================

    function tab(id) {

        // Hides every screen except the selected one.
        document.querySelectorAll('.view').forEach(view => {

            view.hidden = view.id !== id;

        });


        // Updates the selected navigation button.
        document.querySelectorAll('nav [data-tab]').forEach(button => {

            // Keeps History highlighted while viewing details.
            const activeTab = id === 'details'

                ? 'history'

                : id;

            button.classList.toggle(

                'active',

                button.dataset.tab === activeTab

            );

        });


        // Refreshes the history table when opened.
        if (id === 'history') {

            renderHistory();

        }


        // Focuses the input when the Analyzer is opened.
        if (id === 'analyzer') {

            $('time').focus();

        }

    }


    // ========================================================
    // 22. RUN VALIDATION
    //
    // IMPORTANT:
    //
    // This function does NOT call tab('history').
    // This function does NOT call tab('details').
    //
    // It only validates the input, saves the record,
    // and displays Accepted or Rejected below the input.
    // ========================================================

    function run(input) {

        // Performs lexical analysis.
        const result = analyze(input);


        // Saves the validation record in memory.
        history.unshift({

            input: result.input,

            kind: result.kind,

            time: Date.now()

        });


        // Saves records to browser storage when enabled.
        save();


        // Checks whether the input was accepted.
        const isAccepted = result.kind !== 'rejected';


        // Displays ONLY Accepted or Rejected.
        $('quickVerdict').textContent =

            isAccepted

                ? 'Accepted'

                : 'Rejected';


        // Applies the appropriate result color.
        $('quickVerdict').className =

            'badge ' +

            (

                isAccepted

                    ? 'accepted'

                    : 'rejected'

            );


        // Makes the result visible below the input field.
        $('quickResult').hidden = false;


        // No screen navigation occurs here.
        // The user remains on the Analyzer screen.

    }


    // ========================================================
    // 23. DISPLAY COMPONENT ANALYSIS TABLE
    //
    // Generates detailed component rows inside the
    // explanation screen.
    // ========================================================

    function renderComponents(components) {

        // Retrieves the table body.
        const tbody = $('componentRows');

        // Clears previously displayed components.
        tbody.replaceChildren();


        components.forEach(component => {

            const tr = document.createElement('tr');


            // Component name.
            const nameCell = document.createElement('td');

            nameCell.textContent = component.name;

            tr.append(nameCell);


            // Original component value.
            const valueCell = document.createElement('td');

            valueCell.textContent =

                component.value === ''

                    ? '(None)'

                    : JSON.stringify(component.value);

            tr.append(valueCell);


            // Component validation status.
            const statusCell = document.createElement('td');

            const badge = document.createElement('span');


            if (component.status === 'valid') {

                badge.textContent = 'Valid';

                badge.className = 'badge accepted';

            } else if (component.status === 'invalid') {

                badge.textContent = 'Invalid';

                badge.className = 'badge rejected';

            } else {

                badge.textContent = 'Not applicable';

                badge.className = 'badge neutral';

            }


            statusCell.append(badge);

            tr.append(statusCell);


            // Detailed component explanation.
            const explanationCell = document.createElement('td');

            explanationCell.textContent = component.explanation;

            tr.append(explanationCell);


            // Adds the completed row.
            tbody.append(tr);

        });

    }


    // ========================================================
    // 24. VIEW HISTORY EXPLANATION
    //
    // This is the ONLY function that opens the detailed
    // explanation screen.
    //
    // It runs when View Explanation is clicked.
    //
    // Does not create a duplicate history record.
    // ========================================================

    function viewHistoryDetails(record) {

        // Reconstructs the selected input's analysis.
        const result = analyze(record.input);


        // Generates detailed component information.
        const components = analyzeComponents(record.input);


        // Displays the selected input.
        $('detailInput').textContent =

            JSON.stringify(record.input);


        // Displays the original validation timestamp.
        $('detailTime').textContent =

            'Validated on: ' +

            new Date(record.time).toLocaleString();


        // Displays the complete classification.
        $('detailVerdict').textContent =

            label(result.kind);


        // Applies the appropriate status color.
        $('detailVerdict').className =

            'badge ' +

            (

                result.kind === 'rejected'

                    ? 'rejected'

                    : 'accepted'

            );


        // SECTION 1:
        // Displays the overall validation explanation.

        $('detailReason').textContent =

            explain(result, components);


        // SECTION 2:
        // Displays the detailed component analysis table.

        renderComponents(components);


        // SECTION 3:
        // Displays regular expression analysis.

        $('regexDetails').textContent =

            explainRegex(result);


        // SECTION 4:
        // Displays the internal DFA execution explanation.

        $('dfaDetails').textContent =

            explainDFA(result);


        // SECTION 5:
        // Displays the final validation conclusion.

        $('conclusion').textContent =

            explainConclusion(result);


        // Opens the detailed explanation screen.
        tab('details');

        // Moves focus to the details heading.
        const heading = $('details').querySelector('h2');

        heading.tabIndex = -1;

        heading.focus();

    }


    // ========================================================
    // 25. RENDER VALIDATION HISTORY
    //
    // Displays timestamp, input, status, and View Explanation.
    //
    // The explanation is not displayed directly in the table.
    // Clicking the row itself does not open the explanation.
    // ========================================================

    function renderHistory() {

        // Retrieves the selected filter.
        const filter = $('filter').value;


        // Prepares the records for display.
        const rows = history.map(record => ({

            ...record,

            // Recomputes classification using the current engine.
            kind: analyze(record.input).kind

        }))


        // Filters the records.
        .filter(record =>

            filter === 'all' ||

            (

                filter === 'accepted'

                    ? record.kind !== 'rejected'

                    : record.kind === 'rejected'

            )

        );


        // Displays the total number of records.
        $('count').textContent =

            `${rows.length} of ${history.length} validations`;


        // Retrieves and clears the table body.
        const tbody = $('historyRows');

        tbody.replaceChildren();


        // ----------------------------------------------------
        // EMPTY HISTORY MESSAGE
        // ----------------------------------------------------

        if (rows.length === 0) {

            const tr = document.createElement('tr');

            const td = document.createElement('td');

            td.colSpan = 4;

            td.className = 'empty-history';

            td.textContent = history.length === 0

                ? 'No validation records yet.'

                : 'No records match the selected filter.';

            tr.append(td);

            tbody.append(tr);

            return;

        }


        // ----------------------------------------------------
        // GENERATE HISTORY RECORDS
        // ----------------------------------------------------

        rows.forEach(record => {

            const tr = document.createElement('tr');

            tr.className = 'history-row';


            // TIMESTAMP COLUMN

            const timeCell = document.createElement('td');

            timeCell.textContent =

                new Date(record.time).toLocaleString();

            tr.append(timeCell);


            // INPUT COLUMN

            const inputCell = document.createElement('td');

            inputCell.className = 'history-input';

            inputCell.textContent =

                JSON.stringify(record.input);

            tr.append(inputCell);


            // STATUS COLUMN

            const statusCell = document.createElement('td');

            const badge = document.createElement('span');

            badge.textContent = label(record.kind);

            badge.className =

                'badge ' +

                (

                    record.kind === 'rejected'

                        ? 'rejected'

                        : 'accepted'

                );

            statusCell.append(badge);

            tr.append(statusCell);


            // VIEW EXPLANATION BUTTON

            const actionCell = document.createElement('td');

            const button = document.createElement('button');

            button.type = 'button';

            button.textContent = 'View Explanation';


            // Detailed explanation opens ONLY through this button.

            button.onclick = () => {

                viewHistoryDetails(record);

            };


            actionCell.append(button);

            tr.append(actionCell);


            // Adds the completed record to the history table.
            tbody.append(tr);

        });

    }


    // ========================================================
    // 26. NAVIGATION BUTTON EVENTS
    // ========================================================

    document.querySelectorAll('[data-tab]').forEach(button => {

        button.onclick = () => {

            tab(button.dataset.tab);

        };

    });


    // ========================================================
    // 27. VALIDATION FORM SUBMISSION
    //
    // Runs when Validate is clicked or Enter is pressed.
    // ========================================================

    $('form').onsubmit = event => {

        // Prevents the browser from refreshing.
        event.preventDefault();

        // Retrieves the original input without trimming it.
        const input = $('time').value;

        // Validates and displays Accepted or Rejected.
        run(input);

    };


    // ========================================================
    // 28. CLEAR BUTTON
    //
    // Clears the input and hides the previous result.
    // Does not delete validation history.
    // ========================================================

    $('clear').onclick = () => {

        $('time').value = '';

        $('quickResult').hidden = true;

        $('quickVerdict').textContent = '';

        $('time').focus();

    };


    // ========================================================
    // 29. INPUT CHANGE EVENT
    //
    // Hides the previous validation result when the user
    // changes the input.
    //
    // Prevents an old result from appearing beside
    // a newly entered, unvalidated time string.
    // ========================================================

    $('time').oninput = () => {

        $('quickResult').hidden = true;

    };


    // ========================================================
    // 30. HISTORY FILTER EVENT
    // ========================================================

    $('filter').onchange = renderHistory;


    // ========================================================
    // 31. BROWSER STORAGE CHECKBOX EVENT
    // ========================================================

    $('persist').onchange = save;


    // ========================================================
    // 32. CLEAR HISTORY BUTTON
    // ========================================================

    $('clearHistory').onclick = () => {

        const confirmed = confirm(

            'Are you sure you want to clear all validation history?'

        );

        if (confirmed) {

            // Removes all records.
            history = [];

            // Updates browser storage.
            save();

            // Refreshes the history table.
            renderHistory();

        }

    };


    // ========================================================
    // 33. INITIAL APPLICATION SETUP
    //
    // Opens the Analyzer when the website first loads.
    // ========================================================

    tab('analyzer');

}


// ============================================================
// 34. DEVELOPER TEST CASES
//
// Retained internally for testing the lexical analyzer.
// ============================================================

const cases = [

    ['12:30 PM', '12h'],
    ['09:15 AM', '12h'],
    ['23:59', '24h'],
    ['00:00', '24h'],
    ['12:00 AM', '12h'],
    ['12:00 PM', '12h'],
    ['25:00', 'rejected'],
    ['12:60 AM', 'rejected'],
    ['9:5 AM', 'rejected'],
    ['1230', 'rejected'],
    ['00:30 AM', 'rejected'],
    ['13:00 PM', 'rejected'],
    ['11:30 XM', 'rejected'],
    ['03:00 AM', '12h'],
    ['19:59', '24h'],
    ['12:59 PM', '12h'],
    ['24:00', 'rejected'],
    ['09:15 am', 'rejected'],
    ['09:15AM', 'rejected'],
    ['09:15  AM', 'rejected'],
    [' 00:00', 'rejected'],
    ['00:00 ', 'rejected'],
    ['', 'rejected'],
    ['12:00 A', 'rejected'],
    ['01:00', '24h'],
    ['12:00', '24h'],
    ['00:00\n', 'rejected']

];


// Optional Node.js testing support.
// Node.js is not required to run the application.

if (typeof module !== 'undefined') {

    module.exports = {

        analyze,

        analyzeComponents,

        cases

    };

}


// ============================================================
// END OF SCRIPT.JS
//
// Developers:
// Joycel D. Basita
// Odeza Len A. Verzosa
//
// BSCS-3C
// Northwest Samar State University
// ============================================================
