import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import toast from 'react-hot-toast';
import { FaPlus, FaSignOutAlt, FaFileAlt } from 'react-icons/fa';

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [resumes, setResumes] = useState([]);
  const [search, setSearch] = useState('');
  const containerRef = useRef();

  // Highlight last updated resume
  const lastUpdatedId = location.state?.updatedResumeId;

  useEffect(() => {
    fetchResumes();
  }, []);

  useEffect(() => {
    if (lastUpdatedId && containerRef.current) {
      const el = document.getElementById(`resume-${lastUpdatedId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [lastUpdatedId, resumes]);

  const fetchResumes = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/login');
      return;
    }
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) toast.error('Failed to fetch resumes');
    else setResumes(data);
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) toast.error('Logout failed');
    else navigate('/login');
  };

  const filteredResumes = resumes.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 md:p-8 flex justify-between items-center">
          <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-2"><FaFileAlt/>My Resumes</h1>
          <div className="flex gap-3">
            <button onClick={()=>navigate('/resume/new')} className="flex items-center gap-2 bg-green-500 px-4 py-2 rounded-xl hover:bg-green-600"><FaPlus/>New Resume</button>
            <button onClick={logout} className="flex items-center gap-2 bg-red-500 px-4 py-2 rounded-xl hover:bg-red-600"><FaSignOutAlt/>Logout</button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-6">
          <input 
            type="text" 
            placeholder="Search resumes..." 
            value={search} 
            onChange={e=>setSearch(e.target.value)} 
            className="w-full px-4 py-3 border rounded-xl"
          />
        </div>

        {/* Resume List */}
        <div ref={containerRef} className="p-6 space-y-4">
          {filteredResumes.length === 0 && (
            <p className="text-gray-500">No resumes found. Click "New Resume" to create one.</p>
          )}
          {filteredResumes.map(r=>(
            <div 
              key={r.id} 
              id={`resume-${r.id}`}
              onClick={()=>navigate(`/resume/${r.id}`)}
              className={`cursor-pointer p-4 rounded-xl shadow-md flex justify-between items-center hover:bg-blue-50 transition ${
                r.id === lastUpdatedId ? 'border-2 border-blue-500 bg-blue-100' : 'bg-white'
              }`}
            >
              <div>
                <h2 className="text-xl font-semibold">{r.title || 'Untitled Resume'}</h2>
                <p className="text-gray-600 text-sm">{new Date(r.created_at).toLocaleDateString()}</p>
              </div>
              <img src={r.avatar || '/default-avatar.png'} alt="avatar" className="w-12 h-12 rounded-full object-cover"/>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
