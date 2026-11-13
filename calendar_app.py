# to run the code go to terminal and type python calendar_app.py 

import tkinter as tk
from tkinter import ttk, messagebox
import json
import os
from datetime import datetime

# CONSTANTS & CONFIGURATION
# File path for persistent storage (saves events across program restarts)
DATA_FILE = "calendar_events.json"

class CalendarApp(tk.Tk):
    """
    Main Application Window Class extending Tkinter's root window.
    Handles UI layout, state management, event handlers, and data persistence.
    """
    def __init__(self):
        super().__init__()

        #Window Setup
        self.title("Interactive Web Calendar (Python)")
        self.geometry("380x680")
        self.resizable(False, False)  # Fixed window dimensions
        self.configure(bg="#f1f5f9")   # Light gray background matching web UI

        # --- Application State Variables ---
        self.selected_date = "2026-10-20"  # Currently selected active date
        self.events = self.load_events()   # Load saved events or default seed data
        self.cell_widgets = {}             # Map to track date cells for dynamic updates

        #Custom Component Styles
        self.setup_styles()

        #Root Layout Container
        self.container = tk.Frame(self, bg="#f1f5f9")
        self.container.pack(fill="both", expand=True, padx=16, pady=16)

        # --- Construct UI Cards ---
        self.create_calendar_card() # Top grid component
        self.create_details_card()  # Bottom details list component

        # --- Initial Rendering Cycle ---
        self.render_calendar_tags()
        self.update_details_section()

    # STYLES & PERSISTENCE HELPERS
    def setup_styles(self):
        """Configures ttk button styles matching the web theme."""
        self.style = ttk.Style()
        self.style.theme_use("clam")
        
        # Primary blue action button style (+ Add / Save)
        self.style.configure(
            "Primary.TButton",
            font=("Segoe UI", 9, "bold"),
            background="#2563eb",
            foreground="#ffffff",
            bordercolor="#2563eb",
            focusthickness=0
        )
        self.style.map("Primary.TButton", background=[("active", "#1d4ed8")])

    def load_events(self):
        """
        Reads stored events from JSON file if it exists; 
        otherwise returns default initial data.
        """
        if os.path.exists(DATA_FILE):
            try:
                with open(DATA_FILE, "r") as f:
                    return json.load(f)
            except Exception:
                pass  # Fall back to seed data if file read fails

        # Initial seed data matching user layout
        return {
            "2026-10-08": [{"id": 1, "title": "Exam", "time": "8:00 AM", "desc": "Computer Science Midterm"}],
            "2026-10-15": [{"id": 2, "title": "302 Ex...", "time": "1:00 PM", "desc": "Project Submission"}],
            "2026-10-20": [
                {"id": 3, "title": "Study Session", "time": "10:00 AM - 12:00 PM", "desc": "Prep for CSElec exam"},
                {"id": 4, "title": "Team Meeting", "time": "3:30 PM - 4:30 PM", "desc": "Project status update"}
            ]
        }

    def save_events_to_disk(self):
        """Serializes current in-memory events dictionary to JSON storage."""
        with open(DATA_FILE, "w") as f:
            json.dump(self.events, f, indent=2)

    # 1. TOP CALENDAR GRID CARD
    def create_calendar_card(self):
        """Builds the month header and 7-column calendar grid widget."""
        card = tk.Frame(self.container, bg="#ffffff", bd=0, highlightthickness=0)
        card.pack(fill="x", pady=(0, 16), ipady=10, ipadx=10)

        # Header Bar (Month Title + Add Button) 
        header = tk.Frame(card, bg="#ffffff")
        header.pack(fill="x", padx=10, pady=(5, 12))

        title = tk.Label(
            header, text="October 2026", font=("Segoe UI", 14, "bold"),
            bg="#ffffff", fg="#0f172a"
        )
        title.pack(side="left")

        # Open event dialog when '+ Add' is clicked
        add_btn = ttk.Button(
            header, text="+ Add", style="Primary.TButton",
            command=self.open_add_event_modal, width=8
        )
        add_btn.pack(side="right")

        # --- Calendar Grid Container ---
        grid_frame = tk.Frame(card, bg="#ffffff")
        grid_frame.pack(fill="x", padx=10)

        # Render Day Column Headers (S, M, T, W, T, F, S)
        days = ["S", "M", "T", "W", "T", "F", "S"]
        for i, d in enumerate(days):
            lbl = tk.Label(
                grid_frame, text=d, font=("Segoe UI", 9, "bold"),
                bg="#ffffff", fg="#64748b"
            )
            lbl.grid(row=0, column=i, pady=(0, 6), sticky="nsew")
            grid_frame.columnconfigure(i, weight=1)

        # Render Previous Month Muted Cells (Sep 27 - Sep 30)
        muted_days = [27, 28, 29, 30]
        for i, day in enumerate(muted_days):
            lbl = tk.Label(
                grid_frame, text=str(day), font=("Segoe UI", 9),
                bg="#f8fafc", fg="#cbd5e1", width=4, height=2
            )
            lbl.grid(row=1, column=i, padx=2, pady=2, sticky="nsew")

        # Render Active Month Days (October 1 to 31, 2026)
        row, col = 1, len(muted_days)
        for day in range(1, 32):
            day_str = f"{day:02d}"
            date_key = f"2026-10-{day_str}"

            # Individual day cell container
            cell_frame = tk.Frame(grid_frame, bg="#f8fafc", cursor="hand2")
            cell_frame.grid(row=row, column=col, padx=2, pady=2, sticky="nsew")

            num_label = tk.Label(
                cell_frame, text=str(day), font=("Segoe UI", 9),
                bg="#f8fafc", fg="#334155"
            )
            num_label.pack(expand=True)

            # Bind mouse click event to select date (does NOT trigger modal)
            cell_frame.bind("<Button-1>", lambda e, k=date_key: self.select_date(k))
            num_label.bind("<Button-1>", lambda e, k=date_key: self.select_date(k))

            # Cache widget reference for active highlights and event tags
            self.cell_widgets[date_key] = {"frame": cell_frame, "label": num_label}

            # Wrap columns after Saturday (6)
            col += 1
            if col > 6:
                col = 0
                row += 1

        self.highlight_selected_cell()

    # 2. BOTTOM EVENT DETAILS CARD
    def create_details_card(self):
        """Builds the scrollable event list section displaying items for selected date."""
        card = tk.Frame(self.container, bg="#ffffff")
        card.pack(fill="both", expand=True)

        # Dynamic header text showing formatted selected date
        self.details_header = tk.Label(
            card, text="", font=("Segoe UI", 11, "bold"),
            bg="#ffffff", fg="#1e293b", anchor="w"
        )
        self.details_header.pack(fill="x", padx=16, pady=(14, 8))

        # Scrollable Canvas setup for listing events dynamically
        self.scroll_canvas = tk.Canvas(card, bg="#ffffff", highlightthickness=0)
        self.scrollbar = ttk.Scrollbar(card, orient="vertical", command=self.scroll_canvas.yview)
        
        self.event_list_frame = tk.Frame(self.scroll_canvas, bg="#ffffff")
        self.event_list_frame.bind(
            "<Configure>",
            lambda e: self.scroll_canvas.configure(scrollregion=self.scroll_canvas.bbox("all"))
        )

        self.scroll_canvas.create_window((0, 0), window=self.event_list_frame, anchor="nw")
        self.scroll_canvas.configure(yscrollcommand=self.scrollbar.set)

        self.scroll_canvas.pack(side="left", fill="both", expand=True, padx=(16, 0), pady=(0, 14))
        self.scrollbar.pack(side="right", fill="y", padx=(0, 8), pady=(0, 14))

    # 3. ADD EVENT POPUP MODAL
    def open_add_event_modal(self):
        """Pops up a modal dialog with input fields to create a new event."""
        modal = tk.Toplevel(self)
        modal.title("Add Event")
        modal.geometry("300x310")
        modal.resizable(False, False)
        modal.configure(bg="#ffffff")
        modal.transient(self)
        modal.grab_set()  # Freeze parent interaction while modal is active

        # Center popup window relative to main application window
        x = self.winfo_x() + (self.winfo_width() // 2) - 150
        y = self.winfo_y() + (self.winfo_height() // 2) - 155
        modal.geometry(f"+{x}+{y}")

        frame = tk.Frame(modal, bg="#ffffff", padx=16, pady=16)
        frame.pack(fill="both", expand=True)

        # --- Form Input Fields ---
        tk.Label(frame, text="Event Title:", bg="#ffffff", font=("Segoe UI", 9, "bold")).pack(anchor="w")
        title_entry = ttk.Entry(frame)
        title_entry.pack(fill="x", pady=(2, 8))
        title_entry.focus()

        tk.Label(frame, text="Time (e.g. 10:00 AM):", bg="#ffffff", font=("Segoe UI", 9, "bold")).pack(anchor="w")
        time_entry = ttk.Entry(frame)
        time_entry.pack(fill="x", pady=(2, 8))

        tk.Label(frame, text="Description:", bg="#ffffff", font=("Segoe UI", 9, "bold")).pack(anchor="w")
        desc_text = tk.Text(frame, height=3, font=("Segoe UI", 9), bd=1, relief="solid")
        desc_text.pack(fill="x", pady=(2, 12))

        def save_event():
            """Reads inputs, appends new event to selected date state, and updates disk/UI."""
            title = title_entry.get().strip()
            time_val = time_entry.get().strip()
            desc_val = desc_text.get("1.0", tk.END).strip()

            if not title:
                messagebox.showwarning("Validation Error", "Please enter an event title.", parent=modal)
                return

            # Ensure date array exists
            if self.selected_date not in self.events:
                self.events[self.selected_date] = []

            # Append event object
            self.events[self.selected_date].append({
                "id": int(datetime.now().timestamp() * 1000), # Unique timestamp ID
                "title": title,
                "time": time_val,
                "desc": desc_val
            })

            # Save and refresh components
            self.save_events_to_disk()
            self.render_calendar_tags()
            self.update_details_section()
            modal.destroy()

        # Modal Action Buttons
        btn_frame = tk.Frame(frame, bg="#ffffff")
        btn_frame.pack(fill="x")

        cancel_btn = ttk.Button(btn_frame, text="Cancel", command=modal.destroy)
        cancel_btn.pack(side="right", padx=(6, 0))

        save_btn = ttk.Button(btn_frame, text="Save", style="Primary.TButton", command=save_event)
        save_btn.pack(side="right")

    # HELPER LOGIC & DYNAMIC UI RENDERERS
    def select_date(self, date_key):
        """Updates active date selection when a user clicks a calendar grid cell."""
        self.selected_date = date_key
        self.highlight_selected_cell()
        self.update_details_section()

    def highlight_selected_cell(self):
        """Applies active blue background to currently selected cell and resets others."""
        for key, widgets in self.cell_widgets.items():
            frame = widgets["frame"]
            lbl = widgets["label"]

            if key == self.selected_date:
                frame.configure(bg="#2563eb")
                lbl.configure(bg="#2563eb", fg="#ffffff", font=("Segoe UI", 9, "bold"))
            else:
                frame.configure(bg="#f8fafc")
                lbl.configure(bg="#f8fafc", fg="#334155", font=("Segoe UI", 9))

        self.render_calendar_tags()

    def render_calendar_tags(self):
        """Draws small event badge indicators inside calendar grid date cells."""
        for key, widgets in self.cell_widgets.items():
            frame = widgets["frame"]

            # Remove previous tag widgets before redrawing
            for child in frame.winfo_children():
                if getattr(child, "is_tag", False):
                    child.destroy()

            # Display badge for dates containing events
            day_events = self.events.get(key, [])
            if day_events:
                top_title = day_events[0]["title"]
                display_text = top_title[:5] + ".." if len(top_title) > 7 else top_title

                # Dynamic badge color inversion for active date cell
                is_selected = (key == self.selected_date)
                bg_color = "#ffffff" if is_selected else "#3b82f6"
                fg_color = "#2563eb" if is_selected else "#ffffff"

                tag = tk.Label(
                    frame, text=display_text, font=("Segoe UI", 6, "bold"),
                    bg=bg_color, fg=fg_color, padx=2, pady=0
                )
                tag.is_tag = True # Custom flag identifier
                tag.pack(side="bottom", pady=(0, 2))

    def update_details_section(self):
        """Re-renders event list items in the bottom card for currently selected date."""
        # Format date for header label
        dt = datetime.strptime(self.selected_date, "%Y-%m-%d")
        formatted_date = dt.strftime("%B %d, %Y")
        self.details_header.configure(text=f"Events for {formatted_date}")

        # Clear existing list children
        for widget in self.event_list_frame.winfo_children():
            widget.destroy()

        day_events = self.events.get(self.selected_date, [])

        # Empty state message
        if not day_events:
            empty_lbl = tk.Label(
                self.event_list_frame, text="No events for this day. Click '+ Add' to create one.",
                font=("Segoe UI", 9, "italic"), bg="#ffffff", fg="#94a3b8"
            )
            empty_lbl.pack(pady=10)
            return

        # Render event cards with left accent border and delete button
        for evt in day_events:
            item = tk.Frame(self.event_list_frame, bg="#f8fafc", bd=0)
            item.pack(fill="x", pady=4, ipadx=8, ipady=6)

            # Blue left accent line
            bar = tk.Frame(item, bg="#3b82f6", width=4)
            bar.pack(side="left", fill="y", padx=(0, 8))

            # Text content
            info = tk.Frame(item, bg="#f8fafc")
            info.pack(side="left", fill="both", expand=True)

            t_lbl = tk.Label(
                info, text=evt["title"], font=("Segoe UI", 9, "bold"),
                bg="#f8fafc", fg="#1e293b", anchor="w"
            )
            t_lbl.pack(fill="x")

            if evt.get("time"):
                time_lbl = tk.Label(
                    info, text=f"Time: {evt['time']}", font=("Segoe UI", 8),
                    bg="#f8fafc", fg="#64748b", anchor="w"
                )
                time_lbl.pack(fill="x")

            if evt.get("desc"):
                desc_lbl = tk.Label(
                    info, text=evt["desc"], font=("Segoe UI", 8),
                    bg="#f8fafc", fg="#64748b", anchor="w"
                )
                desc_lbl.pack(fill="x")

            # Inline Delete (X) button
            del_btn = tk.Button(
                item, text="✕", font=("Segoe UI", 9, "bold"),
                bg="#f8fafc", fg="#94a3b8", bd=0, cursor="hand2",
                activebackground="#fee2e2", activeforeground="#ef4444",
                command=lambda e_id=evt["id"]: self.delete_event(e_id)
            )
            del_btn.pack(side="right", padx=4)

    def delete_event(self, event_id):
        """Removes an event entry by ID and updates storage and UI elements."""
        if self.selected_date in self.events:
            self.events[self.selected_date] = [
                e for e in self.events[self.selected_date] if e["id"] != event_id
            ]
            # Remove key if no events remain for date
            if not self.events[self.selected_date]:
                del self.events[self.selected_date]

            self.save_events_to_disk()
            self.render_calendar_tags()
            self.update_details_section()
            
# APPLICATION ENTRY POINT
if __name__ == "__main__":
    app = CalendarApp()
    app.mainloop()