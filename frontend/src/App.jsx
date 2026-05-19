import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle2, Circle, Trash2, Plus, Sparkles, Loader2, Pencil, Check, X } from 'lucide-react';

const API_BASE = import.meta.env.DEV ? 'http://localhost:5000/api/todos' : '/api/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_BASE);
      setTodos(res.data);
    } catch (error) {
      console.error('Failed to fetch todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    
    try {
      const res = await axios.post(API_BASE, { title: newTodo });
      setTodos([...todos, res.data]);
      setNewTodo('');
    } catch (error) {
      console.error('Failed to add todo:', error);
    }
  };

  const updateTodo = async (id, data) => {
    try {
      const res = await axios.put(`${API_BASE}/${id}`, data);
      setTodos(todos.map(todo => todo._id === id ? res.data : todo));
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const saveEdit = (id) => {
    if (!editTitle.trim()) return;
    updateTodo(id, { title: editTitle });
    setEditingId(null);
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE}/${id}`);
      setTodos(todos.filter(todo => todo._id !== id));
    } catch (error) {
      console.error('Failed to delete todo:', error);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex items-center justify-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-rose-600/20 blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md mx-auto z-10 animate-fade-in">
        <div className="glass-panel rounded-3xl p-6 md:p-8">
          
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-rose-400 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              Tasks
            </h1>
            <div className="text-sm font-medium text-slate-400 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
              {todos.filter(t => t.completed).length} / {todos.length} Done
            </div>
          </div>

          <form onSubmit={addTodo} className="mb-8 relative animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full glass-input rounded-2xl py-4 pl-5 pr-14 text-slate-100 placeholder:text-slate-500"
            />
            <button 
              type="submit"
              disabled={!newTodo.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl transition-colors duration-200"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>

          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
              </div>
            ) : todos.length === 0 ? (
              <div className="text-center py-10 text-slate-500 animate-fade-in">
                No tasks yet. Add one above!
              </div>
            ) : (
              todos.map((todo, index) => (
                <div 
                  key={todo._id} 
                  className="group flex items-center justify-between p-4 rounded-2xl glass-input animate-slide-up hover:border-slate-600/50"
                  style={{ animationDelay: `${0.1 + (index * 0.05)}s` }}
                >
                  {editingId === todo._id ? (
                    <div className="flex items-center gap-2 flex-1 w-full">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(todo._id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="flex-1 bg-slate-800/80 border border-indigo-500/50 rounded-xl px-3 py-1.5 text-slate-100 outline-none"
                      />
                      <button onClick={() => saveEdit(todo._id)} className="p-1.5 text-emerald-400 hover:bg-emerald-400/10 rounded-lg">
                        <Check className="w-5 h-5" />
                      </button>
                      <button onClick={() => setEditingId(null)} className="p-1.5 text-slate-400 hover:bg-slate-400/10 rounded-lg">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div 
                        className="flex items-start gap-4 flex-1 cursor-pointer mr-2"
                        onClick={() => updateTodo(todo._id, { completed: !todo.completed })}
                      >
                        <button className={`mt-1 flex-shrink-0 transition-colors duration-300 ${todo.completed ? 'text-emerald-400' : 'text-slate-500 group-hover:text-indigo-400'}`}>
                          {todo.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                        </button>
                        <span className={`text-lg line-clamp-3 break-all transition-all duration-300 ${todo.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                          {todo.title}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button 
                          onClick={() => {
                            setEditingId(todo._id);
                            setEditTitle(todo.title);
                          }}
                          className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-xl transition-all duration-200"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteTodo(todo._id)}
                          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-xl transition-all duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default App;
