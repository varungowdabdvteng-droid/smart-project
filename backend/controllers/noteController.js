const Note = require('../models/noteModel');

// @desc    Get all notes
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res, next) => {
    try {
        const { search } = req.query;
        const notes = await Note.getAll(req.user.id, search);
        res.status(200).json(notes);
    } catch (error) {
        next(error);
    }
};

// @desc    Create new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res, next) => {
    try {
        const { title, content } = req.body;

        if (!title) {
            res.status(400);
            throw new Error('Please add a note title');
        }

        const noteId = await Note.create({
            user_id: req.user.id,
            title,
            content
        });

        const newNote = await Note.getById(noteId, req.user.id);
        res.status(201).json(newNote);
    } catch (error) {
        next(error);
    }
};

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res, next) => {
    try {
        const { title, content } = req.body;
        const noteId = req.params.id;

        const note = await Note.getById(noteId, req.user.id);
        if (!note) {
            res.status(404);
            throw new Error('Note not found');
        }

        const updated = await Note.update(noteId, req.user.id, {
            title: title || note.title,
            content: content || note.content
        });

        const updatedNote = await Note.getById(noteId, req.user.id);
        res.status(200).json(updatedNote);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res, next) => {
    try {
        const noteId = req.params.id;
        const deleted = await Note.delete(noteId, req.user.id);

        if (deleted) {
            res.status(200).json({ id: noteId, message: 'Note removed' });
        } else {
            res.status(404);
            throw new Error('Note not found');
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotes,
    createNote,
    updateNote,
    deleteNote
};
