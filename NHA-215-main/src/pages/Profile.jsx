import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase"; 
import { onAuthStateChanged } from "firebase/auth";

export default function Profile() {
  const [userData, setUserData] = useState(null);
  const [newSkill, setNewSkill] = useState("");
  const [allSkills, setAllSkills] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const storedSkills = JSON.parse(localStorage.getItem("allSkills")) || [];
    setAllSkills(storedSkills);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        
        const storedUser = JSON.parse(localStorage.getItem("userData")) || {};
        
        setUserData({
          name: storedUser.name || user.displayName || "User",
          email: user.email,
          about: storedUser.about || "",
          skills: storedUser.skills || [],
        });
      } else {
        
        navigate("/signin");
      }
    });

    return () => unsubscribe(); 
  }, [navigate]);

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;

    const updatedSkills = [...(userData.skills || []), newSkill.trim()];

    const updatedUserData = {
      ...userData,
      skills: updatedSkills,
    };

    localStorage.setItem("userData", JSON.stringify(updatedUserData));
    setUserData(updatedUserData);

    const updatedAllSkills = Array.from(new Set([...allSkills, newSkill.trim()]));
    localStorage.setItem("allSkills", JSON.stringify(updatedAllSkills));
    setAllSkills(updatedAllSkills);

    setNewSkill("");
  };

  const filteredSuggestions = allSkills.filter(
    (skill) =>
      newSkill &&
      skill.toLowerCase().includes(newSkill.toLowerCase()) &&
      !(userData?.skills || []).some((s) => s.toLowerCase() === skill.toLowerCase())
  );

  if (!userData) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#0a1111] text-white">
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#090f0fff] to-[#0c5c5fff] flex flex-col items-center p-8 text-white">
      <div className="w-full max-w-3xl bg-[#121212] p-8 rounded-2xl shadow-xl">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-32 h-32 rounded-full bg-[#1c1c1c] flex items-center justify-center text-4xl font-bold text-[#20bec4ff] shadow-lg border-2 border-[#20bec4ff]">
            {userData.name ? userData.name[0].toUpperCase() : "U"}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-3xl font-bold text-[#20bec4ff]">{userData.name}</h1>
            <p className="text-gray-400 text-sm mt-1">{userData.email}</p>
            <button
              onClick={() => navigate("/Edit-profile")}
              className="mt-4 text-sm text-[#20bec4ff] underline hover:text-[#60e9eeff]"
            >
              Edit Profile
            </button>
          </div>
        </div>

        <hr className="my-6 border-gray-700" />

        {/* About */}
        <div>
          <h2 className="text-xl font-semibold text-[#20bec4ff] mb-3">About</h2>
          <p className="text-gray-300 leading-relaxed">
            {userData.about || "No information added yet."}
          </p>
        </div>

        {/* Skills */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-[#20bec4ff] mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {userData.skills && userData.skills.length > 0 ? (
              userData.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-[#1c1c1c] text-gray-300 px-3 py-1 rounded-full border border-[#20bec4ff] text-sm"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-400 text-sm">No skills added yet. Add your first one below 👇</p>
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a new skill"
              className="w-full bg-[#1c1c1c] border border-[#20bec4ff] text-white px-4 py-2 rounded-md focus:outline-none"
            />
            <button
              onClick={handleAddSkill}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#20bec4ff] text-[#121212] px-3 py-1 rounded hover:bg-[#5ef3f7ff] transition"
            >
              Add
            </button>

            {filteredSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-[#1c1c1c] border border-[#20bec4ff] rounded-md shadow-lg z-10">
                {filteredSuggestions.map((s, i) => (
                  <div
                    key={i}
                    onClick={() => setNewSkill(s)}
                    className="px-4 py-2 hover:bg-[#20bec4ff] hover:text-[#121212] cursor-pointer transition"
                  >
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Logout */}
        <div className="mt-10 text-center">
          <button
            onClick={() => {
              auth.signOut();
              localStorage.removeItem("userData");
              navigate("/signin");
            }}
            className="px-6 py-2 rounded-md bg-[#20bec4ff] text-[#121212] font-semibold hover:bg-[#5ef3f7ff] transition-colors"
          >
            Log out
          </button>
        </div>

      </div>
    </div>
  );
}
