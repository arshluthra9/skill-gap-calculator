
"use client";

import { useEffect, useState } from "react";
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

  // Global Skill Management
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

    const [careerResult, skillResult, requirementResult] =
      await Promise.all([
        supabase
          .from("career_roles")
          .select("id, title, description, suitable_degrees")
          .order("title"),

        supabase
          .from("skills")
          .select("id, name")
          .order("name"),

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
      setMessage(
        "Could not load skill requirements: " +
          requirementResult.error.message
      );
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

  async function saveCareer(e: React.FormEvent<HTMLFormElement>) {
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
      suitable_degrees: degrees
        .split(",")
        .map((degree) => degree.trim())
        .filter(Boolean),
    };

    const result = editingId
      ? await supabase
          .from("career_roles")
          .update(careerData)
          .eq("id", editingId)
      : await supabase.from("career_roles").insert(careerData);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setMessage(
        editingId
          ? "Career updated successfully!"
          : "Career added successfully!"
      );
      resetCareerForm();
      await loadData(false);
    }

    setSaving(false);
  }

  async function deleteCareer(id: string) {
    if (!supabase) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this career role?"
    );

    if (!confirmed) return;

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
      setMessage(
        "This career has linked skill requirements. Remove those links before deleting this role."
      );
      return;
    }

    const { error } = await supabase
      .from("career_roles")
      .delete()
      .eq("id", id);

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

  async function saveRequirement(e: React.FormEvent<HTMLFormElement>) {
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
        (item) =>
          item.career_id === selectedCareerId &&
          item.skill_id === selectedSkillId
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
          .update({
            required_level: level,
            weight: importance,
          })
          .eq("career_id", selectedCareerId)
          .eq("skill_id", editingSkillId)
      : await supabase
          .from("career_skill_requirements")
          .insert(requirementData);

    if (result.error) {
      setMessage("Could not save requirement: " + result.error.message);
    } else {
      setMessage(
        editingSkillId
          ? "Skill requirement updated successfully!"
          : "Skill requirement added successfully!"
      );

      resetRequirementForm();
      await loadData(false);
    }

    setSavingRequirement(false);
  }

  async function deleteRequirement(skillId: string) {
    if (!supabase || !selectedCareerId) return;

    const confirmed = window.confirm(
      "Remove this skill requirement from the selected career?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("career_skill_requirements")
      .delete()
      .eq("career_id", selectedCareerId)
      .eq("skill_id", skillId);

    if (error) {
      setMessage("Could not remove requirement: " + error.message);
    } else {
      setMessage("Skill requirement removed successfully!");

      if (editingSkillId === skillId) {
        resetRequirementForm();
      }

      await loadData(false);
    }
  }

  // Add or rename a skill in the global skills table
  function resetGlobalSkillForm() {
    setGlobalSkillName("");
    setEditingGlobalSkillId(null);
  }

  function editGlobalSkill(skill: Skill) {
    setEditingGlobalSkillId(skill.id);
    setGlobalSkillName(skill.name);
    setMessage("");
  }

  async function saveGlobalSkill(e: React.FormEvent<HTMLFormElement>) {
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
      ? await supabase
          .from("skills")
          .update({ name: cleanName })
          .eq("id", editingGlobalSkillId)
      : await supabase.from("skills").insert({ name: cleanName });

    if (result.error) {
      setMessage("Could not save skill: " + result.error.message);
    } else {
      setMessage(
        editingGlobalSkillId
          ? "Skill name updated successfully!"
          : "New skill added successfully!"
      );

      resetGlobalSkillForm();
      await loadData(false);
    }

    setSavingGlobalSkill(false);
  }

  // A skill cannot be deleted while career requirements or student ratings use it.
  async function deleteGlobalSkill(skill: Skill) {
    if (!supabase) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${skill.name}"? This is only possible if it is not linked to any career or student rating.`
    );

    if (!confirmed) return;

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
      setMessage(
        `"${skill.name}" is currently being used by careers or student ratings. Remove those links first before deleting it.`
      );
      return;
    }

    const { error } = await supabase
      .from("skills")
      .delete()
      .eq("id", skill.id);

    if (error) {
      setMessage("Could not delete skill: " + error.message);
    } else {
      setMessage(`"${skill.name}" deleted successfully!`);

      if (editingGlobalSkillId === skill.id) {
        resetGlobalSkillForm();
      }

      await loadData(false);
    }
  }

  const selectedCareer = careers.find(
    (career) => career.id === selectedCareerId
  );

  const selectedRequirements = requirements.filter(
    (item) => item.career_id === selectedCareerId
  );

  const availableSkills = skills.filter(
    (skill) =>
      !selectedRequirements.some(
        (requirement) => requirement.skill_id === skill.id
      ) || skill.id === editingSkillId
  );

  function getSkillName(skillId: string) {
    return skills.find((skill) => skill.id === skillId)?.name || "Unknown skill";
  }

  if (loading) {
    return (
      <Frame>
        <main className="mx-auto max-w-6xl px-4 py-10">
          <p className="text-gray-400">Loading career management...</p>
        </main>
      </Frame>
    );
  }

  if (!authorized) {
    return (
      <Frame>
        <main className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl font-bold">Admin access required</h1>
          <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
            {message || "You are not authorised to view this page."}
          </div>
          <Link href="/login" className="mt-5 inline-block text-blue-400">
            Go to login
          </Link>
        </main>
      </Frame>
    );
  }

  return (
    <Frame>
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
              Admin Panel
            </p>
            <h1 className="mt-2 text-3xl font-bold">Career Management</h1>
            <p className="mt-2 text-gray-400">
              Manage careers, global skills and the skills required for each role.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-xl border border-gray-600 px-5 py-3 text-sm hover:bg-white/10"
          >
            ← Back to Admin
          </Link>
        </div>

        {message && (
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm text-blue-200">
            {message}
          </div>
        )}

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="mb-5 text-xl font-bold">
            {editingId ? "Edit Career" : "Add New Career"}
          </h2>

          <form onSubmit={saveCareer} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Career Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Financial Analyst"
                required
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this career role..."
                rows={4}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Suitable Degrees
              </label>
              <input
                value={degrees}
                onChange={(e) => setDegrees(e.target.value)}
                placeholder="BCom, BBA, MBA"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-blue-500"
              />
              <p className="mt-2 text-xs text-gray-500">
                Separate degrees with commas.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Career"
                  : "Add Career"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetCareerForm}
                  className="rounded-xl border border-gray-600 px-6 py-3 hover:bg-white/10"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Career Skill Management</h2>
            <p className="mt-2 text-sm text-gray-400">
              Select a career to manage its required skills and importance.
            </p>
          </div>

          <label className="mb-2 block text-sm text-gray-300">
            Select Career
          </label>

          <select
            value={selectedCareerId}
            onChange={(e) => {
              setSelectedCareerId(e.target.value);
              resetRequirementForm();
              setMessage("");
            }}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="">Choose a career</option>
            {careers.map((career) => (
              <option key={career.id} value={career.id}>
                {career.title}
              </option>
            ))}
          </select>

          {selectedCareer && (
            <>
              <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                <h3 className="font-bold">{selectedCareer.title}</h3>
                <p className="mt-1 text-sm text-gray-400">
                  {selectedRequirements.length} skill requirement(s) configured
                </p>
              </div>

              <form
                onSubmit={saveRequirement}
                className="mt-6 space-y-5 rounded-xl border border-white/10 p-5"
              >
                <h3 className="font-semibold">
                  {editingSkillId ? "Edit Skill Requirement" : "Add Required Skill"}
                </h3>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Skill
                  </label>
                  <select
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    disabled={!!editingSkillId}
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-blue-500 disabled:opacity-60"
                  >
                    <option value="">Choose a skill</option>
                    {availableSkills.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.name}
                      </option>
                    ))}
                  </select>

                  {availableSkills.length === 0 && !editingSkillId && (
                    <p className="mt-2 text-xs text-gray-500">
                      All available skills are already linked to this career.
                    </p>
                  )}
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Required Level (1–5)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      step="0.5"
                      value={requiredLevel}
                      onChange={(e) => setRequiredLevel(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-blue-500"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      1 = Basic, 5 = Expert.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Importance Weight
                    </label>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-blue-500"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Higher weight means greater influence on the career match.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={
                      savingRequirement ||
                      (!editingSkillId && availableSkills.length === 0)
                    }
                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
                  >
                    {savingRequirement
                      ? "Saving..."
                      : editingSkillId
                      ? "Update Requirement"
                      : "Add Skill Requirement"}
                  </button>

                  {editingSkillId && (
                    <button
                      type="button"
                      onClick={resetRequirementForm}
                      className="rounded-xl border border-gray-600 px-6 py-3 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="mt-8">
                <h3 className="mb-4 font-semibold">
                  Required Skills for {selectedCareer.title}
                </h3>

                {selectedRequirements.length === 0 ? (
                  <p className="rounded-xl border border-white/10 p-5 text-sm text-gray-400">
                    No skill requirements added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedRequirements.map((requirement) => (
                      <article
                        key={requirement.skill_id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4"
                      >
                        <div>
                          <h4 className="font-semibold">
                            {getSkillName(requirement.skill_id)}
                          </h4>
                          <p className="mt-1 text-sm text-gray-400">
                            Required level: {requirement.required_level}/5
                            {" · "}
                            Weight: {requirement.weight}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => editRequirement(requirement)}
                            className="rounded-lg border border-blue-500/40 px-4 py-2 text-sm text-blue-300 hover:bg-blue-500/10"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              deleteRequirement(requirement.skill_id)
                            }
                            className="rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
                          >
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
            <p className="mt-5 text-sm text-gray-400">
              Add a career role before managing its skill requirements.
            </p>
          )}
        </section>

        {/* GLOBAL SKILL MANAGEMENT */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
              Skill Library
            </p>
            <h2 className="mt-2 text-xl font-bold">Global Skill Management</h2>
            <p className="mt-2 text-sm text-gray-400">
              Add new skills or rename existing skills used across the platform.
            </p>
          </div>

          <form
            onSubmit={saveGlobalSkill}
            className="mb-6 rounded-xl border border-white/10 p-5"
          >
            <h3 className="mb-4 font-semibold">
              {editingGlobalSkillId ? "Rename Skill" : "Add New Skill"}
            </h3>

            <label className="mb-2 block text-sm text-gray-300">
              Skill Name
            </label>

            <input
              value={globalSkillName}
              onChange={(e) => setGlobalSkillName(e.target.value)}
              placeholder="e.g. Digital Marketing"
              required
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-blue-500"
            />

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={savingGlobalSkill}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
              >
                {savingGlobalSkill
                  ? "Saving..."
                  : editingGlobalSkillId
                  ? "Update Skill"
                  : "Add Skill"}
              </button>

              {editingGlobalSkillId && (
                <button
                  type="button"
                  onClick={resetGlobalSkillForm}
                  className="rounded-xl border border-gray-600 px-6 py-3 hover:bg-white/10"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold">All Available Skills</h3>
            <span className="rounded-full bg-blue-500/15 px-3 py-1 text-sm text-blue-300">
              {skills.length} skills
            </span>
          </div>

          {skills.length === 0 ? (
            <p className="rounded-xl border border-white/10 p-5 text-sm text-gray-400">
              No skills found. Add your first skill above.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {skills.map((skill) => (
                <article
                  key={skill.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <div>
                    <h4 className="font-semibold">{skill.name}</h4>
                    <p className="mt-1 text-xs text-gray-500">
                      {
                        requirements.filter(
                          (requirement) => requirement.skill_id === skill.id
                        ).length
                      }{" "}
                      career link(s)
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => editGlobalSkill(skill)}
                      className="rounded-lg border border-blue-500/40 px-3 py-2 text-sm text-blue-300 hover:bg-blue-500/10"
                    >
                      Rename
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteGlobalSkill(skill)}
                      className="rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="mt-5 text-xs text-gray-500">
            Safety: Skills linked to career requirements or student ratings
            cannot be deleted. Renaming a skill keeps its existing links.
          </p>
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">Existing Career Roles</h2>
            <span className="rounded-full bg-blue-500/15 px-3 py-1 text-sm text-blue-300">
              {careers.length} careers
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {careers.map((career) => (
              <article
                key={career.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <h3 className="text-lg font-bold">{career.title}</h3>

                <p className="mt-2 text-sm text-gray-400">
                  {career.description || "No description added yet."}
                </p>

                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Suitable Degrees
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(career.suitable_degrees || []).map((degree) => (
                      <span
                        key={degree}
                        className="rounded-full bg-blue-500/15 px-3 py-1 text-xs text-blue-300"
                      >
                        {degree}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-4 text-sm text-gray-400">
                  {
                    requirements.filter(
                      (item) => item.career_id === career.id
                    ).length
                  }{" "}
                  skill requirement(s)
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCareerId(career.id);
                      resetRequirementForm();
                      setMessage("");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-lg border border-green-500/40 px-4 py-2 text-sm text-green-300 hover:bg-green-500/10"
                  >
                    Manage Skills
                  </button>

                  <button
                    type="button"
                    onClick={() => editCareer(career)}
                    className="rounded-lg border border-blue-500/40 px-4 py-2 text-sm text-blue-300 hover:bg-blue-500/10"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteCareer(career.id)}
                    className="rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

          {careers.length === 0 && (
            <p className="rounded-xl border border-white/10 p-6 text-center text-gray-400">
              No career roles found.
            </p>
          )}
        </section>
      </main>
    </Frame>
  );
}

