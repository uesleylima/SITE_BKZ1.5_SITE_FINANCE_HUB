import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { getUserNotes, addNote, deleteNote } from '@/utils/notesManager';
import { Loader2, Trash2, StickyNote } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const NotesSection = ({ opportunity }) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && opportunity) {
       loadNotes();
    }
  }, [user, opportunity]);

  const loadNotes = async () => {
    setLoading(true);
    const { data } = await getUserNotes(user.id, opportunity.id);
    if (data) setNotes(data);
    setLoading(false);
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setSubmitting(true);
    const { success, data } = await addNote(user.id, opportunity.id, newNote);
    if (success && data) {
       setNotes([data, ...notes]);
       setNewNote('');
    }
    setSubmitting(false);
  };

  const handleDeleteNote = async (id) => {
    const { success } = await deleteNote(id);
    if (success) {
       setNotes(notes.filter(n => n.id !== id));
    }
  };

  return (
    <div className="space-y-4">
       <h3 className="text-sm font-bold text-[#e94560] uppercase tracking-wider flex items-center gap-2">
          <StickyNote className="w-4 h-4" /> Suas Anotações
       </h3>
       
       <div className="bg-[#16213e] p-3 rounded-lg border border-[#0f3460]">
          <Textarea 
             value={newNote}
             onChange={e => setNewNote(e.target.value)}
             placeholder="Adicione uma observação pessoal sobre esta oportunidade..."
             className="bg-[#1a1a2e] border-[#0f3460] text-white text-sm min-h-[80px] mb-2 focus:ring-[#e94560]"
          />
          <div className="flex justify-end">
             <Button 
                onClick={handleAddNote} 
                disabled={submitting || !newNote.trim()}
                size="sm"
                className="bg-[#e94560] hover:bg-[#c0394d] text-white h-7 text-xs"
             >
                {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Salvar Nota"}
             </Button>
          </div>
       </div>

       <ScrollArea className="h-[200px] w-full pr-2">
          {loading ? (
             <div className="text-center py-4 text-slate-500 text-xs">Carregando notas...</div>
          ) : notes.length === 0 ? (
             <div className="text-center py-4 text-slate-500 text-xs italic">Nenhuma anotação ainda.</div>
          ) : (
             <div className="space-y-3">
                {notes.map(note => (
                   <div key={note.id} className="bg-[#16213e] p-3 rounded border border-[#0f3460] relative group">
                      <p className="text-sm text-slate-300 whitespace-pre-wrap">{note.note_text}</p>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                         <span className="text-[10px] text-slate-500">
                            {format(new Date(note.created_at), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                         </span>
                         <button 
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                         >
                            <Trash2 className="w-3 h-3" />
                         </button>
                      </div>
                   </div>
                ))}
             </div>
          )}
       </ScrollArea>
    </div>
  );
};

export default NotesSection;