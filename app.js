// INJECT CSS STYLES DYNAMICALLY

(function injectStyles() {

  // Create a <style> element
  const style = document.createElement('style');

  // Put all CSS rules inside the <style> element
  style.textContent = `

    /* Apply basic settings to all HTML elements */
    * {
      box-sizing: border
      font-family: system-ui, -apple-system, sans-serif;
    }

    /* Style the main webpage background and center the app */
    body {
      background: #f1f5f9;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
    }

    /* Main container that holds the calendar and event details */
    .container {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 360px;
    }

    /* CALENDAR CARD  */

    /* White card containing the calendar */
    .app {
      background: #fff;
      padding: 20px;
      border-radius: 16px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
    }

    /* Calendar header containing the month and Add button */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    /* Calendar month title */
    .header h2 {
      margin: 0;
      font-size: 1.25rem;
      color: #0f172a;
      font-weight: 700;
    }

    /* Create a 7-column grid for the days of the week */
    .grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 6px;
      text-align: center;
    }

    /* Style for the letters S M T W T F S */
    .day-name {
      font-weight: 600;
      font-size: 0.75rem;
      color: #64748b;
      padding-bottom: 6px;
    }

    /* Individual calendar day cell */
    .cell {
      aspect-ratio: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      border-radius: 8px;
      font-size: 0.85rem;
      position: relative;
      cursor: pointer;
      user-select: none;
      transition: all 0.15s ease;
      color: #334155;
    }

    /* Change the background when the mouse is over a date */
    .cell:hover {
      background: #e2e8f0;
    }

    /* Style for the currently selected date */
    .cell.selected {
      background: #2563eb;
      color: #fff;
      font-weight: 700;
    }

    /* Style for dates belonging to the previous month */
    .cell.muted {
      color: #cbd5e1;
      cursor: default;
    }

    /* Prevent the previous-month dates from changing on hover */
    .cell.muted:hover {
      background: #f8fafc;
    }

    /* EVENT INDICATOR  */

    /* Small label showing that a date has an event */
    .event-indicator {
      font-size: 0.55rem;
      background: #3b82f6;
      color: #fff;
      padding: 1px 3px;
      border-radius: 3px;
      margin-top: 1px;
      max-width: 90%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1;
    }

    /* Change event indicator color when the date is selected */
    .cell.selected .event-indicator {
      background: #fff;
      color: #2563eb;
    }

    /* BUTTON */

    /* General button design */
    .btn {
      background: #2563eb;
      color: #fff;
      border: none;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: background 0.1s;
    }

    /* Change button color when hovered */
    .btn:hover {
      background: #1d4ed8;
    }

    /* EVENT DETAILS CARD  */

    /* Card displayed below the calendar */
    .details-card {
      background: #fff;
      border-radius: 16px;
      padding: 18px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 250px;
      overflow-y: auto;
    }

    /* Title of the event details section */
    .details-header {
      font-size: 0.95rem;
      font-weight: 700;
      color: #1e293b;
      margin: 0;
    }

    /* Arrange event items vertically */
    .event-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    /* Individual event card */
    .event-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 10px 12px;
      background: #f8fafc;
      border-left: 4px solid #3b82f6;
      border-radius: 0 6px 6px 0;
    }

    /* Container for event title, time, and description */
    .event-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    /* Event title */
    .event-item-title {
      font-size: 0.85rem;
      font-weight: 600;
      color: #1e293b;
    }

    /* Event time and description */
    .event-item-desc {
      font-size: 0.75rem;
      color: #64748b;
    }

    /* Delete button */
    .delete-btn {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 2px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Make delete button red when hovered */
    .delete-btn:hover {
      color: #ef4444;
      background: #fee2e2;
    }

    /* Message shown when there are no events */
    .no-events-text {
      font-size: 0.8rem;
      color: #94a3b8;
      text-align: center;
      margin: 8px 0;
      font-style: italic;
    }

    /* MODAL */

    /* Background overlay for the Add Event window */
    .modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.4);
      align-items: center;
      justify-content: center;
      z-index: 100;
    }

    /* Show the modal when the "open" class is added */
    .modal.open {
      display: flex;
    }

    /* White box containing the Add Event form */
    .modal-box {
      background: #fff;
      padding: 20px;
      border-radius: 12px;
      width: 300px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* Modal title */
    .modal-box h3 {
      margin: 0 0 4px 0;
      font-size: 1rem;
      color: #0f172a;
    }

    /* Input and textarea styles */
    .modal-box input,
    .modal-box textarea {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 0.85rem;
      width: 100%;
      outline: none;
    }

    /* Textarea size and behavior */
    .modal-box textarea {
      resize: none;
      height: 60px;
    }

    /* Highlight input when it is selected */
    .modal-box input:focus,
    .modal-box textarea:focus {
      border-color: #2563eb;
    }

    /* Arrange Cancel and Save buttons */
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 4px;
    }

    /* Cancel button style */
    .btn-close {
      background: #e2e8f0;
      color: #475569;
    }

    /* Change Cancel button color when hovered */
    .btn-close:hover {
      background: #cbd5e1;
    }
  `;

  // Add the <style> element containing the CSS to the <head>
  document.head.appendChild(style);

})();

