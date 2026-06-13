import { useState, useEffect } from 'react';

interface TaskItem {
  id?: number;
  title: string;
  description: string;
  isCompleted: boolean;
}

const API_URL = 'http://localhost:5134/api/tasks'; // Check your dotnet terminal output for your port!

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
      // Update
      await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskData, id: editingId })
      });
      setEditingId(null);
    } else {
      // Create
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
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Task Manager</h1>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Task Title" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          style={{ padding: '10px' }}
        />
        <textarea 
          placeholder="Task Description" 
          value={description} 
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: '10px' }}
        />
        <button type="submit" style={{ padding: '10px', cursor: 'pointer', backgroundColor: '#0070f3', color: '#fff', border: 'none' }}>
          {editingId ? 'Update Task' : 'Add Task'}
        </button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map((task) => (
          <li key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #ccc' }}>
            <div>
              <span style={{ textDecoration: task.isCompleted ? 'line-through' : 'none', fontWeight: 'bold' }}>
                {task.title}
              </span>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#666' }}>{task.description}</p>
            </div>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button onClick={() => toggleComplete(task)}>{task.isCompleted ? 'Undo' : 'Complete'}</button>
              <button onClick={() => startEdit(task)}>Edit</button>
              <button onClick={() => deleteTask(task.id!)} style={{ color: 'red' }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}