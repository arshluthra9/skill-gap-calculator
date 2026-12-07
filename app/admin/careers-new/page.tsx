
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

export default function CareerManagementPage() {
  const [careers, setCareers] = useState<Career[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [degrees, setDegrees] = useState("");

  async function loadCareers() {
    if (!supabase) {
      setMessage("Supabase is not configured.");
      setLoading(false);
      return;
    }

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

    const { data, error } = await supabase
      .from("career_roles")
      .select("id, title, description, suitable_degrees")
      .order("title");

    if (error) {
      setMessage(error.message);
    } else {
      setCareers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadCareers();
  }, []);

  function resetForm() {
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
      resetForm();
      await loadCareers();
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
      .select("id", { count: "exact", head: true })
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
      await loadCareers();
    }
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
              Add, update and manage career opportunities.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-xl border border-gray-600 px-5 py-3 text-sm hover:bg-white/10"
          >
            ← Back to Admin
          </Link>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading career management...</p>
        ) : !authorized ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
            {message || "Admin access required."}
          </div>
        ) : (
          <>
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
                      onClick={resetForm}
                      className="rounded-xl border border-gray-600 px-6 py-3 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            {message && (
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm text-blue-200">
                {message}
              </div>
            )}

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

                    <div className="mt-5 flex gap-3">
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
          </>
        )}
      </main>
    </Frame>
  );
}