// APPLICATION STATE MANAGEMENT

// Get saved events from the browser's LocalStorage.
// JSON.parse() converts the saved text back into a JavaScript object.

// If there are no saved events yet, use these default events.
let events = JSON.parse(localStorage.getItem('calendarEventsDetailed')) || {

  // Event for October 8, 2026
  '2026-10-08': [
    {
      id: 1,
      title: 'Exam',
      time: '8:00 AM',
      desc: 'Computer Science Midterm'
    }
  ],

  // Event for October 15, 2026
  '2026-10-15': [
    {
      id: 2,
      title: '302 Ex...',
      time: '1:00 PM',
      desc: 'Section 302 Project Submission'
    }
  ],

  // Multiple events for October 20, 2026
  '2026-10-20': [
    {
      id: 3,
      title: 'Study Session',
      time: '10:00 AM - 12:00 PM',
      desc: 'Prep for exam'
    },
    {
      id: 4,
      title: 'Team Meeting',
      time: '3:30 PM - 4:30 PM',
      desc: 'Project status update'
    }
  ]
};

// Stores the date currently selected by the user.
// October 20, 2026 is selected when the application starts.
let selectedDate = '2026-10-20';

// BUILD CALENDAR USER INTERFACE

/**
 * This function creates the main HTML structure of the calendar.
 * The HTML is generated using JavaScript instead of being
 * written directly in the HTML file.
 */
function buildCalendarUI() {

  // Create a new <div> element
  const container = document.createElement('div');

  // Give the new element the "container" CSS class
  container.className = 'container';

  // Insert the calendar, event details, and modal into the container
  container.innerHTML = `

    <!-- TOP CALENDAR CARD  -->

    <div class="app">

      <!-- Calendar header -->
      <div class="header">

        <!-- Current month -->
        <h2>October 2026</h2>

        <!-- Button used to add an event -->
        <button class="btn" id="openModalBtn">
          + Add
        </button>

      </div>

      <!-- Calendar grid -->
      <div class="grid" id="calendarGrid">

        <!-- Names of the days -->
        <div class="day-name">S</div>
        <div class="day-name">M</div>
        <div class="day-name">T</div>
        <div class="day-name">W</div>
        <div class="day-name">T</div>
        <div class="day-name">F</div>
        <div class="day-name">S</div>


        <!-- Days from the previous month -->
        <div class="cell muted">27</div>
        <div class="cell muted">28</div>
        <div class="cell muted">29</div>
        <div class="cell muted">30</div>


        <!-- Generate October's 31 days -->
        ${generateDaysHTML(31)}

      </div>
    </div>

    <!-- EVENT DETAILS CARD  -->

    <div class="details-card">

      <!-- Displays the selected date -->
      <h3 class="details-header" id="detailsHeader">
        Events for October 20, 2026
      </h3>

      <!-- JavaScript will place event information here -->
      <div id="eventList" class="event-list"></div>

    </div>

    <!-- ADD EVENT MODAL -->

    <div class="modal" id="eventModal">

      <div class="modal-box">

        <!-- Modal title -->
        <h3>Add Event</h3>

        <!-- Event title input -->
        <input
          type="text"
          id="eventTitle"
          placeholder="Event Title (e.g. Study Session)"
          required
        >

        <!-- Event time input -->
        <input
          type="text"
          id="eventTime"
          placeholder="Time (e.g. 10:00 AM - 12:00 PM)"
        >

        <!-- Event description -->
        <textarea
          id="eventDesc"
          placeholder="Brief Description (e.g. Prep for exam)"
        ></textarea>

        <!-- Hidden field used to store the selected date -->
        <input type="hidden" id="eventDate">


        <!-- Modal buttons -->
        <div class="modal-actions">

          <!-- Close modal without saving -->
          <button class="btn btn-close" id="closeModalBtn">
            Cancel
          </button>

          <!-- Save the new event -->
          <button class="btn" id="saveEventBtn">
            Save
          </button>

      </div>

    </div>
  `;

  // Add the complete container to the webpage
  document.body.appendChild(container);
}

// GENERATE CALENDAR DAYS

/**
 * Creates the HTML for each day of the month.
 *
 * @param {number} totalDays - Number of days in the month
 * @returns {string} HTML containing all calendar cells
 */
