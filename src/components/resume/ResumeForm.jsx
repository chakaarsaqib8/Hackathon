import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import jsPDF from 'jspdf';
import * as htmlToImage from 'html-to-image';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaSave, FaFilePdf, FaArrowLeft, FaUser, FaRobot, FaTimes } from 'react-icons/fa';

// ----- Template Components -----
const ClassicTemplate = ({ resume }) => (
  <div>
    <h2 className="text-2xl font-bold mb-4">{resume.title || "Untitled Resume"}</h2>
    {resume.avatar && <img src={resume.avatar} alt="Avatar" className="w-24 h-24 rounded-full mb-4"/>}
    <h3 className="font-semibold">Personal Info</h3>
    <p>{resume.personal.name} | {resume.personal.email} | {resume.personal.phone}</p>

    <h3 className="font-semibold mt-4">Education</h3>
    <ul>{resume.education.map((e,i)=><li key={i}>{e.degree} at {e.institution} ({e.year})</li>)}</ul>

    <h3 className="font-semibold mt-4">Experience</h3>
    <ul>{resume.experience.map((exp,i)=><li key={i}><strong>{exp.role} at {exp.company}</strong> ({exp.duration})<br/>{exp.description}</li>)}</ul>

    <h3 className="font-semibold mt-4">Skills</h3>
    <p>{resume.skills.join(', ')}</p>

    {resume.customizations.additionalImages.length>0 && (
      <div className="mt-4 flex flex-wrap gap-2">
        {resume.customizations.additionalImages.map((img,i)=><img key={i} src={img} className="w-24 h-24 object-cover rounded" alt={`add-${i}`}/>)}
      </div>
    )}
  </div>
);

const ModernTemplate = ({ resume }) => (
  <div className="flex flex-col md:flex-row gap-6">
    <div className="md:w-1/3 bg-gray-100 p-4 rounded-xl">
      {resume.avatar && <img src={resume.avatar} alt="Avatar" className="w-32 h-32 rounded-full mx-auto mb-4"/>}
      <h3 className="text-xl font-semibold mb-2">{resume.personal.name}</h3>
      <p>{resume.personal.email}</p>
      <p>{resume.personal.phone}</p>

      <h4 className="font-semibold mt-4">Skills</h4>
      <p>{resume.skills.join(', ')}</p>
    </div>
    <div className="md:w-2/3">
      <h2 className="text-2xl font-bold mb-4">{resume.title || "Untitled Resume"}</h2>

      <h3 className="font-semibold">Education</h3>
      <ul>{resume.education.map((e,i)=><li key={i}>{e.degree} at {e.institution} ({e.year})</li>)}</ul>

      <h3 className="font-semibold mt-4">Experience</h3>
      <ul>{resume.experience.map((exp,i)=><li key={i}><strong>{exp.role}</strong> ({exp.duration})<br/>{exp.description}</li>)}</ul>

      {resume.customizations.additionalImages.length>0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {resume.customizations.additionalImages.map((img,i)=><img key={i} src={img} className="w-24 h-24 object-cover rounded" alt={`add-${i}`}/>)}
        </div>
      )}
    </div>
  </div>
);

const ElegantTemplate = ({ resume }) => (
  <div className="p-6 border-l-4 border-purple-600">
    <h2 className="text-3xl font-bold mb-4 text-purple-800">{resume.title || "Untitled Resume"}</h2>
    {resume.avatar && <img src={resume.avatar} alt="Avatar" className="w-24 h-24 rounded-full mb-4"/>}

    <h3 className="font-semibold">Personal Info</h3>
    <p>{resume.personal.name} | {resume.personal.email} | {resume.personal.phone}</p>

    <h3 className="font-semibold mt-4">Education</h3>
    <ul>{resume.education.map((e,i)=><li key={i}>{e.degree} at {e.institution} ({e.year})</li>)}</ul>

    <h3 className="font-semibold mt-4">Experience</h3>
    <ul>{resume.experience.map((exp,i)=><li key={i}><strong>{exp.role}</strong> at {exp.company} ({exp.duration})<br/>{exp.description}</li>)}</ul>

    <h3 className="font-semibold mt-4">Skills</h3>
    <p>{resume.skills.join(', ')}</p>

    {resume.customizations.additionalImages.length>0 && (
      <div className="mt-4 flex flex-wrap gap-2">
        {resume.customizations.additionalImages.map((img,i)=><img key={i} src={img} className="w-24 h-24 object-cover rounded" alt={`add-${i}`}/>)}
      </div>
    )}
  </div>
);

