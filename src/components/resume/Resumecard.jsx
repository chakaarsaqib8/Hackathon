import React from 'react';

const ResumeCard = ({ resume, onEdit }) => (
  <div className="bg-white p-4 rounded-xl shadow-md hover:shadow-xl cursor-pointer" onClick={onEdit}>
    <h3 className="font-bold text-xl mb-2">{resume.title}</h3>
    {resume.avatar && <img src={resume.avatar} className="w-24 h-24 rounded-full mb-2"/>}
    <p className="text-gray-600">{resume.personal?.name}</p>
  </div>
);

export default ResumeCard;