function generateDaysHTML(totalDays) {

  // Start with an empty HTML string
  let html = '';

  // Loop through every day of the month
  for (let i = 1; i <= totalDays; i++) {

    // Add a leading zero to single-digit days.
    // Example: 1 becomes "01", while 10 stays "10".
    const dayStr = i < 10 ? `0${i}` : `${i}`;

    // Create the complete date in YYYY-MM-DD format
    const dateAttr = `2026-10-${dayStr}`;

    // Check if this date is currently selected
    const isSelected =
      dateAttr === selectedDate ? ' selected' : '';

    // Create the calendar cell for this day
    html += `
      <div
        class="cell${isSelected}"
        data-date="${dateAttr}"
      >
        ${i}
      </div>
    `;
  }

  // Return all generated calendar cells
  return html;
}

// BUILD THE USER INTERFACE

// Run the function that creates the calendar
buildCalendarUI();

// DOM ELEMENT REFERENCES

// Get the modal element
const modal = document.getElementById('eventModal');

// Get the Add button
const openModalBtn = document.getElementById('openModalBtn');

// Get the Cancel button
const closeModalBtn = document.getElementById('closeModalBtn');

// Get the Save button
const saveEventBtn = document.getElementById('saveEventBtn');

// Get the input fields
const titleInput = document.getElementById('eventTitle');
const timeInput = document.getElementById('eventTime');
const descInput = document.getElementById('eventDesc');
const dateInput = document.getElementById('eventDate');

// Get the event details elements
const detailsHeader = document.getElementById('detailsHeader');
const eventList = document.getElementById('eventList');

// Get all calendar cells that contain a data-date attribute
const dateCells = document.querySelectorAll('.cell[data-date]');

// FORMAT DATE

function formatDisplayDate(dateStr) {

  // Convert the text date into a JavaScript Date object
  const date = new Date(dateStr);

  // Convert the Date object into a readable format
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',

    // UTC prevents the date from shifting depending on timezone
    timeZone: 'UTC'
  });
}

// DATE SELECTION EVENT

// Add a click event to every calendar date
dateCells.forEach(cell => {

  cell.addEventListener('click', () => {

    // Remove the selected style from all calendar dates
    dateCells.forEach(c => {
      c.classList.remove('selected');
    });

    // Add the selected style to the clicked date
    cell.classList.add('selected');

    // Get the date stored in the data-date attribute
    selectedDate = cell.getAttribute('data-date');

    // Refresh the event details section
    updateDetailsSection();

  });

});

// MODAL OPERATIONS

// Opens the Add Event modal.
function openModal() {

  // Store the currently selected date in the hidden input
  dateInput.value = selectedDate;

  // Clear the previous form values
  titleInput.value = '';
  timeInput.value = '';
  descInput.value = '';

  // Add the "open" class to display the modal
  modal.classList.add('open');

  // Automatically place the cursor in the title field
  titleInput.focus();
}

//Closes the Add Event modal.

function closeModal() {

  // Remove the "open" class to hide the modal
  modal.classList.remove('open');
}

// When the Add button is clicked, open the modal
openModalBtn.addEventListener('click', openModal);

// When the Cancel button is clicked, close the modal
closeModalBtn.addEventListener('click', closeModal);

// SAVE EVENT

//Saves a new event into the events object and LocalStorage.
 
function saveEvent() {

  // Get the selected date
  const date = dateInput.value;

  // Get the event title and remove extra spaces
  const title = titleInput.value.trim();

  // Get the event time
  const time = timeInput.value.trim();

  // Get the event description
  const desc = descInput.value.trim();

  // Stop the function if the date or title is missing
  if (!date || !title) return;

  // If the selected date does not have an event list yet,
  // create an empty array for it.
  if (!events[date]) {
    events[date] = [];
  }

  // Add the new event to the selected date
  events[date].push({

    // Date.now() generates a unique ID based on the current time
    id: Date.now(),

    // Save the event title
    title: title,

    // Save the event time
    time: time,

    // Save the event description
    desc: desc
  });

  // Convert the events object into text
  // and save it permanently in browser LocalStorage.
  localStorage.setItem(
    'calendarEventsDetailed',
    JSON.stringify(events)
  );

  // Refresh the small event labels on calendar dates
  renderCalendarTags();

  // Refresh the event details section
  updateDetailsSection();

  // Close the Add Event modal
  closeModal();
}

// Run saveEvent() when the Save button is clicked
saveEventBtn.addEventListener('click', saveEvent);

// DELETE EVENT

/**
 * Deletes a specific event using its date and ID.
 *
 * @param {string} date - Date of the event
 * @param {number} id - Unique ID of the event
 */
