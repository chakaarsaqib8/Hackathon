import React, { useState } from 'react';
import { supabase } from '../../supabaseClient';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Signup = () => {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    const { user, error } = await supabase.auth.signUp({ email, password });
    if(error) toast.error(error.message);
    else {
      toast.success('Signup successful! Check your email to confirm.');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50">
      <form onSubmit={handleSignup} className="bg-white p-8 rounded-2xl shadow-xl w-96 flex flex-col gap-4">
        <h2 className="text-2xl font-bold mb-4">Signup</h2>
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="border px-4 py-2 rounded-xl"/>
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="border px-4 py-2 rounded-xl"/>
        <button type="submit" className="bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700">Signup</button>
      </form>
    </div>
  );
};

export default Signup;
