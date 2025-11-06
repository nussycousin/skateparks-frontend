import React, { useState } from "react";
import { useMutation } from "@apollo/client";
import { CREATE_USER } from "../graphql/mutations";

type Props = {
  onUserCreated: (userId: string, username: string) => void;
};

export const EnterPage: React.FC<Props> = ({ onUserCreated }) => {
  const [username, setUsername] = useState("");
  const [pending, setPending] = useState(false);

  const [createUser] = useMutation(CREATE_USER, {
    onError: (e) => console.error("CREATE_USER error →", e),
  });

  const submit = async () => {
    if (!username.trim()) return;
    try {
      setPending(true);
      const res = await createUser({ variables: { username: username.trim() } });
      const userId = res.data?.createUser?._id;
      if (!userId) throw new Error("Failed to create/find user");

      // Save locally
      localStorage.setItem("userId", userId);
      localStorage.setItem("username", username.trim());

      onUserCreated(userId, username.trim());
    } catch (e) {
      console.error(e);
      alert("Failed to enter. Try another name.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-80">
        <h2 className="text-xl font-semibold mb-4">Enter Your Name</h2>
        <input
          type="text"
          placeholder="Your name"
          className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-black/20"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button
          className="w-full bg-black text-white py-2 rounded-lg disabled:opacity-50"
          onClick={submit}
          disabled={!username.trim() || pending}
        >
          {pending ? "Saving…" : "Enter"}
        </button>
      </div>
    </div>
  );
};
