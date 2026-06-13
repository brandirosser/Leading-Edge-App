import { useState, useEffect } from 'react';

interface TaskItem {
  id?: number;
  title: string;
  description: string;
  isCompleted: boolean;
}

const API_URL = 'http://localhost:5134/api/tasks'; // Your exact backend port

export default function App() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData = { title, description, isCompleted: false };

    if (editingId) {
      await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskData, id: editingId })
      });
      setEditingId(null);
    } else {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
    }

    setTitle('');
    setDescription('');
    fetchTasks();
  };

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id || null);
    setTitle(task.title);
    setDescription(task.description);
  };

  const toggleComplete = async (task: TaskItem) => {
    await fetch(`${API_URL}/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, isCompleted: !task.isCompleted })
    });
    fetchTasks();
  };

  const deleteTask = async (id: number) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchTasks();
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: '300px 1fr', 
      gap: '40px', 
      maxWidth: '1200px', 
      margin: '40px auto', 
      padding: '20px',
      fontFamily: '"Courier New", Courier, monospace'
    }}>
      
      {/* LEFT COLUMN: The Input Sidebar */}
      <aside style={{ backgroundColor: '#000000', padding: '20px', borderRadius: '8px', height: 'fit-content' }}>
        <h2 style={{ color: '#fffffe', marginTop: 0 }}>
          {editingId ? 'Edit Task' : 'Create Task'}
        </h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="text" 
            placeholder="Task Title..." 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            style={{ padding: '10px', background: '#0f0f12', border: '1px solid #ff0000', color: '#fff', borderRadius: '4px' }}
          />
          <textarea 
            placeholder="Task Description..." 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            style={{ padding: '10px', background: '#0f0f12', border: '1px solid #ff0000', color: '#fff', borderRadius: '4px', minHeight: '80px' }}
          />
          <button type="submit" style={{ padding: '10px', cursor: 'pointer', backgroundColor: '#ff0000', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
            {editingId ? 'Update Task' : 'Add Task'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setTitle(''); setDescription(''); }} style={{ padding: '5px', background: 'none', border: 'none', color: '#a7a9be', cursor: 'pointer' }}>
              Cancel Edit
            </button>
          )}
        </form>
      </aside>

      {/* RIGHT COLUMN: The Dashboard Grid */}
      <main>
        <h1 style={{ color: '#fffffe', marginTop: 0, marginBottom: '20px', borderBottom: '2px solid #ff0000', paddingBottom: '20px' }}>
          Task List
        </h1>
        
        {tasks.length === 0 ? (
          <p style={{ color: '#a7a9be', fontStyle: 'italic', marginTop: '20px' }}>No Current Tasks</p>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '20px', 
            marginTop: '20px' 
          }}>
            {tasks.map((task) => (
              <div key={task.id} style={{ 
                backgroundColor: '#16161a', 
                borderLeft: task.isCompleted ? '4px solid #00ebc7' : '4px solid #ff0000',
                padding: '20px', 
                borderRadius: '4px',
                opacity: task.isCompleted ? 0.6 : 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
              }}>
                <div>
                  <h3 style={{ margin: '0 0 8px 0', color: '#fffffe', textDecoration: task.isCompleted ? 'line-through' : 'none' }}>
                    {task.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '14px', color: '#a7a9be', lineHeight: '1.4' }}>
                    {task.description}
                  </p>
                </div>

                {/* Minimalist Icon Action Buttons */}
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '20px', fontSize: '14px', borderTop: '1px solid #2d2d34', paddingTop: '10px' }}>
                  <button onClick={() => toggleComplete(task)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: task.isCompleted ? '#00ebc7' : '#a7a9be', padding: 0 }}>
                    {task.isCompleted ? '✕ Undo' : '✓ Done'}
                  </button>
                  <button onClick={() => startEdit(task)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fffffe', padding: 0 }}>
                    ✎ Edit
                  </button>
                  <button onClick={() => deleteTask(task.id!)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff0000', padding: 0 }}>
                    🗙 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

    </div>
  );
}