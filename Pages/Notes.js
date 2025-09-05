import React, { useState, useEffect } from "react";
import { Note } from "@/entities/Note";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  StickyNote, 
  Plus, 
  Search,
  Pin,
  Edit,
  Trash2,
  Tag
} from "lucide-react";

const CATEGORIES = [
  { value: "general", label: "General", color: "bg-gray-100 text-gray-800" },
  { value: "ideas", label: "Ideas", color: "bg-purple-100 text-purple-800" },
  { value: "reminders", label: "Reminders", color: "bg-yellow-100 text-yellow-800" },
  { value: "contacts", label: "Contacts", color: "bg-blue-100 text-blue-800" },
  { value: "inspiration", label: "Inspiration", color: "bg-pink-100 text-pink-800" },
  { value: "budget", label: "Budget", color: "bg-green-100 text-green-800" },
  { value: "timeline", label: "Timeline", color: "bg-orange-100 text-orange-800" }
];

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "general",
    tags: [],
    pinned: false
  });

  const [newTag, setNewTag] = useState("");

  useEffect(() => {
    loadNotes();
  }, []);

  useEffect(() => {
    let filtered = notes;

    if (searchTerm) {
      filtered = filtered.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (filterCategory !== "all") {
      filtered = filtered.filter(note => note.category === filterCategory);
    }

    // Sort by pinned first, then by creation date
    filtered.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.created_date) - new Date(a.created_date);
    });

    setFilteredNotes(filtered);
  }, [notes, searchTerm, filterCategory]);

  const loadNotes = async () => {
    try {
      const noteList = await Note.list('-created_date');
      setNotes(noteList);
    } catch (error) {
      console.error("Error loading notes:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await Note.update(editingNote.id, formData);
      } else {
        await Note.create(formData);
      }

      resetForm();
      loadNotes();
    } catch (error) {
      console.error("Error saving note:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      category: "general",
      tags: [],
      pinned: false
    });
    setEditingNote(null);
    setShowDialog(false);
  };

  const handleEdit = (note) => {
    setFormData({
      title: note.title,
      content: note.content,
      category: note.category,
      tags: note.tags || [],
      pinned: note.pinned || false
    });
    setEditingNote(note);
    setShowDialog(true);
  };

  const handleDelete = async (id) => {
    try {
      await Note.delete(id);
      loadNotes();
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const togglePin = async (note) => {
    try {
      await Note.update(note.id, { ...note, pinned: !note.pinned });
      loadNotes();
    } catch (error) {
      console.error("Error updating pin status:", error);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag.trim()]
      });
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wedding Notes</h1>
          <p className="text-gray-600 mt-1">Capture ideas, reminders, and inspiration</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-rose-600 hover:bg-rose-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Note
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="text-sm text-gray-600 flex items-center">
              <StickyNote className="w-4 h-4 mr-2" />
              {filteredNotes.length} notes
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredNotes.map((note) => {
          const category = CATEGORIES.find(c => c.value === note.category);
          return (
            <Card 
              key={note.id} 
              className={`relative group hover:shadow-lg transition-all duration-300 ${
                note.pinned ? 'ring-2 ring-yellow-300 bg-yellow-50' : 'bg-white/80 backdrop-blur-sm'
              } border-rose-100`}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {note.title}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => togglePin(note)}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                      note.pinned ? 'opacity-100 text-yellow-600' : ''
                    }`}
                  >
                    <Pin className={`w-4 h-4 ${note.pinned ? 'fill-current' : ''}`} />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={category?.color}>
                    {category?.label}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    {new Date(note.created_date).toLocaleDateString()}
                  </span>
                </div>
              </CardHeader>
              
              <CardContent className="pb-4">
                <p className="text-gray-700 text-sm line-clamp-4 mb-4">
                  {note.content}
                </p>
                
                {note.tags && note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {note.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        <Tag className="w-2 h-2 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                    {note.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{note.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}
                
                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(note)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(note.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredNotes.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="text-center py-12">
            <StickyNote className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {notes.length === 0 ? "No notes yet" : "No notes match your search"}
            </p>
            <p className="text-sm text-gray-400">
              {notes.length === 0 ? "Create your first note to get started" : "Try adjusting your search criteria"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingNote ? 'Edit Note' : 'Add Note'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Note title"
                required
              />
            </div>

            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                placeholder="Write your note here..."
                rows={6}
                required
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({...formData, category: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tags</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add a tag"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag} size="sm">
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.tags.map((tag, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="cursor-pointer hover:bg-red-100"
                    onClick={() => removeTag(tag)}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700">
                {editingNote ? 'Update' : 'Add'} Note
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}