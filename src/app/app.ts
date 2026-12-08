
import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Note } from "./model/note";
import { NoteService } from "./service/app.service";

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  notes: Note[] = [];

  searchTerm: string = '';

  showNoteForm: boolean = false;

  isEditMode: boolean = false;
  editingNoteId: number | null = null;

  newNote: Note = {
    title: '',
    content: ''
  };

  constructor(
    private noteService: NoteService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadNotes();
  }

  loadNotes(): void {
    this.noteService.getAllNotes().subscribe({
      next: (data) => {
        console.log('API response:', data);

        this.notes = [...data];

        console.log('Angular notes:', this.notes);

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading notes:', error);
      }
    });
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
  }


  get filteredNotes(): Note[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.notes;
    }

    return this.notes.filter(note =>
      (note.title ?? '').toLowerCase().includes(search) ||
      (note.content ?? '').toLowerCase().includes(search)
    );
  }

  openNoteForm(): void {
    this.isEditMode = false;
    this.editingNoteId = null;

    this.newNote = {
      title: '',
      content: ''
    };

    this.showNoteForm = true;
  }

  closeNoteForm(): void {
    this.showNoteForm = false;
    this.isEditMode = false;
    this.editingNoteId = null;
  }

  saveNote(): void {

    if (!this.newNote.title.trim() ||
      !this.newNote.content.trim()) {
      return;
    }

    if (this.isEditMode && this.editingNoteId !== null) {

      this.noteService.updateNote(
        this.editingNoteId,
        this.newNote
      ).subscribe({

        next: (updatedNote) => {
          console.log('Note updated:', updatedNote);

          this.closeNoteForm();
          this.loadNotes();
        },

        error: (error) => {
          console.error('Error updating note:', error);
          alert('Unable to update note.');
        }

      });

    } else {

      this.noteService.createNote(this.newNote).subscribe({

        next: (savedNote) => {
          console.log('Note saved:', savedNote);

          this.closeNoteForm();
          this.loadNotes();
        },

        error: (error) => {
          console.error('Error saving note:', error);
          alert('Unable to save note.');
        }

      });

    }
  }

  editNote(note: Note): void {
    this.isEditMode = true;
    this.editingNoteId = note.id!;

    this.newNote = {
      title: note.title,
      content: note.content
    };

    this.showNoteForm = true;
  }

  deleteNote(note: Note): void {

    if (note.id === undefined) {
      return;
    }

    if (!confirm(`Delete "${note.title}"?`)) {
      return;
    }

    this.noteService.deleteNote(note.id).subscribe({

      next: () => {
        console.log('Delete API successful');

        // Remove the deleted note immediately
        this.notes = this.notes.filter(
          existingNote => existingNote.id !== note.id
        );

        this.cdr.detectChanges();

        // Verify the latest data from backend
        this.loadNotes();
      },

      error: (error) => {
        console.error('Delete failed:', error);
        alert('Unable to delete note.');
      }

    });
  }
}
