import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { format } from "date-fns";
import { GET_PARK } from "../graphql/queries";
import { ADD_COMMENT, DELETE_COMMENT, CREATE_USER } from "../graphql/mutations";
import type { Skatepark } from "../types";

const StarInput: React.FC<{ value: number; onChange: (v: number) => void }> = ({ value, onChange }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <button
        key={i}
        className={i < value ? "text-yellow-500" : "text-gray-300"}
        onClick={() => onChange(i + 1)}
        type="button"
        aria-label={`Rate ${i + 1} stars`}
      >
        ★
      </button>
    ))}
  </div>
);

type Props = { parkId: string; onChanged: () => void };

export const CommentsBlock: React.FC<Props> = ({ parkId, onChanged }) => {
  const { data, refetch } = useQuery<{ skatepark: Skatepark }>(GET_PARK, { variables: { id: parkId } });

  const [createUser] = useMutation(CREATE_USER, { onError: (e) => console.error("CREATE_USER error →", e) });
  const [addComment] = useMutation(ADD_COMMENT, { onError: (e) => console.error("ADD_COMMENT error →", e) });
  const [deleteComment] = useMutation(DELETE_COMMENT, { onError: (e) => console.error("DELETE_COMMENT error →", e) });

  const comments = data?.skatepark?.comments ?? [];

  const [tab, setTab] = useState<"list" | "add">("list");
  const [text, setText] = useState("");
  const [stars, setStars] = useState(5);
  const [pending, setPending] = useState(false);

  // Load stored user from localStorage
  const [username, setUsername] = useState<string>("");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    if (storedUserId && storedUsername) {
      setUserId(storedUserId);
      setUsername(storedUsername);
    }
  }, []);

  const submit = async () => {
    if (!text.trim() || !username.trim()) return;

    try {
      setPending(true);

      let finalUserId = userId;

      // If no userId in localStorage, create the user
      if (!finalUserId) {
        const ures = await createUser({ variables: { username: username.trim() } });
        finalUserId = ures.data?.createUser?._id;
        if (!finalUserId) throw new Error("Could not create/find user");

        // Save to localStorage for future use
        localStorage.setItem("userId", finalUserId);
        localStorage.setItem("username", username.trim());
        setUserId(finalUserId);
      }

      // Add comment
      await addComment({
        variables: { parkId, text, userId: finalUserId, rating: stars },
        refetchQueries: [{ query: GET_PARK, variables: { id: parkId } }],
        awaitRefetchQueries: true,
      });

      setText("");
      setStars(5);
      setTab("list");
      await refetch();
      onChanged();
    } catch (e) {
      console.error(e);
      alert("Failed to submit review");
    } finally {
      setPending(false);
    }
  };

  const remove = async (commentId: string) => {
    try {
      setPending(true);
      await deleteComment({
        variables: { parkId, commentId },
        refetchQueries: [{ query: GET_PARK, variables: { id: parkId } }],
        awaitRefetchQueries: true,
      });
      await refetch();
      onChanged();
    } finally {
      setPending(false);
    }
  };

  const avatar = (name?: string | null) => {
    const s = (name ?? "User").trim();
    const parts = s.split(" ");
    const init = (parts[0]?.[0] ?? "U") + (parts[1]?.[0] ?? "");
    return init.toUpperCase();
  };

  return (
    <div className="space-y-3">
      {/* Tabs */}
      <div className="flex items-center rounded-lg bg-slate-100 p-1 w-max">
        <button
          className={`px-3 py-1.5 rounded-md text-sm ${tab === "list" ? "bg-white shadow" : ""}`}
          onClick={() => setTab("list")}
        >
          Reviews
        </button>
        <button
          className={`px-3 py-1.5 rounded-md text-sm ${tab === "add" ? "bg-white shadow" : ""}`}
          onClick={() => setTab("add")}
        >
          Add Review
        </button>
      </div>

      {/* Review list */}
      {tab === "list" && (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c._id} className="rounded-xl border p-3 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-[12px] font-semibold">
                  {avatar(c.user?.username)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">{c.user?.username ?? "User"}</div>
                    <div className="text-[11px] text-gray-500">{format(new Date(c.createdAt), "d/M/yyyy")}</div>
                  </div>
                  <div className="mt-1 text-sm text-gray-800">{c.text}</div>
                  <div className="mt-1 text-[13px] text-yellow-500">
                    {Array.from({ length: c.rating ?? 0 }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    <button className="hover:underline mr-3">Reply (0)</button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => remove(c._id)}
                      disabled={pending}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {!comments.length && <div className="text-sm text-gray-500">No reviews yet.</div>}
        </div>
      )}

      {/* Add review */}
      {tab === "add" && (
        <div className="rounded-xl border p-3 shadow-sm">
          <div className="text-sm font-medium mb-2">Your Rating</div>
          <StarInput value={stars} onChange={setStars} />

          <div className="text-sm font-medium mt-4 mb-2">Your Review</div>
          <textarea
            className="w-full border rounded-lg px-3 py-2 text-sm min-h-[90px] focus:outline-none focus:ring-2 focus:ring-black/20"
            placeholder="Share your experience at this skate park…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="mt-3 flex items-center gap-2">
            <input
              className="border rounded-lg px-2 py-2 w-36 text-sm focus:outline-none focus:ring-2 focus:ring-black/20"
              placeholder="Your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={!!userId} // Disable if user is already stored
            />
            <button
              className="ml-auto rounded-lg bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
              onClick={submit}
              disabled={!text.trim() || !username.trim() || pending}
            >
              {pending ? "Saving…" : "Submit Review"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
