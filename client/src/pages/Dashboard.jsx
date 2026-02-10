import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { LogOut, Plus, Trash2, CheckCircle, Circle, Search } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:5000/api/tasks';
  const config = {
    headers: { Authorization: localStorage.getItem('token') }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API_URL, config);
      setTasks(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching tasks");
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask) return;
    try {
      const res = await axios.post(API_URL, { title: newTask }, config);
      setTasks([res.data, ...tasks]);
      setNewTask('');
    } catch (err) {
      console.error("Error adding task");
    }
  };

  const toggleTask = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    try {
      await axios.put(`${API_URL}/${id}`, { status: nextStatus }, config);
      setTasks(tasks.map(t => t._id === id ? { ...t, status: nextStatus } : t));
    } catch (err) {
      console.error("Error updating task");
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, config);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      console.error("Error deleting task");
    }
  };

  // Filter logic for Search
  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">TaskFlow Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 hidden sm:block">Welcome, <strong>{user?.name}</strong></span>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-red-500 hover:bg-red-50 px-3 py-1 rounded transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-6">
        {/* Profile Card & Search */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-4 rounded-xl shadow-sm border md:col-span-1">
            <h2 className="font-semibold text-gray-500 mb-2">User Profile</h2>
            <p className="text-lg font-bold">{user?.name}</p>
            <p className="text-sm text-gray-400">{user?.email}</p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border md:col-span-2 flex items-center gap-3">
            <Search className="text-gray-400" />
            <input 
              type="text" 
              placeholder="Search your tasks..." 
              className="w-full outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Task Input */}
        <form onSubmit={addTask} className="flex gap-2 mb-6">
          <input 
            type="text" 
            className="flex-1 p-3 rounded-lg border focus:ring-2 focus:ring-blue-400 outline-none"
            placeholder="Add a new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <button className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700">
            <Plus />
          </button>
        </form>

        {/* Task List */}
        <div className="space-y-3">
          {loading ? <p>Loading tasks...</p> : (
            filteredTasks.map(task => (
              <div key={task._id} className="bg-white p-4 rounded-lg shadow-sm border flex justify-between items-center group">
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleTask(task._id, task.status)}>
                    {task.status === 'completed' ? 
                      <CheckCircle className="text-green-500" /> : 
                      <Circle className="text-gray-300" />
                    }
                  </button>
                  <span className={task.status === 'completed' ? 'line-through text-gray-400' : ''}>
                    {task.title}
                  </span>
                </div>
                <button 
                  onClick={() => deleteTask(task._id)}
                  className="text-gray-300 hover:text-red-500 transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
          {!loading && filteredTasks.length === 0 && (
            <p className="text-center text-gray-500 mt-10">No tasks found. Start by adding one!</p>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;