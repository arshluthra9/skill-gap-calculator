
"use client";

import { useEffect, useState, type FormEvent, type CSSProperties } from "react";
import Link from "next/link";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Career = {
  id: string;
  title: string;
  description: string | null;
  suitable_degrees: string[] | null;
};

type Skill = {
  id: string;
  name: string;
};

type Requirement = {
  career_id: string;
  skill_id: string;
  required_level: number;
  weight: number;
};

const panel: CSSProperties = {
  background: "linear-gradient(145deg, rgba(17,29,23,0.96), rgba(10,18,14,0.96))",
  border: "1px solid rgba(0,230,160,0.14)",
  borderRadius: 20,
  padding: 25,
  boxShadow: "0 12px 40px rgba(0,0,0,0.16)",
};

const field: CSSProperties = {
  width: "100%",
  background: "#0a110d",
  border: "1px solid rgba(0,230,160,0.18)",
  borderRadius: 12,
  padding: "13px 15px",
  color: "#effff7",
  outline: "none",
  fontSize: 14,
  accentColor: "#00e6a0",
};

const primaryButton: CSSProperties = {
  background: "linear-gradient(135deg,#00e6a0,#00a875)",
  color: "#04130d",
  padding: "12px 19px",
  borderRadius: 11,
  fontWeight: 800,
  fontSize: 13,
  border: "1px solid rgba(0,230,160,0.35)",
  cursor: "pointer",
  boxShadow: "0 5px 18px rgba(0,230,160,0.12)",
};

const secondaryButton: CSSProperties = {
  background: "rgba(0,230,160,0.055)",
  color: "#c5f5df",
  padding: "10px 14px",
  borderRadius: 10,
  border: "1px solid rgba(0,230,160,0.18)",
  cursor: "pointer",
  fontSize: 12,
  fontWeight: 650,
};

const dangerButton: CSSProperties = {
  ...secondaryButton,
  color: "#ff929e",
  borderColor: "rgba(255,110,130,0.28)",
  background: "rgba(255,110,130,0.06)",
};

const labelStyle: CSSProperties = {
  display: "block",
  color: "#a8cabb",
  fontSize: 11,
  fontWeight: 750,
  letterSpacing: "0.07em",
  marginBottom: 9,
};

const innerPanel: CSSProperties = {
  padding: 20,
  borderRadius: 14,
  background: "rgba(0,0,0,0.2)",
  border: "1px solid rgba(0,230,160,0.1)",
};