function deleteEvent(date, id) {

  // Stop if there are no events for this date
  if (!events[date]) return;

  // Keep all events except the one matching the given ID
  events[date] = events[date].filter(e => e.id !== id);

  // If there are no events remaining,
  // remove the date from the events object.
  if (events[date].length === 0) {
    delete events[date];
  }

  // Save the updated events to LocalStorage
  localStorage.setItem(
    'calendarEventsDetailed',
    JSON.stringify(events)
  );

  // Update calendar event indicators
  renderCalendarTags();

  // Update the event details section
  updateDetailsSection();
}

// RENDER CALENDAR EVENT TAGS

// Displays a small event label inside calendar cells when a date has at least one event.

function renderCalendarTags() {

  // Check every calendar date cell
  dateCells.forEach(cell => {

    // Get the date from the data-date attribute
    const date = cell.getAttribute('data-date');

    // Find any old event indicators
    const oldTags = cell.querySelectorAll('.event-indicator');

    // Remove old indicators before creating new ones
    oldTags.forEach(t => t.remove());

    // Check if this date has one or more events
    if (events[date] && events[date].length > 0) {

      // Get the first event for this date
      const topEvent = events[date][0];

      // Create a new <span> element
      const indicator = document.createElement('span');

      // Give it the event-indicator CSS class
      indicator.className = 'event-indicator';

      // Display the event title.
      // If the title is longer than 7 characters,
      // shorten it to 5 characters and add "..".
      indicator.textContent =
        topEvent.title.length > 7
          ? topEvent.title.slice(0, 5) + '..'
          : topEvent.title;

      // Add the event indicator inside the calendar cell
      cell.appendChild(indicator);
    }

  });
}

// UPDATE EVENT DETAILS SECTION

//Displays all events belonging to the selected date.
function updateDetailsSection() {

  // Update the heading with the selected date
  detailsHeader.textContent =
    `Events for ${formatDisplayDate(selectedDate)}`;

  // Clear the previous event list
  eventList.innerHTML = '';

  // Get events for the selected date.
  // If there are none, use an empty array.
  const dayEvents = events[selectedDate] || [];

  // NO EVENTS

  // Check if there are no events
  if (dayEvents.length === 0) {

    // Display a message telling the user there are no events
    eventList.innerHTML = `
      <div class="no-events-text">
        No events for this day.
        Click "+ Add" to create one.
      </div>
    `;

    // Stop the function here
    return;
  }

  // DISPLAY EVENTS

  // Loop through every event for the selected date
  dayEvents.forEach(evt => {

    // Create a container for the event
    const item = document.createElement('div');

    // Apply the event-item CSS class
    item.className = 'event-item';

    // Create a container for event information
    const infoDiv = document.createElement('div');

    // Apply the event-info CSS class
    infoDiv.className = 'event-info';

    // EVENT TITLE

    // Create a span for the event title
    const titleSpan = document.createElement('span');

    // Apply the title CSS class
    titleSpan.className = 'event-item-title';

    // Put the event title inside the span
    titleSpan.textContent = evt.title;

    // Add the title to the event information container
    infoDiv.appendChild(titleSpan);

    // EVENT TIME

    // Only display the time if the user entered one
    if (evt.time) {

      // Create a span for the time
      const timeSpan = document.createElement('span');

      // Apply the description CSS class
      timeSpan.className = 'event-item-desc';

      // Display the time
      timeSpan.textContent = `Time: ${evt.time}`;

      // Add the time to the event information
      infoDiv.appendChild(timeSpan);
    }

    // EVENT DESCRIPTION

    // Only display the description if it exists
    if (evt.desc) {

      // Create a span for the description
      const descSpan = document.createElement('span');

      // Apply the description CSS class
      descSpan.className = 'event-item-desc';

      // Put the description inside the span
      descSpan.textContent = evt.desc;

      // Add the description to the event information
      infoDiv.appendChild(descSpan);
    }

    // DELETE BUTTON

    // Create a button for deleting the event
    const deleteBtn = document.createElement('button');

    // Apply the delete button CSS class
    deleteBtn.className = 'delete-btn';

    const editBtn = document.createElement('button');

    editBtn.className = 'edit-btn';

    // Add a trash-can SVG icon inside the button
    deleteBtn.innerHTML = `
      <svg
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
      </svg>
    `;

    // When the delete button is clicked,
    // call deleteEvent() using the selected date and event ID.
    deleteBtn.addEventListener(
      'click',
      () => deleteEvent(selectedDate, evt.id)
    );

      editBtn.addEventListener(
      'click',
      () => editEvent(selectedDate, evt.id)
    );

    // ADD ELEMENTS TO EVENT CARD

    // Add event information to the event card
    item.appendChild(infoDiv);

    // Add delete button to the event card
    item.appendChild(deleteBtn);

     item.appendChild(editBtn);

    // Add the complete event card to the event list
    eventList.appendChild(item);

  });
}

// INITIAL UI RENDERING
// Display event indicators on the calendar
renderCalendarTags();

// Display the events for the initially selected date
updateDetailsSection();