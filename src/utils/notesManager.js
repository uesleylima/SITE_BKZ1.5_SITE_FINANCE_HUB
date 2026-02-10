import { supabase } from '@/lib/customSupabaseClient';

export const addNote = async (userId, opportunityId, noteText) => {
  try {
    const { data, error } = await supabase
      .from('user_notes')
      .insert({
        user_id: userId,
        opportunity_id: opportunityId,
        note_text: noteText
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error adding note:', error);
    return { success: false, error };
  }
};

export const deleteNote = async (noteId) => {
  try {
    const { error } = await supabase
      .from('user_notes')
      .delete()
      .eq('id', noteId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error deleting note:', error);
    return { success: false, error };
  }
};

export const getUserNotes = async (userId, opportunityId) => {
  try {
    const { data, error } = await supabase
      .from('user_notes')
      .select('*')
      .eq('user_id', userId)
      .eq('opportunity_id', opportunityId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching notes:', error);
    return { success: false, error };
  }
};