export default function CareerManagementPage() {
  const [careers, setCareers] = useState<Career[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [degrees, setDegrees] = useState("");

  const [selectedCareerId, setSelectedCareerId] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [requiredLevel, setRequiredLevel] = useState("3");
  const [weight, setWeight] = useState("1");
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [savingRequirement, setSavingRequirement] = useState(false);

  const [globalSkillName, setGlobalSkillName] = useState("");
  const [editingGlobalSkillId, setEditingGlobalSkillId] = useState<string | null>(null);
  const [savingGlobalSkill, setSavingGlobalSkill] = useState(false);

  async function loadData(showLoading = true) {
    if (!supabase) {
      setMessage("Supabase is not configured.");
      setLoading(false);
      return;
    }

    if (showLoading) setLoading(true);

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setMessage("Please log in first.");
      setLoading(false);
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      setMessage("You do not have admin access.");
      setLoading(false);
      return;
    }

    setAuthorized(true);

    const [careerResult, skillResult, requirementResult] = await Promise.all([
      supabase
        .from("career_roles")
        .select("id, title, description, suitable_degrees")
        .order("title"),
      supabase.from("skills").select("id, name").order("name"),
      supabase
        .from("career_skill_requirements")
        .select("career_id, skill_id, required_level, weight"),
    ]);

    if (careerResult.error) {
      setMessage("Could not load careers: " + careerResult.error.message);
    } else {
      const careerData = careerResult.data || [];
      setCareers(careerData);

      setSelectedCareerId((current) => {
        if (current && careerData.some((career) => career.id === current)) {
          return current;
        }
        return careerData[0]?.id || "";
      });
    }

    if (skillResult.error) {
      setMessage("Could not load skills: " + skillResult.error.message);
    } else {
      setSkills(skillResult.data || []);
    }

    if (requirementResult.error) {
      setMessage("Could not load skill requirements: " + requirementResult.error.message);
    } else {
      setRequirements(requirementResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetCareerForm() {
    setTitle("");
    setDescription("");
    setDegrees("");
    setEditingId(null);
  }

  function editCareer(career: Career) {
    setEditingId(career.id);
    setTitle(career.title);
    setDescription(career.description || "");
    setDegrees((career.suitable_degrees || []).join(", "));
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveCareer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase || !title.trim()) {
      setMessage("Please enter a career title.");
      return;
    }

    setSaving(true);
    setMessage("");

    const careerData = {
      title: title.trim(),
      description: description.trim(),
      suitable_degrees: degrees.split(",").map((degree) => degree.trim()).filter(Boolean),
    };

    const result = editingId
      ? await supabase.from("career_roles").update(careerData).eq("id", editingId)
      : await supabase.from("career_roles").insert(careerData);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setMessage(editingId ? "Career updated successfully!" : "Career added successfully!");
      resetCareerForm();
      await loadData(false);
    }

    setSaving(false);
  }

  async function deleteCareer(id: string) {
    if (!supabase) return;

    if (!window.confirm("Are you sure you want to delete this career role?")) return;

    setMessage("");

    const { count, error: checkError } = await supabase
      .from("career_skill_requirements")
      .select("skill_id", { count: "exact", head: true })
      .eq("career_id", id);

    if (checkError) {
      setMessage(checkError.message);
      return;
    }

    if ((count || 0) > 0) {
      setMessage("This career has linked skill requirements. Remove those links before deleting this role.");
      return;
    }

    const { error } = await supabase.from("career_roles").delete().eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Career deleted successfully!");
      await loadData(false);
    }
  }

  function resetRequirementForm() {
    setSelectedSkillId("");
    setRequiredLevel("3");
    setWeight("1");
    setEditingSkillId(null);
  }

  function editRequirement(requirement: Requirement) {
    setEditingSkillId(requirement.skill_id);
    setSelectedSkillId(requirement.skill_id);
    setRequiredLevel(String(requirement.required_level));
    setWeight(String(requirement.weight));
    setMessage("");
  }

  async function saveRequirement(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase || !selectedCareerId || !selectedSkillId) {
      setMessage("Please select a career and skill.");
      return;
    }

    const level = Number(requiredLevel);
    const importance = Number(weight);

    if (!Number.isFinite(level) || level < 1 || level > 5) {
      setMessage("Required level must be between 1 and 5.");
      return;
    }

    if (!Number.isFinite(importance) || importance <= 0) {
      setMessage("Weight must be greater than 0.");
      return;
    }

    if (
      !editingSkillId &&
      requirements.some(
        (item) => item.career_id === selectedCareerId && item.skill_id === selectedSkillId
      )
    ) {
      setMessage("This skill is already linked to this career.");
      return;
    }

    setSavingRequirement(true);
    setMessage("");

    const requirementData = {
      career_id: selectedCareerId,
      skill_id: selectedSkillId,
      required_level: level,
      weight: importance,
    };

    const result = editingSkillId
      ? await supabase
          .from("career_skill_requirements")
          .update({ required_level: level, weight: importance })
          .eq("career_id", selectedCareerId)
          .eq("skill_id", editingSkillId)
      : await supabase.from("career_skill_requirements").insert(requirementData);

    if (result.error) {
      setMessage("Could not save requirement: " + result.error.message);
    } else {
      setMessage(editingSkillId ? "Skill requirement updated successfully!" : "Skill requirement added successfully!");
      resetRequirementForm();
      await loadData(false);
    }

    setSavingRequirement(false);
  }

  async function deleteRequirement(skillId: string) {
    if (!supabase || !selectedCareerId) return;

    if (!window.confirm("Remove this skill requirement from the selected career?")) return;

    const { error } = await supabase
      .from("career_skill_requirements")
      .delete()
      .eq("career_id", selectedCareerId)
      .eq("skill_id", skillId);

    if (error) {
      setMessage("Could not remove requirement: " + error.message);
    } else {
      setMessage("Skill requirement removed successfully!");
      if (editingSkillId === skillId) resetRequirementForm();
      await loadData(false);
    }
  }

  function resetGlobalSkillForm() {
    setGlobalSkillName("");
    setEditingGlobalSkillId(null);
  }

  function editGlobalSkill(skill: Skill) {
    setEditingGlobalSkillId(skill.id);
    setGlobalSkillName(skill.name);
    setMessage("");
  }

  async function saveGlobalSkill(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase || !globalSkillName.trim()) {
      setMessage("Please enter a skill name.");
      return;
    }

    const cleanName = globalSkillName.trim();

    const duplicate = skills.some(
      (skill) =>
        skill.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        skill.id !== editingGlobalSkillId
    );

    if (duplicate) {
      setMessage("A skill with this name already exists.");
      return;
    }

    setSavingGlobalSkill(true);
    setMessage("");

    const result = editingGlobalSkillId
      ? await supabase.from("skills").update({ name: cleanName }).eq("id", editingGlobalSkillId)
      : await supabase.from("skills").insert({ name: cleanName });

    if (result.error) {
      setMessage("Could not save skill: " + result.error.message);
    } else {
      setMessage(editingGlobalSkillId ? "Skill name updated successfully!" : "New skill added successfully!");
      resetGlobalSkillForm();
      await loadData(false);
    }

    setSavingGlobalSkill(false);
  }

  async function deleteGlobalSkill(skill: Skill) {
    if (!supabase) return;

    if (!window.confirm(`Are you sure you want to delete "${skill.name}"? This is only possible if it is not linked to any career or student rating.`)) {
      return;
    }

    setMessage("");

    const [careerUsage, studentUsage] = await Promise.all([
      supabase
        .from("career_skill_requirements")
        .select("skill_id", { count: "exact", head: true })
        .eq("skill_id", skill.id),
      supabase
        .from("student_skill_ratings")
        .select("skill_id", { count: "exact", head: true })
        .eq("skill_id", skill.id),
    ]);

    if (careerUsage.error || studentUsage.error) {
      setMessage(
        "Could not check where this skill is being used. " +
          (careerUsage.error?.message || studentUsage.error?.message || "")
      );
      return;
    }

    if ((careerUsage.count || 0) > 0 || (studentUsage.count || 0) > 0) {
      setMessage(`"${skill.name}" is currently being used by careers or student ratings. Remove those links first before deleting it.`);
      return;
    }

    const { error } = await supabase.from("skills").delete().eq("id", skill.id);

    if (error) {
      setMessage("Could not delete skill: " + error.message);
    } else {
      setMessage(`"${skill.name}" deleted successfully!`);
      if (editingGlobalSkillId === skill.id) resetGlobalSkillForm();
      await loadData(false);
    }
  }

  const selectedCareer = careers.find((career) => career.id === selectedCareerId);

  const selectedRequirements = requirements.filter(
    (item) => item.career_id === selectedCareerId
  );

  const availableSkills = skills.filter(
    (skill) =>
      !selectedRequirements.some((requirement) => requirement.skill_id === skill.id) ||
      skill.id === editingSkillId
  );

  function getSkillName(skillId: string) {
    return skills.find((skill) => skill.id === skillId)?.name || "Unknown skill";
  }

  if (loading) {
    return (
      <Frame>
        <main style={{ padding: 50, textAlign: "center" }}>
          <div className="eyebrow">SKILL OS / ADMIN SYSTEM</div>
          <h2 style={{ marginTop: 15 }}>Loading command centre...</h2>
          <p className="muted" style={{ marginTop: 8 }}>Connecting to the career database</p>
        </main>
      </Frame>
    );
  }

  if (!authorized) {
    return (
      <Frame>
        <main style={{ maxWidth: 850, margin: "50px auto", padding: 20 }}>
          <section style={panel}>
            <div className="eyebrow">ACCESS RESTRICTED / 403</div>
            <h1 style={{ fontSize: 32, marginTop: 15 }}>Admin access required</h1>
            <p className="muted" style={{ marginTop: 12 }}>
              {message || "You are not authorised to view this page."}
            </p>
            <Link href="/login" className="btn" style={{ display: "inline-block", marginTop: 22 }}>
              Go to login
            </Link>
          </section>
        </main>
      </Frame>
    );
  }

  return (
    <Frame>
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "35px 18px 75px" }}>
        {/* HERO */}
        <section
          className="hero"
          style={{
            padding: "35px 30px",
            position: "relative",
            overflow: "hidden",
            marginBottom: 25,
            border: "1px solid rgba(0,230,160,0.18)",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: "rgba(0,230,160,0.13)",
              filter: "blur(90px)",
              right: -80,
              top: -130,
              pointerEvents: "none",
            }}
          />

          <div className="eyebrow">SKILL OS / CONTROL CENTRE / 002</div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 20, alignItems: "center" }}>
            <div>
              <h1 style={{ fontSize: "clamp(2rem,5vw,3.5rem)", lineHeight: 1.1, margin: "16px 0 10px" }}>
                Career <span className="gradient">Intelligence.</span>
              </h1>
              <p className="muted" style={{ maxWidth: 650, lineHeight: 1.8 }}>
                Manage career roles, skill requirements and the central skill library that powers career matching.
              </p>
            </div>

            <Link href="/admin" className="btn" style={{ whiteSpace: "nowrap" }}>
              ← Admin Dashboard
            </Link>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
            <span className="pill">ADMIN CONTROL</span>
            <span className="pill">DATABASE CONNECTED</span>
            <span className="pill">CAREER ENGINE</span>
          </div>
        </section>

        {/* OVERVIEW */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 13, marginBottom: 28 }}>
          {[
            { label: "CAREER ROLES", value: careers.length, detail: "Career database" },
            { label: "GLOBAL SKILLS", value: skills.length, detail: "Central skill library" },
            { label: "SKILL CONNECTIONS", value: requirements.length, detail: "Career requirements" },
          ].map((item) => (
            <div className="card" key={item.label} style={{ padding: 20, borderColor: "rgba(0,230,160,0.13)" }}>
              <div className="eyebrow">{item.label}</div>
              <div style={{ fontSize: 32, fontWeight: 800, margin: "12px 0 4px", color: "#eafff4" }}>
                {item.value}
              </div>
              <p className="muted" style={{ fontSize: 12 }}>{item.detail}</p>
            </div>
          ))}
        </div>

        {/* STATUS MESSAGE */}
        {message && (
          <div
            style={{
              marginBottom: 22,
              padding: "14px 17px",
              borderRadius: 12,
              border: "1px solid rgba(0,230,160,0.24)",
              background: "rgba(0,230,160,0.07)",
              color: "#baf5da",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            <strong style={{ marginRight: 8, color: "#00e6a0" }}>SYSTEM MESSAGE</strong>
            {message}
          </div>
        )}

        {/* CAREER FORM */}
        <section style={{ ...panel, marginBottom: 25 }}>
          <div className="eyebrow">MODULE 01 / CAREER DATABASE</div>
          <h2 style={{ fontSize: 24, margin: "10px 0 6px" }}>
            {editingId ? "Edit Career Role" : "Create Career Role"}
          </h2>
          <p className="muted" style={{ fontSize: 13, marginBottom: 24 }}>
            Define a career path and the academic backgrounds suitable for it.
          </p>

          <form onSubmit={saveCareer} style={{ display: "grid", gap: 17 }}>
            <div>
              <label style={labelStyle}>CAREER TITLE</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Financial Analyst"
                required
                style={field}
              />
            </div>

            <div>
              <label style={labelStyle}>CAREER DESCRIPTION</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this career role..."
                rows={4}
                style={{ ...field, resize: "vertical" }}
              />
            </div>

            <div>
              <label style={labelStyle}>SUITABLE DEGREES</label>
              <input
                value={degrees}
                onChange={(e) => setDegrees(e.target.value)}
                placeholder="BCom, BBA, MBA"
                style={field}
              />
              <p className="muted" style={{ fontSize: 11, marginTop: 7 }}>
                Separate degrees with commas.
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button type="submit" disabled={saving} style={{ ...primaryButton, opacity: saving ? 0.6 : 1 }}>
                {saving ? "Saving..." : editingId ? "Update Career" : "+ Add Career"}
              </button>

              {editingId && (
                <button type="button" onClick={resetCareerForm} style={secondaryButton}>
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </section>

        {/* CAREER SKILL REQUIREMENTS */}
        <section style={{ ...panel, marginBottom: 25 }}>
          <div className="eyebrow">MODULE 02 / CAREER SKILL MATRIX</div>
          <h2 style={{ fontSize: 24, margin: "10px 0 6px" }}>
            Skill Requirements
          </h2>
          <p className="muted" style={{ fontSize: 13, marginBottom: 22 }}>
            Connect skills to career roles and configure required proficiency and importance.
          </p>

          <label style={labelStyle}>SELECT CAREER ROLE</label>
          <select
            value={selectedCareerId}
            onChange={(e) => {
              setSelectedCareerId(e.target.value);
              resetRequirementForm();
              setMessage("");
            }}
            style={field}
          >
            <option value="">Choose a career</option>
            {careers.map((career) => (
              <option key={career.id} value={career.id}>{career.title}</option>
            ))}
          </select>

          {selectedCareer && (
            <>
              <div
                style={{
                  marginTop: 20,
                  padding: 18,
                  borderRadius: 14,
                  background: "rgba(0,230,160,0.055)",
                  border: "1px solid rgba(0,230,160,0.18)",
                }}
              >
                <div className="eyebrow">ACTIVE CAREER PROFILE</div>
                <h3 style={{ fontSize: 19, marginTop: 8, color: "#eafff4" }}>{selectedCareer.title}</h3>
                <p className="muted" style={{ fontSize: 12, marginTop: 5 }}>
                  {selectedRequirements.length} skill requirement(s) configured
                </p>
              </div>

              <form
                onSubmit={saveRequirement}
                style={{ ...innerPanel, marginTop: 20 }}
              >
                <h3 style={{ fontSize: 17, marginBottom: 18 }}>
                  {editingSkillId ? "Edit Skill Requirement" : "Add Required Skill"}
                </h3>

                <div style={{ marginBottom: 17 }}>
                  <label style={labelStyle}>SELECT SKILL</label>
                  <select
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    disabled={!!editingSkillId}
                    required
                    style={{ ...field, opacity: editingSkillId ? 0.65 : 1 }}
                  >
                    <option value="">Choose a skill</option>
                    {availableSkills.map((skill) => (
                      <option key={skill.id} value={skill.id}>{skill.name}</option>
                    ))}
                  </select>
                  {availableSkills.length === 0 && !editingSkillId && (
                    <p className="muted" style={{ fontSize: 11, marginTop: 7 }}>
                      All available skills are already linked to this career.
                    </p>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 15 }}>
                  <div>
                    <label style={labelStyle}>REQUIRED LEVEL (1–5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      step="0.5"
                      value={requiredLevel}
                      onChange={(e) => setRequiredLevel(e.target.value)}
                      required
                      style={field}
                    />
                    <p className="muted" style={{ fontSize: 11, marginTop: 7 }}>1 = Basic · 5 = Expert</p>
                  </div>

                  <div>
                    <label style={labelStyle}>IMPORTANCE WEIGHT</label>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
                      style={field}
                    />
                    <p className="muted" style={{ fontSize: 11, marginTop: 7 }}>
                      Higher weight means greater influence on career matching.
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
                  <button
                    type="submit"
                    disabled={savingRequirement || (!editingSkillId && availableSkills.length === 0)}
                    style={{ ...primaryButton, opacity: savingRequirement ? 0.6 : 1 }}
                  >
                    {savingRequirement ? "Saving..." : editingSkillId ? "Update Requirement" : "+ Add Requirement"}
                  </button>

                  {editingSkillId && (
                    <button type="button" onClick={resetRequirementForm} style={secondaryButton}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div style={{ marginTop: 28 }}>
                <div className="eyebrow">CONFIGURED REQUIREMENTS</div>
                <h3 style={{ fontSize: 17, margin: "8px 0 15px" }}>
                  Skills for {selectedCareer.title}
                </h3>

                {selectedRequirements.length === 0 ? (
                  <p className="muted" style={{ padding: 18, border: "1px solid var(--line)", borderRadius: 12 }}>
                    No skill requirements added yet.
                  </p>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {selectedRequirements.map((requirement) => (
                      <article
                        key={requirement.skill_id}
                        style={{
                          padding: 16,
                          borderRadius: 13,
                          border: "1px solid rgba(0,230,160,0.12)",
                          background: "rgba(0,0,0,0.2)",
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div>
                          <h4 style={{ fontWeight: 700 }}>{getSkillName(requirement.skill_id)}</h4>
                          <p className="muted" style={{ fontSize: 12, marginTop: 5 }}>
                            Level: {requirement.required_level}/5 · Weight: {requirement.weight}
                          </p>
                        </div>

                        <div style={{ display: "flex", gap: 8 }}>
                          <button type="button" onClick={() => editRequirement(requirement)} style={secondaryButton}>
                            Edit
                          </button>
                          <button type="button" onClick={() => deleteRequirement(requirement.skill_id)} style={dangerButton}>
                            Remove
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {careers.length === 0 && (
            <p className="muted" style={{ marginTop: 18 }}>Add a career role before managing its skill requirements.</p>
          )}
        </section>

        {/* GLOBAL SKILL MANAGEMENT */}
        <section style={{ ...panel, marginBottom: 25 }}>
          <div className="eyebrow">MODULE 03 / GLOBAL SKILL LIBRARY</div>
          <h2 style={{ fontSize: 24, margin: "10px 0 6px" }}>
            Skill Management
          </h2>
          <p className="muted" style={{ fontSize: 13, marginBottom: 22 }}>
            Maintain the central collection of skills used throughout the platform.
          </p>

          <form
            onSubmit={saveGlobalSkill}
            style={innerPanel}
          >
            <h3 style={{ fontSize: 16, marginBottom: 15 }}>
              {editingGlobalSkillId ? "Rename Skill" : "Add New Skill"}
            </h3>

            <label style={labelStyle}>SKILL NAME</label>
            <input
              value={globalSkillName}
              onChange={(e) => setGlobalSkillName(e.target.value)}
              placeholder="e.g. Digital Marketing"
              required
              style={field}
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 15 }}>
              <button type="submit" disabled={savingGlobalSkill} style={{ ...primaryButton, opacity: savingGlobalSkill ? 0.6 : 1 }}>
                {savingGlobalSkill ? "Saving..." : editingGlobalSkillId ? "Update Skill" : "+ Add Skill"}
              </button>

              {editingGlobalSkillId && (
                <button type="button" onClick={resetGlobalSkillForm} style={secondaryButton}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, margin: "25px 0 15px" }}>
            <div>
              <div className="eyebrow">DATABASE INVENTORY</div>
              <h3 style={{ fontSize: 17, marginTop: 5 }}>All Available Skills</h3>
            </div>
            <span className="pill">{skills.length} SKILLS</span>
          </div>

          {skills.length === 0 ? (
            <p className="muted" style={{ padding: 18 }}>No skills found. Add your first skill above.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 10 }}>
              {skills.map((skill) => (
                <article
                  key={skill.id}
                  style={{
                    padding: 15,
                    border: "1px solid rgba(0,230,160,0.12)",
                    borderRadius: 13,
                    background: "rgba(0,0,0,0.2)",
                  }}
                >
                  <h4 style={{ fontWeight: 700 }}>{skill.name}</h4>
                  <p className="muted" style={{ fontSize: 11, marginTop: 5 }}>
                    {requirements.filter((requirement) => requirement.skill_id === skill.id).length} career link(s)
                  </p>

                  <div style={{ display: "flex", gap: 8, marginTop: 13 }}>
                    <button type="button" onClick={() => editGlobalSkill(skill)} style={secondaryButton}>
                      Rename
                    </button>
                    <button type="button" onClick={() => deleteGlobalSkill(skill)} style={dangerButton}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="muted" style={{ fontSize: 11, lineHeight: 1.7, marginTop: 20 }}>
            SAFETY RULE: Skills linked to career requirements or student ratings cannot be deleted. Renaming a skill keeps its existing links.
          </p>
        </section>

        {/* EXISTING CAREERS */}
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 17 }}>
            <div>
              <div className="eyebrow">MODULE 04 / CAREER DIRECTORY</div>
              <h2 style={{ fontSize: 24, marginTop: 8 }}>Existing Career Roles</h2>
            </div>
            <span className="pill">{careers.length} CAREERS</span>
          </div>

          {careers.length === 0 ? (
            <div style={panel}>
              <p className="muted">No career roles found.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
              {careers.map((career) => {
                const requirementCount = requirements.filter(
                  (item) => item.career_id === career.id
                ).length;

                return (
                  <article key={career.id} className="card" style={{ padding: 21, borderColor: "rgba(0,230,160,0.13)" }}>
                    <div className="eyebrow">CAREER PROFILE</div>
                    <h3 style={{ fontSize: 19, fontWeight: 750, margin: "10px 0" }}>
                      {career.title}
                    </h3>

                    <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, minHeight: 45 }}>
                      {career.description || "No description added yet."}
                    </p>

                    <div style={{ marginTop: 17 }}>
                      <div className="eyebrow">SUITABLE DEGREES</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 9 }}>
                        {(career.suitable_degrees || []).length > 0 ? (
                          (career.suitable_degrees || []).map((degree) => (
                            <span key={degree} className="pill">{degree}</span>
                          ))
                        ) : (
                          <span className="muted" style={{ fontSize: 12 }}>No degrees specified</span>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: 18,
                        paddingTop: 14,
                        borderTop: "1px solid var(--line)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span className="muted" style={{ fontSize: 12 }}>Skill requirements</span>
                      <strong style={{ color: "#00e6a0" }}>{requirementCount}</strong>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 17 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCareerId(career.id);
                          resetRequirementForm();
                          setMessage("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        style={secondaryButton}
                      >
                        Manage Skills
                      </button>

                      <button type="button" onClick={() => editCareer(career)} style={secondaryButton}>
                        Edit
                      </button>

                      <button type="button" onClick={() => deleteCareer(career.id)} style={dangerButton}>
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <p className="muted" style={{ textAlign: "center", fontSize: 11, marginTop: 35 }}>
          SKILL OS / ADMIN CONTROL SYSTEM / CAREER DATABASE
        </p>
      </main>
    </Frame>
  );
}