// ----- File Upload Component -----
const EnhancedFileUpload = ({ label, multiple=false, currentFiles=[], onChange })=>{
  const [previews,setPreviews] = useState(currentFiles);
  const handleFiles = e=>{
    const files = Array.from(e.target.files);
    if(!files.length) return;
    Promise.all(files.map(f=>new Promise(r=>{
      const reader = new FileReader();
      reader.onloadend=()=>r(reader.result);
      reader.readAsDataURL(f);
    }))).then(b64=>{
      const updated = multiple ? [...previews,...b64] : b64;
      setPreviews(updated);
      onChange(updated);
    });
  };
  return (
    <div className="bg-gray-50 p-4 rounded-2xl shadow-lg mb-6">
      <label className="block font-medium mb-2">{label}</label>
      <input type="file" accept="image/*" multiple={multiple} onChange={handleFiles} className="mb-3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
      <div className="flex flex-wrap gap-2">{previews.map((img,i)=><img key={i} src={img} className="w-20 h-20 object-cover rounded-xl shadow-md" alt={`preview-${i}`}/>)}</div>
    </div>
  );
};

// ----- Main Component -----
function ResumeForm() {
  const navigate = useNavigate();
  const { resumeId } = useParams();

  const [resume, setResume] = useState({
    title: '',
    personal: { name:'', email:'', phone:'' },
    education: [],
    experience: [],
    skills: [],
    customizations: {
      layout: 'classic',
      backgroundColor: '#ffffff',
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      additionalImages: []
    }
  });

  const [avatar,setAvatar] = useState('');
  const [showChatbot,setShowChatbot] = useState(false);
  const [chatMessages,setChatMessages] = useState([]);
  const [chatInput,setChatInput] = useState('');

  const templates = [
    { name: 'Classic', layout: 'classic', backgroundColor:'#ffffff', fontFamily:'Arial, sans-serif', fontSize:'16px' },
    { name: 'Modern', layout: 'modern', backgroundColor:'#f0f4f8', fontFamily:'Verdana, sans-serif', fontSize:'16px' },
    { name: 'Elegant', layout: 'elegant', backgroundColor:'#fff7f0', fontFamily:'Georgia, serif', fontSize:'16px' }
  ];

  // ----- Fetch resume if editing -----
  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if(!user) return navigate('/login');

      if(resumeId && resumeId !== 'new'){
        const { data, error } = await supabase.from('resumes').select('*').eq('id', resumeId).single();
        if(error) toast.error(error.message);
        else {
          setResume(data.data);
          if(data.data.avatar) setAvatar(data.data.avatar);
        }
      }
    };
    fetchData();
  }, [resumeId]);

  // ----- Helpers for arrays -----
  const arrayHelpers = key => ({
    add: ()=>setResume({...resume,[key]:[...resume[key],{}]}),
    update: (i,f,v)=>{ const arr=[...resume[key]]; arr[i][f]=v; setResume({...resume,[key]:arr}); },
    remove: i=>setResume({...resume,[key]:[...resume[key].slice(0,i),...resume[key].slice(i+1)]})
  });
  const educationHelpers=arrayHelpers("education");
  const experienceHelpers=arrayHelpers("experience");
  const skillHelpers={
    add: ()=>setResume({...resume, skills:[...resume.skills,'']}),
    update: (i,v)=>{ const s=[...resume.skills]; s[i]=v; setResume({...resume, skills:s}) },
    remove: i=>setResume({...resume, skills:[...resume.skills.slice(0,i),...resume.skills.slice(i+1)]})
  };

  const renderPersonalInputs = ()=>['name','email','phone'].map(f=>(
    <div key={f}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{f.charAt(0).toUpperCase()+f.slice(1)}</label>
      <input type={f==='email'?'email':f==='phone'?'tel':'text'} value={resume.personal[f]} onChange={e=>setResume({...resume, personal:{...resume.personal,[f]:e.target.value}})} placeholder={f} className="w-full px-4 py-3 border rounded-xl"/>
    </div>
  ));

  // ----- Save Resume -----
 const saveResume = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return toast.error('Login required');

  try {
    let avatarUrl = '';
    if (avatar && avatar.startsWith('data:')) {
      const blob = await fetch(avatar).then(r => r.blob());
      const name = `avatars/${user.id}-${Date.now()}.png`;
      const { error } = await supabase.storage.from('avatars').upload(name, blob, { upsert: true });
      if (error) throw error;
      avatarUrl = supabase.storage.from('avatars').getPublicUrl(name).publicUrl;
    } else avatarUrl = avatar;

    const additionalImageUrls = [];
    for (let i = 0; i < resume.customizations.additionalImages.length; i++) {
      const img = resume.customizations.additionalImages[i];
      if (img.startsWith('data:')) {
        const blob = await fetch(img).then(r => r.blob());
        const name = `resumes/${user.id}-${Date.now()}-${i}.png`;
        const { error } = await supabase.storage.from('resumes').upload(name, blob, { upsert: true });
        if (error) throw error;
        additionalImageUrls.push(supabase.storage.from('resumes').getPublicUrl(name).publicUrl);
      } else additionalImageUrls.push(img);
    }

    const payload = {
      title: resume.title,
      user_id: user.id,
      data: { ...resume, customizations: { ...resume.customizations, additionalImages: additionalImageUrls } },
      avatar: avatarUrl || null
    };

    let resumeIdSaved = resumeId && resumeId !== 'new' ? resumeId : null;

    if (resumeIdSaved) {
      // Update existing
      const { error } = await supabase.from('resumes').update(payload).eq('id', resumeIdSaved);
      if (error) throw error;
      toast.success('Resume updated successfully!');
    } else {
      // Insert new
      const { data, error } = await supabase.from('resumes').insert(payload).select().single();
      if (error) throw error;
      resumeIdSaved = data.id;
      toast.success('Resume saved successfully!');
    }

    // After save, navigate to dashboard and pass the updated resume ID
    navigate('/dashboard', { state: { updatedResumeId: resumeIdSaved } });

  } catch (err) {
    console.error(err);
    toast.error('Failed to save resume');
  }
};


  // ----- Export PDF -----
  const exportPDF = async () => {
    const node = document.getElementById('resume-preview');
    if(!node) return;
    try {
      const dataUrl = await htmlToImage.toPng(node, { quality:1, pixelRatio:2, cacheBust:true });
      const pdf = new jsPDF('p','mm','a4');
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfHeight = (imgProps.height*210)/imgProps.width;
      pdf.addImage(dataUrl,'PNG',0,0,210,pdfHeight);
      pdf.save(`${resume.title||"resume"}.pdf`);
      toast.success('PDF exported!');
    } catch(err){ console.error(err); toast.error('Failed to export PDF'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 md:p-8 flex justify-between items-center">
          <h1 className="text-3xl md:text-4xl font-bold flex items-center space-x-4"><FaUser/><span>Resume Builder</span></h1>
          <button onClick={()=>navigate('/dashboard')} className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full"><FaArrowLeft/><span>Back</span></button>
        </div>

        <div className="p-6 md:p-8 space-y-8">

          {/* Template Selector */}
          <div className="bg-gray-50 p-4 rounded-2xl shadow-lg flex gap-3 mb-6">
            <span className="font-medium text-gray-700">Select Template:</span>
            {templates.map((t,i)=>(
              <button key={i} onClick={()=>setResume(prev=>({...prev, customizations:{...prev.customizations,...t}}))} className="px-4 py-2 border rounded hover:bg-gray-200">{t.name}</button>
            ))}
          </div>

          {/* Avatar & Additional Images */}
          <EnhancedFileUpload label="Profile Picture" multiple={false} currentFiles={avatar?[avatar]:[]} onChange={files=>setAvatar(files[0])}/>
          <EnhancedFileUpload label="Additional Images" multiple currentFiles={resume.customizations.additionalImages} onChange={files=>setResume(prev=>({...prev, customizations:{...prev.customizations, additionalImages:files}}))}/>

          {/* Resume Title */}
          <div className="bg-yellow-50 p-6 rounded-2xl shadow-lg">
            <label className="block font-medium mb-2">Resume Title</label>
            <input type="text" value={resume.title} onChange={e=>setResume({...resume,title:e.target.value})} placeholder="Enter resume title" className="w-full px-4 py-3 border rounded-xl"/>
          </div>

          {/* Personal Info */}
          <div className="bg-indigo-50 p-6 rounded-2xl shadow-lg grid md:grid-cols-3 gap-6">{renderPersonalInputs()}</div>

          {/* Education */}
          <div className="bg-teal-50 p-6 rounded-2xl shadow-lg">
            <h3 className="text-xl font-semibold mb-4">Education</h3>
            {resume.education.map((edu,i)=>(
              <div key={i} className="flex gap-4 mb-4">
                {['institution','degree','year'].map(f=><input key={f} placeholder={f} value={edu[f]||''} onChange={e=>educationHelpers.update(i,f,e.target.value)} className="flex-1 px-4 py-3 border rounded-xl"/>)}
                <button onClick={()=>educationHelpers.remove(i)} className="p-3 bg-red-500 text-white rounded-xl"><FaTrash/></button>
              </div>
            ))}
            <button onClick={educationHelpers.add} className="flex items-center space-x-2 bg-teal-500 text-white px-6 py-3 rounded-xl"><FaPlus/><span>Add Education</span></button>
          </div>

          {/* Experience */}
          <div className="bg-pink-50 p-6 rounded-2xl shadow-lg">
            <h3 className="text-xl font-semibold mb-4">Experience</h3>
            {resume.experience.map((exp,i)=>(<div key={i} className="mb-4 p-4 bg-white rounded-xl shadow-md">
              <div className="flex gap-4 mb-2">
                {['company','role','duration'].map(f=><input key={f} placeholder={f} value={exp[f]||''} onChange={e=>experienceHelpers.update(i,f,e.target.value)} className="flex-1 px-4 py-3 border rounded-xl"/>)}
                <button onClick={()=>experienceHelpers.remove(i)} className="p-3 bg-red-500 text-white rounded-xl"><FaTrash/></button>
              </div>
              <textarea placeholder="Description" value={exp.description||''} onChange={e=>experienceHelpers.update(i,'description',e.target.value)} className="w-full px-4 py-3 border rounded-xl"/>
            </div>))}
            <button onClick={experienceHelpers.add} className="flex items-center space-x-2 bg-pink-500 text-white px-6 py-3 rounded-xl"><FaPlus/><span>Add Experience</span></button>
          </div>

          {/* Skills */}
          <div className="bg-purple-50 p-6 rounded-2xl shadow-lg">
            <h3 className="text-xl font-semibold mb-4">Skills</h3>
            {resume.skills.map((s,i)=><div key={i} className="flex gap-4 mb-2">
              <input type="text" value={s} onChange={e=>skillHelpers.update(i,e.target.value)} className="flex-1 px-4 py-3 border rounded-xl"/>
              <button onClick={()=>skillHelpers.remove(i)} className="p-3 bg-red-500 text-white rounded-xl"><FaTrash/></button>
            </div>)}
            <button onClick={skillHelpers.add} className="flex items-center space-x-2 bg-purple-500 text-white px-6 py-3 rounded-xl"><FaPlus/><span>Add Skill</span></button>
          </div>

          {/* Preview & Actions */}
          <div className="flex flex-col md:flex-row gap-6 mt-6">
            <div id="resume-preview" className="flex-1 p-6 bg-white rounded-2xl shadow-xl" style={{backgroundColor:resume.customizations.backgroundColor,fontFamily:resume.customizations.fontFamily,fontSize:resume.customizations.fontSize}}>
              {resume.customizations.layout==='classic'?<ClassicTemplate resume={resume}/>:
               resume.customizations.layout==='modern'?<ModernTemplate resume={resume}/>:
               <ElegantTemplate resume={resume}/>}
            </div>
            <div className="flex flex-col gap-4 md:w-56">
              <button onClick={saveResume} className="flex items-center justify-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl hover:bg-green-600"><FaSave/>Save Resume</button>
              <button onClick={exportPDF} className="flex items-center justify-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-xl hover:bg-blue-600"><FaFilePdf/>Export PDF</button>
              <button onClick={()=>setShowChatbot(!showChatbot)} className="flex items-center justify-center gap-2 bg-yellow-500 text-white px-6 py-3 rounded-xl hover:bg-yellow-600"><FaRobot/>Chatbot</button>
            </div>
          </div>

          {/* Chatbot */}
          {showChatbot && (
            <div className="fixed bottom-6 right-6 w-80 h-96 bg-white border-2 border-gray-300 rounded-2xl shadow-xl flex flex-col">
              <div className="bg-blue-600 text-white p-3 flex justify-between items-center rounded-t-2xl">
                <span>Resume Assistant</span>
                <button onClick={()=>setShowChatbot(false)}><FaTimes/></button>
              </div>
              <div className="flex-1 p-3 overflow-y-auto space-y-2">
                {chatMessages.map((msg,i)=><div key={i} className={`${msg.from==='bot'?'text-left':'text-right'} p-2 rounded-xl ${msg.from==='bot'?'bg-gray-200':'bg-blue-200'}`}>{msg.text}</div>)}
              </div>
              <div className="flex p-3 gap-2">
                <input type="text" value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Ask something..." className="flex-1 px-4 py-2 border rounded-xl"/>
                <button onClick={()=>{
                  if(!chatInput.trim()) return;
                  setChatMessages([...chatMessages,{from:'user',text:chatInput},{from:'bot',text:'This is a demo bot response!'}]);
                  setChatInput('');
                }} className="px-4 py-2 bg-blue-600 text-white rounded-xl">Send</button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default ResumeForm;
